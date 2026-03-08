import { useState, useRef, useCallback, useEffect } from "react";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { useCollection } from "@/hooks/useCollection";
import { useSubcollections } from "@/hooks/useSubcollections";
import { useGameContext } from "@/hooks/useGameContext";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Capacitor } from "@capacitor/core";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  calculatePhash,
  compareHashes,
  isBlurry,
  getBrightness,
  getCachedScan,
  setCachedScan,
  resizeImage,
  detectCardShape,
  getBestFrame,
  findCardBoundingBox,
  cropToBoundingBox,
  detectGlare,
  enhanceImage,
  applyHighContrastFilter
} from "@/utils/imageProcessing";
import { useScannerCamera } from "@/hooks/useScannerCamera";
import { ScanCandidate, ScanHistoryEntry } from "@/components/scanner/types";
import { ScannerHeader } from "@/components/scanner/ScannerHeader";
import { LastAddedFlash } from "@/components/scanner/LastAddedFlash";
import { ScannerViewfinder } from "@/components/scanner/ScannerViewfinder";
import { ScannerCandidates } from "@/components/scanner/ScannerCandidates";
import { ScannerFooter } from "@/components/scanner/ScannerFooter";
import { SuccessAnimation } from "@/components/scanner/SuccessAnimation";
import { ScannerStyles } from "@/components/scanner/ScannerStyles";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LayoutGrid, Library, Search as SearchIcon, Camera as CameraIcon } from "lucide-react";
import { ScannerSearch } from "@/components/scanner/ScannerSearch";

// Premium manual-only scanning configuration

type ScanStatus = 'idle' | 'preparing' | 'scanning' | 'processing' | 'candidates' | 'success' | 'error';

