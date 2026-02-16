import { useState, useRef, useCallback, useEffect } from "react";
import { useCollection } from "@/hooks/useCollection";
import { useGameContext } from "@/hooks/useGameContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Camera, Upload, Loader2, Check, RotateCcw, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import {
  calculatePhash,
  compareHashes,
  isBlurry,
  getBrightness,
  getCachedScan,
  setCachedScan,
  resizeImage,
  detectCardShape
} from "@/utils/imageProcessing";

type ScanCandidate = {
  card_id: string;
  card_name: string;
  card_image_url: string;
  card_set: string;
  card_number: string;
  card_type: string;
  energy_type: string;
  confidence: number;
  mana_cost?: string;
  color_identity?: string[];
  cmc?: number;
  rarity?: string;
  oracle_text?: string;
  atk?: number;
  def?: number;
  level?: number;
  attribute?: string;
  card_race?: string;
  archetype?: string;
  description?: string;
  // MTG fields
  power?: string;
  toughness?: string;
  flavor_text?: string;
  keywords?: string[];
  produced_mana?: string[];
  full_type_line?: string;
  // YGO fields
  pendulum_scale?: number;
  pendulum_text?: string;
  link_value?: number;
  link_markers?: string[];
  // Global
  legalities?: any;
  artist?: string;
  // MTG fields (Tier 4)
  loyalty?: string;
  defense_stats?: string;
  watermark?: string;
  // YGO fields (Tier 4)
  raw_type?: string;
  frame_type?: string;
};

type ScanHistoryEntry = {
  card_name: string;
  card_image_url: string;
  confidence: number;
  auto_added: boolean;
};

const Scanner = () => {
  const { addCard } = useCollection();
  const { game, gameLabel } = useGameContext();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [scanning, setScanning] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [candidates, setCandidates] = useState<ScanCandidate[]>([]);
  const [selectedCard, setSelectedCard] = useState<ScanCandidate | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanHistoryEntry[]>([]);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [frozenFrame, setFrozenFrame] = useState<string | null>(null);
  const lastScannedHash = useRef<string | null>(null);
  const scanRingBuffer = useRef<string[]>([]); // Last 5 unique hashes
  const lastAttemptHash = useRef<string | null>(null); // For motion tracking

  // Clear the "just added" flash after 2s
  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(() => setLastAdded(null), 2000);
    return () => clearTimeout(t);
  }, [lastAdded]);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast({ title: "Camera not supported", description: "Your browser does not support camera access.", variant: "destructive" });
      return;
    }

    try {
      // Try with ideal constraints first (back camera, high res)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 960 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
      }
    } catch (err: any) {
      console.warn("High-quality camera init failed, trying fallback...", err);

      try {
        // Fallback: Try ANY camera with default settings
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraActive(true);
          toast({ title: "Camera started (Low Quality)", description: "Could not access high-quality back camera." });
        }
      } catch (fallbackErr: any) {
        console.error("Camera init failed:", fallbackErr);

        let title = "Camera error";
        let description = "Could not start camera.";

        if (fallbackErr.name === "NotAllowedError" || fallbackErr.name === "PermissionDeniedError") {
          title = "Permission denied";
          description = "Please allow camera access in your browser settings.";
        } else if (fallbackErr.name === "NotFoundError" || fallbackErr.name === "DevicesNotFoundError") {
          title = "No camera found";
          description = "No camera device was found on your system.";
        } else if (fallbackErr.name === "NotReadableError" || fallbackErr.name === "TrackStartError") {
          title = "Camera in use";
          description = "Camera is being used by another application.";
        } else if (fallbackErr.message) {
          description = fallbackErr.message;
        }

        toast({ title, description, variant: "destructive" });
      }
    }
  }, [toast]);

  // Auto-start camera on mount
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera]);

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const triggerHaptic = (type: "success" | "error" | "click" = "success") => {
    if (navigator.vibrate) {
      if (type === "success") navigator.vibrate(200);
      else if (type === "click") navigator.vibrate(50);
      else navigator.vibrate([100, 50, 100]);
    }
  };

  const addCardToCollection = useCallback((card: ScanCandidate, autoAdded: boolean) => {
    addCard.mutate({
      card_id: card.card_id, card_name: card.card_name,
      card_image_url: card.card_image_url, card_set: card.card_set,
      card_number: card.card_number, card_type: card.card_type,
      energy_type: card.energy_type, quantity: 1,
      ...(game === "mtg" ? {
        mana_cost: card.mana_cost,
        color_identity: card.color_identity,
        cmc: card.cmc,
        rarity: card.rarity,
        oracle_text: card.oracle_text,
        power: card.power,
        toughness: card.toughness,
        flavor_text: card.flavor_text,
        keywords: card.keywords,
        produced_mana: card.produced_mana,
        full_type_line: card.full_type_line,
        legalities: card.legalities,
        loyalty: card.loyalty,
        defense_stats: card.defense_stats,
        watermark: card.watermark,
        artist: card.artist
      } : {}),
      ...(game === "yugioh" ? {
        atk: card.atk,
        def: card.def,
        level: card.level,
        attribute: card.attribute,
        card_race: card.card_race,
        archetype: card.archetype,
        description: card.description,
        pendulum_scale: card.pendulum_scale,
        pendulum_text: card.pendulum_text,
        link_value: card.link_value,
        link_markers: card.link_markers,
        legalities: card.legalities,
        raw_type: card.raw_type,
        frame_type: card.frame_type,
        artist: card.artist
      } : {}),
    });
    setScanHistory((prev) => [
      { card_name: card.card_name, card_image_url: card.card_image_url, confidence: card.confidence, auto_added: autoAdded },
      ...prev,
    ]);
    setLastAdded(card.card_name);
    triggerHaptic("success");
  }, [addCard, game]);

  const scanImage = async (originalImageDataUrl: string) => {
    setScanning(true);
    setCandidates([]);
    setSelectedCard(null);

    try {
      // 1. Resolution Optimization (Ultra)
      // Shrink image to 800px max dimension before ANY processing
      const imageDataUrl = await resizeImage(originalImageDataUrl, 800);

      // 2. Motion Delta Detection (Ultra)
      const currentHash = await calculatePhash(imageDataUrl);
      if (lastAttemptHash.current) {
        const frameSimilarity = compareHashes(lastAttemptHash.current, currentHash);
        if (frameSimilarity < 0.75) { // Stability check
          console.log("Scan rejected: Excessive motion (Similarity:", frameSimilarity, ")");
          toast({ title: "Moving too fast", description: "Hold still for a moment.", variant: "destructive" });
          setFrozenFrame(null);
          setScanning(false);
          lastAttemptHash.current = currentHash;
          return;
        }
      }
      lastAttemptHash.current = currentHash;

      // 3. Quality Gates
      const brightness = await getBrightness(imageDataUrl);
      if (brightness < 30) {
        toast({ title: "Too dark", description: "Try scanning in better lighting.", variant: "destructive" });
        setFrozenFrame(null);
        setScanning(false);
        return;
      }

      if (brightness > 245) {
        toast({ title: "Too bright", description: "Avoid direct glare on the card.", variant: "destructive" });
        setFrozenFrame(null);
        setScanning(false);
        return;
      }

      const { blurry, score } = await isBlurry(imageDataUrl);
      if (blurry) {
        console.log("Scan rejected: Too blurry (Score:", score, ")");
        toast({ title: "Image blurry", description: "Hold still for a clearer scan.", variant: "destructive" });
        setFrozenFrame(null);
        setScanning(false);
        return;
      }

      // 4. Rectangle/Edge Detection (Ultra)
      const { detected, score: edgeScore } = await detectCardShape(imageDataUrl);
      if (!detected) {
        console.log("Scan rejected: No card shape (Score:", edgeScore, ")");
        toast({ title: "No card detected", description: "Align the card within the frame.", variant: "destructive" });
        setFrozenFrame(null);
        setScanning(false);
        return;
      }

      // 5. Pattern Detection (Ring Buffer - Ultra)
      if (scanRingBuffer.current.some(h => compareHashes(h, currentHash) > 0.96)) {
        console.log("Duplicate scan detected in ring buffer");
        toast({ title: "Already scanned", description: "This card is already indexed.", duration: 2000 });
        setFrozenFrame(null);
        setScanning(false);
        return;
      }

      // 6. Persistent Cache Check
      const cached = getCachedScan(game, currentHash);
      if (cached) {
        console.log("Cache hit for hash:", currentHash);
        lastScannedHash.current = currentHash;
        addToRingBuffer(currentHash);
        processScanResults(cached);
        return;
      }

      // 7. API Request
      const { data, error } = await supabase.functions.invoke("scan-card", { body: { image: imageDataUrl, game } });
      if (error) throw error;
      // Update session and persistent cache on success
      lastScannedHash.current = currentHash;
      if (data.candidates?.length > 0 && data.candidates[0].confidence >= 0.85) {
        setCachedScan(game, currentHash, data);
        addToRingBuffer(currentHash);
      }

      processScanResults(data);
    } catch (error: any) {
      toast({ title: "Scan failed", description: error.message, variant: "destructive" });
      triggerHaptic("error");
      setFrozenFrame(null);
    } finally {
      setScanning(false);
    }
  };

  const processScanResults = (data: any) => {
    if (data.candidates?.length > 0) {
      const top = data.candidates[0];
      if (top.confidence >= 0.85) {
        addCardToCollection(top, true);
        toast({
          title: `✓ ${top.card_name}`,
          description: `Added to collection (${Math.round(top.confidence * 100)}% match)`,
        });
        setFrozenFrame(null);
      } else {
        setCandidates(data.candidates);
        triggerHaptic("success");
      }
    } else {
      toast({ title: "No card detected", description: "Try again with better lighting.", variant: "destructive" });
      triggerHaptic("error");
      setFrozenFrame(null);
    }
  };

  const addToRingBuffer = (hash: string) => {
    const buffer = scanRingBuffer.current;
    if (!buffer.some(h => compareHashes(h, hash) > 0.98)) {
      buffer.unshift(hash);
      if (buffer.length > 5) buffer.pop();
    }
  };

  const captureAndScan = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    triggerHaptic("click");

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);

    setFrozenFrame(dataUrl); // Instant visual feedback
    // Don't stop camera — keep it running for continuous scanning
    await scanImage(dataUrl);
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      setFrozenFrame(dataUrl);
      await scanImage(dataUrl);
    };
    reader.readAsDataURL(file);
    // Reset file input so same file can be re-selected
    e.target.value = "";
  };

  const handleManualAdd = (card: ScanCandidate) => {
    addCardToCollection(card, false);
    setCandidates([]);
    setSelectedCard(null);
    setFrozenFrame(null);
  };

  const resetScan = () => {
    setCandidates([]);
    setSelectedCard(null);
    setFrozenFrame(null);
    // Optional: Clear hash if user explicitly seeks reset, though keeping it prevents immediate re-scan of same card
    // lastScannedHash.current = null; 
  };

  const getSubline = (c: ScanCandidate) => {
    if (game === "mtg") return `${c.mana_cost || ""} · ${c.card_type}`;
    return `${c.attribute || ""} · ${c.card_type}${c.atk !== undefined ? ` · ATK ${c.atk}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-lg space-y-3 pb-2 flex-1 flex flex-col relative w-full h-full min-h-0">
      <style>{`
        @keyframes scan-line {
          0% { top: 10%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 90%; opacity: 0; }
        }
        .scan-animation {
          position: absolute;
          left: 5%;
          right: 5%;
          height: 2px;
          background: linear-gradient(to right, transparent, #3b82f6, transparent);
          box-shadow: 0 0 15px 2px #3b82f6;
          z-index: 25;
          animation: scan-line 2s ease-in-out infinite;
        }
      `}</style>

      {/* Compact header */}
      <div className="flex items-center justify-between z-10 px-1 relative shrink-0">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight">Scan Card</h1>
          <p className="text-[11px] text-muted-foreground">
            {scanHistory.length > 0
              ? `${scanHistory.length} card${scanHistory.length !== 1 ? "s" : ""} added this session`
              : `Point at a ${gameLabel} card`}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {scanHistory.length > 0 && (
            <Badge variant="secondary" className="text-[10px] tabular-nums">{scanHistory.length} scanned</Badge>
          )}
        </div>
      </div>

      {/* Last-added flash — more prominent */}
      {lastAdded && (
        <div className="absolute top-14 left-4 right-4 z-40 flex items-center gap-2.5 rounded-xl border border-primary/30 bg-background/90 backdrop-blur-md shadow-xl px-3.5 py-2.5 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 shrink-0">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold truncate">{lastAdded}</p>
            <p className="text-[10px] text-muted-foreground">Added to collection</p>
          </div>
          <Badge className="bg-primary text-primary-foreground text-[10px] shrink-0 shadow-sm">+1</Badge>
        </div>
      )}

      {/* Main Camera Area - Grows to fill */}
      <div className="flex-1 relative overflow-hidden rounded-2xl border border-border shadow-md bg-black w-full">
        {/* VIDEO ELEMENT MUST BE IN DOM ALWAYS FOR REF TO WORK RELIABLY */}
        <video
          ref={videoRef}
          className={cn(
            "absolute inset-0 w-full h-full object-cover transition-opacity duration-300",
            cameraActive ? "opacity-100" : "opacity-0"
          )}
          playsInline
          muted
        />

        {frozenFrame && (
          <img src={frozenFrame} className="absolute inset-0 w-full h-full object-cover z-10" alt="Captured frame" />
        )}

        {!cameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground bg-muted/20 z-20">
            <div className="flex flex-col items-center gap-4 p-6 text-center">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                <Camera className="h-8 w-8 opacity-50" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">Camera inactive</p>
                <p className="text-xs max-w-[200px]">Check permissions or try uploading an image.</p>
              </div>
              <Button onClick={startCamera} size="sm" variant="secondary">
                Open Camera
              </Button>
            </div>
          </div>
        )}

        {/* Viewfinder overlay */}
        {cameraActive && !candidates.length && !scanning && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="relative h-[65%] w-[80%] max-w-[300px]">
              {/* Corner brackets */}
              <div className="absolute left-0 top-0 h-8 w-8 rounded-tl-xl border-l-4 border-t-4 border-white/80" />
              <div className="absolute right-0 top-0 h-8 w-8 rounded-tr-xl border-r-4 border-t-4 border-white/80" />
              <div className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-xl border-b-4 border-l-4 border-white/80" />
              <div className="absolute bottom-0 right-0 h-8 w-8 rounded-br-xl border-b-4 border-r-4 border-white/80" />
            </div>
            {/* Dim outside viewfinder */}
            <div className="absolute inset-0 bg-black/40" style={{ clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 17.5%, 10% 17.5%, 10% 82.5%, 90% 82.5%, 90% 17.5%, 0% 17.5%)" }} />
          </div>
        )}

        {/* Laser Scanning Animation */}
        {scanning && <div className="scan-animation" />}

        {/* Candidates Overlay Layout */}
        {candidates.length > 0 && (
          <div className="absolute inset-x-0 bottom-0 top-0 z-30 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/40 to-transparent">
            {/* Dismiss area (top part) */}
            <div className="flex-1" onClick={resetScan} />

            {/* Carousel / List */}
            <div className="p-4 space-y-3 animate-in slide-in-from-bottom-10 duration-300">
              <div className="flex items-center justify-between px-1">
                <p className="text-xs font-semibold text-white/90 uppercase tracking-wider shadow-sm">
                  Select match ({candidates.length})
                </p>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-white/70 hover:text-white" onClick={resetScan}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid gap-2 max-h-[50vh] overflow-y-auto pr-1">
                {candidates.map((c) => (
                  <div
                    key={c.card_id}
                    className={cn(
                      "flex items-center gap-3 p-2 rounded-xl border backdrop-blur-md transition-all active:scale-[0.98] cursor-pointer",
                      selectedCard?.card_id === c.card_id
                        ? "bg-primary/90 border-primary text-primary-foreground"
                        : "bg-black/60 border-white/10 text-white hover:bg-black/70"
                    )}
                    onClick={() => setSelectedCard(c)}
                  >
                    {c.card_image_url ? (
                      <img src={c.card_image_url} alt={c.card_name} className="h-12 w-8.5 rounded object-cover shadow-sm bg-black/50" />
                    ) : (
                      <div className="h-12 w-8.5 rounded bg-white/10" />
                    )}

                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium truncate leading-tight">{c.card_name}</p>
                        <Badge variant={selectedCard?.card_id === c.card_id ? "secondary" : "outline"} className="text-[9px] h-4 px-1 border-white/20">
                          {Math.round(c.confidence * 100)}%
                        </Badge>
                      </div>
                      <p className={cn("text-[10px] mt-0.5 opacity-80 truncate")}>
                        {c.card_set} · #{c.card_number}
                      </p>
                    </div>

                    {selectedCard?.card_id === c.card_id && <Check className="h-4 w-4 shrink-0" />}
                  </div>
                ))}
              </div>

              {selectedCard ? (
                <Button className="w-full h-12 text-base font-semibold shadow-xl shadow-primary/20" onClick={() => handleManualAdd(selectedCard)} disabled={addCard.isPending}>
                  {addCard.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Check className="mr-2 h-5 w-5" />}
                  Add Card
                </Button>
              ) : (
                <Button variant="secondary" className="w-full h-10 bg-white/10 hover:bg-white/20 text-white border-0 backdrop-blur-md" onClick={resetScan}>
                  Scan Again
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Loading / Action Overlay */}
        <div className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-4 z-20 pointer-events-none">
          {scanning ? (
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/60 backdrop-blur-md text-white border border-white/10 shadow-lg animate-pulse">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span className="text-sm font-medium">Identifying...</span>
            </div>
          ) : (
            !candidates.length && cameraActive && (
              <button
                onClick={captureAndScan}
                className="pointer-events-auto h-16 w-16 rounded-full border-4 border-white/30 bg-white/20 backdrop-blur-sm flex items-center justify-center transition-transform active:scale-95 hover:bg-white/30 shadow-2xl"
              >
                <div className="h-12 w-12 rounded-full bg-white shadow-sm" />
              </button>
            )
          )}
        </div>

        {/* Upload Button (Small, Corner) */}
        {!scanning && !candidates.length && (
          <Button
            variant="secondary"
            size="icon"
            className="absolute bottom-6 right-6 z-20 h-10 w-10 rounded-full bg-black/40 hover:bg-black/60 text-white border border-white/10 backdrop-blur-md shadow-lg"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
          </Button>
        )}
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default Scanner;