const Scanner = () => {
  const { addCard } = useCollection();
  const { data: subcollections } = useSubcollections();
  const { user } = useAuth();
  const { game, gameLabel } = useGameContext();
  const { toast } = useToast();
  const { videoRef, canvasRef, cameraActive, startCamera } = useScannerCamera();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const [scanStatus, setScanStatus] = useState<ScanStatus>('idle');
  const [lastAutoAddedMarketPrice, setLastAutoAddedMarketPrice] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<ScanCandidate[]>([]);
  const [selectedCard, setSelectedCard] = useState<ScanCandidate | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanHistoryEntry[]>([]);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [lastAddedDestination, setLastAddedDestination] = useState<string>("Vault");
  const [frozenFrame, setFrozenFrame] = useState<string | null>(null);
  const [capturedPhotoDataUrl, setCapturedPhotoDataUrl] = useState<string | null>(null);
  const [frameStability, setFrameStability] = useState(0);
  const [proximityWarning, setProximityWarning] = useState(false);
  const [glareWarning, setGlareWarning] = useState(false);
  const [flyOffCard, setFlyOffCard] = useState<string | null>(null);
  const [lastAddedPrice, setLastAddedPrice] = useState<string>("");
  const [manualPrice, setManualPrice] = useState<string>("");
  const [scanToSubcollection, setScanToSubcollection] = useState<string | null>(null);
  const [scanToDeck, setScanToDeck] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"vault" | "mtg" | "yugioh" | "pokemon">("vault");
  const [scannerMode, setScannerMode] = useState<'camera' | 'search'>('camera');
  const [quantity, setQuantity] = useState(1);

  const createDeckMutation = useMutation({
    mutationFn: async (name: string) => {
      const { data, error } = await supabase
        .from("decks")
        .insert({
          user_id: user?.id,
          name,
          game,
          archetype: "Custom",
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (newDeck) => {
      queryClient.invalidateQueries({ queryKey: ["decks"] });
      setScanToDeck(newDeck.id);
      toast({ title: "Deck created", description: `"${newDeck.name}" is now active.` });
    },
  });

  const { data: decks } = useQuery({
    queryKey: ["decks", user?.id, game],
    queryFn: async () => {
      const targetGame = activeTab === "vault" ? game : activeTab;
      const { data, error } = await supabase
        .from("decks")
        .select("*")
        .eq("game", targetGame)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: deckCards } = useQuery({
    queryKey: ["deck-cards", scanToDeck],
    queryFn: async () => {
      if (!scanToDeck) return [];
      const { data, error } = await supabase
        .from("deck_cards")
        .select("*")
        .eq("deck_id", scanToDeck);
      if (error) throw error;
      return data;
    },
    enabled: !!scanToDeck,
  });

  const totalDeckCards = deckCards?.reduce((sum, card) => sum + (card.quantity || 1), 0) || 0;
  const targetDeckSize = game === "mtg" ? 60 : game === "yugioh" ? 40 : game === "pokemon" ? 60 : 50;

  const addCardToDeck = useMutation({
    mutationFn: async ({ deckId, card, qty = 1 }: { deckId: string; card: ScanCandidate; qty?: number }) => {
      const { data: existing, error: fetchError } = await supabase
        .from("deck_cards")
        .select("id, quantity")
        .eq("deck_id", deckId)
        .eq("card_id", card.card_id)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existing) {
        const { error } = await supabase
          .from("deck_cards")
          .update({ quantity: existing.quantity + qty })
          .eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("deck_cards")
          .insert({
            deck_id: deckId,
            card_id: card.card_id,
            card_name: card.card_name,
            card_image_url: card.card_image_url,
            card_set: card.card_set,
            card_number: card.card_number,
            card_type: card.card_type,
            energy_type: card.energy_type,
            rarity: card.rarity,
            mana_cost: card.mana_cost,
            color_identity: card.color_identity,
            cmc: card.cmc,
            oracle_text: card.oracle_text,
            atk: card.atk,
            def: card.def,
            level: card.level,
            attribute: card.attribute,
            card_race: card.card_race,
            hp: card.hp ? String(card.hp) : null,
            abilities: card.abilities,
            attacks: card.attacks,
            weaknesses: card.weaknesses ?? null,
            retreat_cost: card.retreat_cost ?? null,
            power: card.power,
            toughness: card.toughness,
            flavor_text: card.flavor_text,
            keywords: card.keywords,
            archetype: card.archetype,
            description: card.description,
            evolves_from: card.evolves_from ?? null,
            subtypes: card.subtypes ?? null,
            legalities: card.legalities,
            produced_mana: card.produced_mana,
            full_type_line: card.full_type_line,
            pendulum_scale: card.pendulum_scale,
            pendulum_text: card.pendulum_text,
            link_value: card.link_value,
            link_markers: card.link_markers,
            artist: card.artist,
            loyalty: card.loyalty,
            defense_stats: card.defense_stats,
            watermark: card.watermark,
            raw_type: card.raw_type,
            frame_type: card.frame_type,
            quantity: qty,
            game
          });
        if (error) throw error;
      }
    }
  });

  const successSound = useRef<HTMLAudioElement | null>(null);
  const hasMovedRef = useRef(false);
  const lastScannedHash = useRef<string | null>(null);
  const scanRingBuffer = useRef<string[]>([]);
  const lastAttemptHash = useRef<string | null>(null);

  const [aiTip, setAiTip] = useState<string | null>(null);

  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(() => {
      setLastAdded(null);
      setLastAddedPrice("");
      setAiTip(null);
    }, 8000);
    return () => clearTimeout(t);
  }, [lastAdded]);

  useEffect(() => {
    successSound.current = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
    successSound.current.volume = 0.3;
  }, []);

  const triggerHaptic = async (type: "success" | "error" | "click" = "success") => {
    try {
      if (type === "success") {
        await Haptics.notification({ type: NotificationType.Success });
      } else if (type === "click") {
        await Haptics.impact({ style: ImpactStyle.Light });
      } else if (type === "error") {
        await Haptics.notification({ type: NotificationType.Error });
      }
    } catch (e) {
      if (navigator.vibrate) {
        if (type === "success") navigator.vibrate(200);
        else if (type === "click") navigator.vibrate(50);
        else navigator.vibrate([100, 50, 100]);
      }
    }
  };

  const uploadUserPhoto = useCallback(async (dataUrl: string): Promise<string | null> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const [meta, base64Data] = dataUrl.split(",");
      const mimeMatch = meta.match(/^data:(.*?);/);
      const mimeType = mimeMatch?.[1] || "image/jpeg";
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mimeType });

      const ext = mimeType === "image/png" ? "png" : "jpg";
      const filePath = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error } = await supabase.storage
        .from("card-photos")
        .upload(filePath, blob, { contentType: mimeType, upsert: false });

      if (error) {
        console.error("Photo upload failed:", error.message);
        return null;
      }

      const { data: urlData } = supabase.storage
        .from("card-photos")
        .getPublicUrl(filePath);

      return urlData.publicUrl;
    } catch (err) {
      console.error("Photo upload error:", err);
      return null;
    }
  }, []);

  const addCardToCollection = useCallback(async (card: ScanCandidate, capturedPhotoDataUrl?: string, price?: number, detectedGame?: string, qty = 1) => {
    let userPhotoUrl: string | null = null;
    if (capturedPhotoDataUrl) {
      userPhotoUrl = await uploadUserPhoto(capturedPhotoDataUrl);
    }

    // Use the detected game from AI or fallback to current context
    const finalGame = activeTab === "vault" ? ((detectedGame as any) || game) : activeTab;

    if (activeTab !== "vault" && scanToDeck) {
      addCardToDeck.mutate({ deckId: scanToDeck, card, qty });
    }

    const destinationName = activeTab !== "vault" && scanToDeck
      ? decks?.find(d => d.id === scanToDeck)?.name || "Deck"
      : subcollections?.find(s => s.id === scanToSubcollection)?.name || "Vault";

    addCard.mutate({
      game: finalGame,
      card_id: card.card_id,
      card_name: card.card_name,
      card_image_url: card.card_image_url,
      card_set: card.card_set,
      card_number: card.card_number,
      card_type: card.card_type,
      energy_type: card.energy_type,
      quantity: qty,
      user_photo_url: userPhotoUrl,
      user_price: price,
      subcollection_id: scanToSubcollection,
    }, {
      onSuccess: () => {
        setLastAdded(card.card_name);
        setLastAddedDestination(destinationName);
        if (price) setLastAddedPrice(price.toString());
        setScanHistory(prev => [...prev, {
          card_name: card.card_name,
          card_image_url: card.card_image_url,
          confidence: card.confidence,
          auto_added: false
        }]);
      }
    });

    setFlyOffCard(card.card_image_url);
    setTimeout(() => setFlyOffCard(null), 800);
    hasMovedRef.current = false;
    triggerHaptic("success");
    if (successSound.current) successSound.current.play().catch(() => { });
  }, [addCard, game, uploadUserPhoto, toast, activeTab, scanToDeck, addCardToDeck, scanToSubcollection, decks, subcollections]);

  const addToRingBuffer = (hash: string) => {
    const buffer = scanRingBuffer.current;
    if (!buffer.some(h => compareHashes(h, hash) > 0.98)) {
      buffer.unshift(hash);
      if (buffer.length > 5) buffer.pop();
    }
  };

  const executeScan = useCallback(async (source: 'auto' | 'manual' | 'upload', uploadDataUrl?: string) => {
    if (scanStatus !== 'idle' && scanStatus !== 'error') return;

    setScanStatus('preparing');
    if (source !== 'upload') setCandidates([]);
    setSelectedCard(null);

    try {
      let originalDataUrl = uploadDataUrl;

      // 1. Capture/Prepare image
      if (source !== 'upload') {
        if (!videoRef.current || !canvasRef.current) throw new Error("Camera not ready");

        const canvas = canvasRef.current;
        const video = videoRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d")!.drawImage(video, 0, 0);
        originalDataUrl = canvas.toDataURL("image/jpeg", 0.85);

        if (source === 'manual') {
          setFrozenFrame(originalDataUrl);
          setCapturedPhotoDataUrl(originalDataUrl);
          triggerHaptic("click");
        } else {
          setCapturedPhotoDataUrl(originalDataUrl);
        }

        const bbox = await findCardBoundingBox(originalDataUrl);
        if (bbox && bbox.w > 0.2) {
          originalDataUrl = await cropToBoundingBox(originalDataUrl, bbox);
        }
      } else if (!originalDataUrl) {
        throw new Error("No image data provided for upload");
      }

      setScanStatus('scanning');

      // 2. Pre-processing & Validation
      let processedUrl = await resizeImage(originalDataUrl, 800);
      processedUrl = await enhanceImage(processedUrl);

      const currentHash = await calculatePhash(processedUrl);

      // Duplicate check
      if (scanRingBuffer.current.some(h => compareHashes(h, currentHash) > 0.96)) {
        toast({ title: "Already scanned", description: "This card is already indexed.", duration: 2000 });
        setScanStatus('idle');
        setFrozenFrame(null);
        return;
      }

      // 3. Cache Check
      const cached = getCachedScan(game, currentHash);
      if (cached) {
        lastScannedHash.current = currentHash;
        addToRingBuffer(currentHash);
        handleScanResults(cached, originalDataUrl);
        return;
      }

      // 4. Remote Scan
      let { data, error } = await supabase.functions.invoke("scan-card", { body: { image: processedUrl, game } });
      if (error) throw error;

      const detectedGame = data.detectedGame;

      // 5. Sequential Retry (High Contrast) if confidence is marginal
      if (data.candidates?.length > 0 && data.candidates[0].confidence < 0.7 && data.candidates[0].confidence > 0.3) {
        const highContrastUrl = await applyHighContrastFilter(processedUrl);
        const retryResult = await supabase.functions.invoke("scan-card", { body: { image: highContrastUrl, game: detectedGame || game } });
        if (!retryResult.error && retryResult.data.candidates?.[0]?.confidence > data.candidates[0].confidence) {
          data = retryResult.data;
        }
      }

      // 6. Final Processing
      lastScannedHash.current = currentHash;
      if (data.candidates?.length > 0 && data.candidates[0].confidence >= 0.85) {
        setCachedScan(detectedGame || game, currentHash, data);
        addToRingBuffer(currentHash);
        if (data.tip) setAiTip(data.tip);
      }

      handleScanResults(data, originalDataUrl, detectedGame);

    } catch (error: any) {
      console.error("Scan error:", error);
      let errorMessage = error.message || "An unexpected error occurred.";

      // Map common error codes to user-friendly messages
      if (errorMessage.includes("429") || errorMessage.toLowerCase().includes("rate limit")) {
        errorMessage = "Slow down! You're scanning too fast. Please wait a minute.";
      } else if (errorMessage.includes("402") || errorMessage.toLowerCase().includes("credits")) {
        errorMessage = "Daily AI scan limit reached. Please try again tomorrow.";
      } else if (errorMessage.includes("413") || errorMessage.toLowerCase().includes("too large")) {
        errorMessage = "Image file is too large. Try taking a closer photo.";
      } else if (errorMessage.includes("401") || errorMessage.toLowerCase().includes("unauthorized")) {
        errorMessage = "Session expired. Please log in again.";
      }

      toast({ title: "Scan failed", description: errorMessage, variant: "destructive" });
      triggerHaptic("error");
      setScanStatus('error');
      setFrozenFrame(null);
    }
  }, [scanStatus, game, toast, addCardToCollection]);

  // Frame Analysis Loop for Visual Hints (Non-blocking)
  useEffect(() => {
    if (!cameraActive || scanStatus !== 'idle' || Capacitor.isNativePlatform()) return;

    let active = true;
    const analyzeFrame = async () => {
      if (!videoRef.current || !canvasRef.current || !active) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;

      // Sample frame
      canvas.width = 300; // Small scale for performance
      canvas.height = (video.videoHeight / video.videoWidth) * 300;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.5);

      // Check Blur & Glare
      const blur = await isBlurry(dataUrl);
      const glare = await detectGlare(dataUrl);
      const bbox = await findCardBoundingBox(dataUrl);

      setFrameStability(blur.blurry ? 0 : 1);
      setGlareWarning(glare > 0.1);
      setProximityWarning(bbox ? bbox.w < 0.35 : false);

      if (active) setTimeout(analyzeFrame, 500); // Analyze twice a second
    };

    analyzeFrame();
    return () => { active = false; };
  }, [cameraActive, scanStatus, videoRef, canvasRef]);

  const handleScanResults = useCallback((data: { candidates?: ScanCandidate[] }, capturedUrl: string, detectedGame?: string) => {
    if (data.candidates?.length > 0) {
      const top = data.candidates[0];
      if (top.confidence >= 0.85) {
        const marketPrice = top.prices?.usd || top.prices?.tcgplayer || top.prices?.eur || null;
        setLastAutoAddedMarketPrice(marketPrice);
        if (marketPrice) setLastAddedPrice(marketPrice);
        addCardToCollection(top, capturedUrl, marketPrice ? parseFloat(marketPrice) : undefined, detectedGame);
        setFrozenFrame(null);
        setCapturedPhotoDataUrl(null);
        setScanStatus('idle');
      } else {
        // Store the detected game in each candidate for manual adding later
        const enrichedCandidates = data.candidates.map(c => ({
          ...c,
          detectedGame: detectedGame
        }));
        setCandidates(enrichedCandidates);
        setScanStatus('candidates');
        triggerHaptic("success");
      }
    } else {
      toast({ title: "No card detected", description: "Try again with better lighting or zoom in.", variant: "destructive" });
      triggerHaptic("error");
      setScanStatus('error');
      setFrozenFrame(null);
      setCapturedPhotoDataUrl(null);
    }
  }, [addCardToCollection, toast]);


  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      await executeScan('upload', dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleManualAdd = (card: ScanCandidate & { detectedGame?: string }) => {
    let finalPrice: number | undefined = undefined;
    if (manualPrice) {
      finalPrice = parseFloat(manualPrice);
    } else {
      const marketPrice = card.prices?.usd || card.prices?.tcgplayer || card.prices?.eur;
      if (marketPrice) finalPrice = parseFloat(marketPrice);
    }

    addCardToCollection(card, capturedPhotoDataUrl || undefined, isNaN(finalPrice as any) ? undefined : finalPrice, card.detectedGame, quantity);
    setCandidates([]);
    setSelectedCard(null);
    setFrozenFrame(null);
    setCapturedPhotoDataUrl(null);
    setManualPrice("");
    setQuantity(1); // Reset quantity after adding
  };

  const resetScan = useCallback(() => {
    setCandidates([]);
    setSelectedCard(null);
    setFrozenFrame(null);
    setCapturedPhotoDataUrl(null);
    setScanStatus('idle');
  }, []);

  useEffect(() => {
    return () => {
      // Clear all image data on unmount to free memory
      setFrozenFrame(null);
      setCapturedPhotoDataUrl(null);
      setCandidates([]);
    };
  }, []);

  return (
    <div className="mx-auto max-w-lg space-y-3 pb-2 flex-1 flex flex-col relative w-full h-full min-h-0">
      <ScannerStyles />

      <ScannerHeader
        gameLabel={gameLabel}
        scanHistoryCount={scanHistory.length}
        mode={scannerMode}
        setMode={setScannerMode}
      />

      {/* Sorting Tabs */}
      <div className="px-1 shrink-0">
        <Tabs value={activeTab} onValueChange={(v: any) => {
          setActiveTab(v);
          setScanToDeck(null); // Reset active deck when switching games
        }} className="w-full">
          <TabsList className="grid w-full grid-cols-4 h-10 glass-panel p-1 rounded-xl">
            <TabsTrigger value="vault" className="gap-1 text-[9px] font-black uppercase tracking-tighter data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-lg transition-all">
              Vault
            </TabsTrigger>
            <TabsTrigger value="mtg" className="gap-1 text-[9px] font-black uppercase tracking-tighter data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-lg transition-all">
              MTG
            </TabsTrigger>
            <TabsTrigger value="yugioh" className="gap-1 text-[9px] font-black uppercase tracking-tighter data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-lg transition-all">
              YGO
            </TabsTrigger>
            <TabsTrigger value="pokemon" className="gap-1 text-[9px] font-black uppercase tracking-tighter data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-lg transition-all">
              PKM
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Picker UI */}
      <div className="px-1 shrink-0 animate-in fade-in slide-in-from-top-1 duration-300">
        {activeTab === "vault" ? (
          <div className="flex items-center gap-2 p-1.5 rounded-xl glass-panel">
            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 pl-2 shrink-0">Sort to:</span>
            <select
              value={scanToSubcollection || ""}
              onChange={(e) => setScanToSubcollection(e.target.value || null)}
              className="flex-1 h-8 rounded-lg bg-background/20 border border-white/5 px-3 text-[11px] font-bold focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none text-white/80"
            >
              <option value="" className="bg-zinc-900">Default (Unsorted)</option>
              {subcollections?.map((sub) => (
                <option key={sub.id} value={sub.id} className="bg-zinc-900">{sub.name}</option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex items-center gap-2 p-1.5 rounded-xl bg-primary/5 glass-panel !border-primary/20">
            <div className="flex flex-col pl-2 shrink-0">
              <span className="text-[9px] font-black uppercase tracking-widest text-primary/60">Add to Deck:</span>
              <span className="text-[8px] font-black text-primary/40 uppercase tracking-tighter">
                {totalDeckCards} / {targetDeckSize} cards
              </span>
            </div>
            <select
              value={scanToDeck || ""}
              onChange={(e) => {
                if (e.target.value === "NEW_DECK") {
                  const name = prompt(`Enter ${activeTab.toUpperCase()} deck name:`);
                  if (name) createDeckMutation.mutate(name);
                } else {
                  setScanToDeck(e.target.value || null);
                }
              }}
              className="flex-1 h-8 rounded-lg bg-background/20 border border-primary/10 px-3 text-[11px] font-bold focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none text-primary"
            >
              <option value="" className="bg-zinc-900 italic">Select a {activeTab.toUpperCase()} Deck...</option>
              <option value="NEW_DECK" className="bg-zinc-900 font-bold">+ Create New Deck</option>
              {decks?.map((deck) => (
                <option key={deck.id} value={deck.id} className="bg-zinc-900">{deck.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {lastAdded && (
        <LastAddedFlash
          lastAdded={lastAdded}
          lastAddedPrice={lastAddedPrice}
          setLastAddedPrice={setLastAddedPrice}
          marketPrice={lastAutoAddedMarketPrice}
          destination={lastAddedDestination}
        />
      )}

      <div
        className="flex-1 relative overflow-hidden rounded-2xl glass-panel shadow-2xl bg-black w-full min-h-0 flex flex-col"
        id="camera-preview-container"
      >
        {scannerMode === 'camera' ? (
          <>
            <video
              ref={videoRef}
              className={cn(
                "absolute inset-0 w-full h-full object-cover transition-opacity duration-300",
                cameraActive && !Capacitor.isNativePlatform() ? "opacity-100" : "opacity-0"
              )}
              playsInline
              muted
            />

            {frozenFrame && (
              <img src={frozenFrame} className="absolute inset-0 w-full h-full object-cover z-10" alt="Captured frame" />
            )}

            <ScannerViewfinder
              cameraActive={cameraActive}
              candidatesCount={candidates.length}
              scanning={scanStatus === 'scanning' || scanStatus === 'processing'}
              stability={frameStability}
              proximityWarning={proximityWarning}
              glareWarning={glareWarning}
            />

            {(scanStatus === 'scanning' || scanStatus === 'processing') && <div className="scan-animation" />}

            <ScannerCandidates
              candidates={candidates}
              selectedCard={selectedCard}
              setSelectedCard={setSelectedCard}
              resetScan={resetScan}
              manualPrice={manualPrice}
              setManualPrice={setManualPrice}
              handleManualAdd={handleManualAdd}
              isAddingCard={addCard.isPending}
              quantity={quantity}
              setQuantity={setQuantity}
            />

            <ScannerFooter
              scanning={scanStatus === 'preparing' || scanStatus === 'scanning' || scanStatus === 'processing'}
              candidatesCount={candidates.length}
              cameraActive={cameraActive}
              captureAndScan={() => executeScan('manual')}
              onUploadClick={() => fileInputRef.current?.click()}
            />
          </>
        ) : (
          <ScannerSearch
            game={activeTab === "vault" ? game : activeTab}
            onSelect={(candidate) => {
              setCandidates([candidate]);
              setScanStatus('candidates');
              setSelectedCard(candidate);
              triggerHaptic("click");
            }}
            onQuickAdd={(candidate) => {
              const marketPrice = candidate.prices?.usd || candidate.prices?.tcgplayer || candidate.prices?.eur;
              addCardToCollection(
                candidate,
                undefined,
                marketPrice ? parseFloat(marketPrice) : undefined,
                undefined,
                1
              );
            }}
          />
        )}
      </div>

      <SuccessAnimation flyOffCard={flyOffCard} tip={aiTip} />

      <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default Scanner;
