import { useState, useRef, useCallback, useEffect } from "react";
import { useCollection } from "@/hooks/useCollection";
import { useGameContext } from "@/hooks/useGameContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Layers,
  Zap,
  Check,
  X,
  Plus,
  Trash2,
  ChevronRight,
  ChevronDown,
  Info,
  Camera,
  Upload,
  Loader2,
  RotateCcw,
  Sparkles
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { type Json } from "@/integrations/supabase/types";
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
  legalities?: Json;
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

const AUTO_SCAN_COOLDOWN_MS = 6000;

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
  const [capturedPhotoDataUrl, setCapturedPhotoDataUrl] = useState<string | null>(null);
  const [autoScan, setAutoScan] = useState(true);
  const [frameStability, setFrameStability] = useState(0); // 0-1 similarity score
  const [proximityWarning, setProximityWarning] = useState(false);
  const [glareWarning, setGlareWarning] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [sessionCards, setSessionCards] = useState<ScanCandidate[]>([]); // Current session scans
  const [cooldownRemaining, setCooldownRemaining] = useState(0); // in ms
  const [stableFrameCount, setStableFrameCount] = useState(0); // For UI feedback
  const [flyOffCard, setFlyOffCard] = useState<string | null>(null); // For success animation
  const successSound = useRef<HTMLAudioElement | null>(null);
  const hasMovedRef = useRef(false); // Track motion since last scan for bypass
  const lastScannedHash = useRef<string | null>(null);
  const scanRingBuffer = useRef<string[]>([]); // Last 5 unique hashes
  const lastAttemptHash = useRef<string | null>(null); // For motion tracking
  const lastAutoScanTime = useRef<number>(0);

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
    } catch (err) {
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
      } catch (fallbackErr) {
        console.error("Camera init failed:", fallbackErr);

        let title = "Camera error";
        let description = "Could not start camera.";

        const err = fallbackErr as Error; // Cast to access name/message safely

        if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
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

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  // Auto-start camera on mount
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  useEffect(() => {
    // Initialize success sound
    successSound.current = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
    successSound.current.volume = 0.3;
  }, []);

  const triggerHaptic = (type: "success" | "error" | "click" = "success") => {
    if (navigator.vibrate) {
      if (type === "success") navigator.vibrate(200);
      else if (type === "click") navigator.vibrate(50);
      else navigator.vibrate([100, 50, 100]);
    }
  };

  const uploadUserPhoto = useCallback(async (dataUrl: string): Promise<string | null> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      // Convert data URL to blob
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

  const addCardToCollection = useCallback(async (card: ScanCandidate, isAuto = false, capturedPhotoDataUrl?: string) => {
    // Upload photo in background — don't block card addition
    let userPhotoUrl: string | null = null;
    if (capturedPhotoDataUrl) {
      userPhotoUrl = await uploadUserPhoto(capturedPhotoDataUrl);
    }

    addCard.mutate({
      game: game,
      card_id: card.card_id,
      card_name: card.card_name,
      card_image_url: card.card_image_url,
      card_set: card.card_set,
      card_number: card.card_number,
      card_type: card.card_type,
      energy_type: card.energy_type,
      quantity: 1,
      user_photo_url: userPhotoUrl,
    });
    setSessionCards(prev => [card, ...prev]);
    setFlyOffCard(card.card_image_url);
    setTimeout(() => setFlyOffCard(null), 800);
    hasMovedRef.current = false;
    triggerHaptic("success");
    if (successSound.current) successSound.current.play().catch(() => { });

    if (isAuto) {
      toast({
        title: `✓ ${card.card_name}`,
        description: "Auto-added to session",
      });
    }
  }, [addCard, game, uploadUserPhoto, toast]);

  const scanImage = async (originalImageDataUrl: string, isRetry = false) => {
    setScanning(true);
    if (!isRetry) {
      setCandidates([]);
      setSelectedCard(null);
    }

    try {
      // 1. Resolution & Proactive Enhancement (Ultra-Responsive)
      let imageDataUrl = await resizeImage(originalImageDataUrl, 800);
      if (!isRetry) {
        imageDataUrl = await enhanceImage(imageDataUrl);
      } else {
        imageDataUrl = await applyHighContrastFilter(imageDataUrl);
      }

      // 2. Motion Delta Detection (Ultra)
      const currentHash = await calculatePhash(imageDataUrl);
      if (lastAttemptHash.current) {
        const frameSimilarity = compareHashes(lastAttemptHash.current, currentHash);
        setFrameStability(frameSimilarity);
        if (frameSimilarity < 0.50) { // Further relaxed from 0.60
          console.log("Scan rejected: Excessive motion (Similarity:", frameSimilarity, ")");
          if (!autoScan) toast({ title: "Moving too fast", description: "Hold still for a moment.", variant: "destructive" });
          setFrozenFrame(null);
          setScanning(false);
          lastAttemptHash.current = currentHash;
          return;
        }
      }
      lastAttemptHash.current = currentHash;

      // 3. Quality Gates
      const brightness = await getBrightness(imageDataUrl);
      if (brightness < 15) { // Further relaxed from 20
        if (!autoScan) toast({ title: "Too dark", description: "Try scanning in better lighting.", variant: "destructive" });
        setFrozenFrame(null);
        setScanning(false);
        return;
      }

      if (brightness > 255) { // Effectively removed
        setFrozenFrame(null);
        setScanning(false);
        return;
      }

      const { blurry, score } = await isBlurry(imageDataUrl);
      if (blurry) {
        console.log("Scan rejected: Too blurry (Score:", score, ")");
        if (!autoScan) toast({ title: "Image blurry", description: "Hold still for a clearer scan.", variant: "destructive" });
        setFrozenFrame(null);
        setScanning(false);
        return;
      }

      // 4. Rectangle/Edge Detection (Ultra) - Hard gate removed
      const { detected, score: edgeScore } = await detectCardShape(imageDataUrl);
      if (!detected) {
        console.log("Card shape not detected (Score:", edgeScore, "), but proceeding anyway...");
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

      // 8. Adaptive Retry Check (Ultra-Responsive)
      if (!isRetry && data.candidates?.length > 0 && data.candidates[0].confidence < 0.7 && data.candidates[0].confidence > 0.3) {
        console.log("Low confidence hit (", data.candidates[0].confidence, "), attempting high-contrast retry...");
        setIsRetrying(true);
        await scanImage(originalImageDataUrl, true);
        return;
      }
      setIsRetrying(false);

      // Update session and persistent cache on success
      lastScannedHash.current = currentHash;
      if (data.candidates?.length > 0 && data.candidates[0].confidence >= 0.85) {
        setCachedScan(game, currentHash, data);
        addToRingBuffer(currentHash);
      }

      processScanResults(data);
    } catch (error) {
      const err = error as Error;
      toast({ title: "Scan failed", description: err.message, variant: "destructive" });
      triggerHaptic("error");
      setFrozenFrame(null);
    } finally {
      setScanning(false);
    }
  };

  const processScanResults = (data: { candidates?: ScanCandidate[] }) => {
    if (data.candidates?.length > 0) {
      const top = data.candidates[0];
      if (top.confidence >= 0.85) {
        addCardToCollection(top, true, capturedPhotoDataUrl || undefined);
        setFrozenFrame(null);
        setCapturedPhotoDataUrl(null);
        setScanning(false);
      } else {
        setCandidates(data.candidates);
        triggerHaptic("success");
      }
    } else {
      toast({ title: "No card detected", description: "Try again with better lighting or zoom in.", variant: "destructive" });
      triggerHaptic("error");
      setFrozenFrame(null);
      setCapturedPhotoDataUrl(null);
    }
  };

  const addToRingBuffer = (hash: string) => {
    const buffer = scanRingBuffer.current;
    if (!buffer.some(h => compareHashes(h, hash) > 0.98)) {
      buffer.unshift(hash);
      if (buffer.length > 5) buffer.pop();
    }
  };

  const captureAndScan = useCallback(async (isAuto = false) => {
    if (!videoRef.current || !canvasRef.current || scanning) return;
    if (!isAuto) triggerHaptic("click");

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);

    if (!isAuto) {
      setFrozenFrame(dataUrl);
      setCapturedPhotoDataUrl(dataUrl);
    } else {
      setCapturedPhotoDataUrl(dataUrl); // Always capture for photo storage
    }

    // burst-capture logic for auto-scan
    let finalImageDataUrl = dataUrl;
    if (isAuto && videoRef.current && canvasRef.current) {
      const frames = [dataUrl];
      // Capture 2 more frames very quickly
      for (let i = 0; i < 2; i++) {
        await new Promise(r => setTimeout(r, 50));
        canvasRef.current.getContext("2d")!.drawImage(videoRef.current, 0, 0);
        frames.push(canvasRef.current.toDataURL("image/jpeg", 0.85));
      }
      finalImageDataUrl = await getBestFrame(frames);
    }

    // Targeted Cropping (Extreme)
    const bbox = await findCardBoundingBox(finalImageDataUrl);
    if (bbox && bbox.w > 0.2) {
      console.log("Applying targeted crop to card boundaries:", bbox);
      finalImageDataUrl = await cropToBoundingBox(finalImageDataUrl, bbox);
    }

    await scanImage(finalImageDataUrl);
  }, [scanning, scanImage]);

  // Auto-scan logic - Stability Triggered
  useEffect(() => {
    if (!autoScan || !cameraActive || (scanning && !isRetrying) || candidates.length > 0) return;

    let analysisInProgress = false;

    const analysisLoop = async () => {
      if (!autoScan || !cameraActive || scanning || candidates.length > 0 || analysisInProgress) {
        requestAnimationFrame(analysisLoop);
        return;
      }

      const timeSinceLastScan = Date.now() - lastAutoScanTime.current;

      if (timeSinceLastScan < AUTO_SCAN_COOLDOWN_MS) {
        setCooldownRemaining(Math.max(0, AUTO_SCAN_COOLDOWN_MS - timeSinceLastScan));
        requestAnimationFrame(analysisLoop);
        return;
      }

      setCooldownRemaining(0);

      if (videoRef.current && canvasRef.current) {
        analysisInProgress = true;
        const canvas = canvasRef.current;
        const video = videoRef.current;
        const ctx = canvas.getContext("2d", { alpha: false });
        if (ctx) {
          canvas.width = 160;
          canvas.height = 120;
          ctx.drawImage(video, 0, 0, 160, 120);
          const analysisUrl = canvas.toDataURL("image/jpeg", 0.5);
          const currentHash = await calculatePhash(analysisUrl);

          if (lastAttemptHash.current) {
            const stability = compareHashes(lastAttemptHash.current, currentHash);
            setFrameStability(stability);

            // High-frequency Proximity & Glare Detection (Extreme)
            const bbox = await findCardBoundingBox(analysisUrl);
            const isTooFar = !!bbox && bbox.w < 0.4;
            setProximityWarning(isTooFar);

            const glareScore = await detectGlare(analysisUrl);
            const isGlarey = glareScore > 0.07;
            setGlareWarning(isGlarey);

            // Adaptive Cooldown Bypass & Movement Lock
            if (stability < 0.45) hasMovedRef.current = true; // Mark that user has moved/swapped

            if (cooldownRemaining > 0) {
              if (hasMovedRef.current && stability > 0.92 && !isTooFar && !isGlarey) {
                setCooldownRemaining(0);
                lastAutoScanTime.current = 0;
              }
            }

            // Strict Movement Lock: Only trigger stability build-up if a move was detected since last scan
            if (stability > 0.92 && !isTooFar && !isGlarey && (cooldownRemaining === 0 && hasMovedRef.current)) {
              setStableFrameCount(prev => {
                const updated = prev + 1;
                if (updated > 0 && updated < 3) triggerHaptic("click");
                if (updated === 1 && !scanning) captureAndScan(true);
                if (updated >= 3) {
                  lastAutoScanTime.current = Date.now();
                  captureAndScan(true);
                  return 0;
                }
                return updated;
              });
            } else {
              setStableFrameCount(0);
            }

            // If we aren't scanning and cooldown is done, but haven't moved yet...
            // we just stay in setStableFrameCount(0) and wait
          }
          lastAttemptHash.current = currentHash;
        }
        analysisInProgress = false;
      }

      // Throttled analysis loop (~10fps)
      setTimeout(() => requestAnimationFrame(analysisLoop), 100);
    };

    const requestId = requestAnimationFrame(analysisLoop);
    return () => cancelAnimationFrame(requestId);
  }, [autoScan, cameraActive, scanning, candidates.length, captureAndScan, isRetrying, cooldownRemaining]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      setFrozenFrame(dataUrl);
      setCapturedPhotoDataUrl(dataUrl);
      await scanImage(dataUrl);
    };
    reader.readAsDataURL(file);
    // Reset file input so same file can be re-selected
    e.target.value = "";
  };

  const handleManualAdd = (card: ScanCandidate) => {
    addCardToCollection(card, false, capturedPhotoDataUrl || undefined);
    setCandidates([]);
    setSelectedCard(null);
    setFrozenFrame(null);
    setCapturedPhotoDataUrl(null);
  };

  const resetScan = () => {
    setCandidates([]);
    setSelectedCard(null);
    setFrozenFrame(null);
    setCapturedPhotoDataUrl(null);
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
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
        @keyframes breathe {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.05); opacity: 1; }
        }
        .animate-breathe {
          animation: breathe 2s ease-in-out infinite;
        }
        @keyframes portal-pulse {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
          70% { transform: scale(1.05); box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
        }
        .animate-portal {
          animation: portal-pulse 1.5s infinite;
        }
        @keyframes aura-pulse {
          0%, 100% { opacity: 0.05; }
          50% { opacity: 0.15; }
        }
        .animate-aura {
          animation: aura-pulse 4s ease-in-out infinite;
        }
        @keyframes fly-to-tray {
          0% { transform: scale(1) translate(0, 0); opacity: 1; border-radius: 12px; }
          100% { transform: scale(0.1) translate(-150px, 400px); opacity: 0; border-radius: 50%; }
        }
        .animate-fly-off {
          animation: fly-to-tray 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        @keyframes metronome {
          0%, 100% { opacity: 0.05; transform: scale(1); }
          50% { opacity: 0.2; transform: scale(1.02); }
        }
        .animate-metronome {
          animation: metronome 8s ease-in-out infinite;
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
        <div className="flex items-center gap-4 px-4 py-3 bg-black/40 backdrop-blur-xl border-b border-white/10 rounded-xl overflow-hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAutoScan(!autoScan)}
            className={`flex-1 h-10 gap-2 rounded-xl transition-all duration-300 ${autoScan
              ? "bg-primary/20 text-primary border border-primary/20 hover:bg-primary/30"
              : "bg-white/5 text-white/40 border border-white/5"
              }`}
          >
            <Zap className={`h-4 w-4 ${autoScan ? "fill-primary animate-pulse" : ""}`} />
            <span className="text-xs font-bold uppercase tracking-wider">
              {autoScan ? "Hands-Free On" : "Hands-Free Off"}
            </span>
          </Button>
          <Badge variant="secondary" className="text-[10px] tabular-nums">{scanHistory.length} scanned</Badge>
        </div>
      </div>

      {/* Session Summary Tray (Hands-Free) */}
      {sessionCards.length > 0 && (
        <div className="absolute bottom-24 left-4 right-4 z-30 pointer-events-auto animate-in slide-in-from-bottom-4 duration-500">
          <div className="bg-black/80 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
            <div className="px-4 py-3 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Layers className="h-4 w-4 text-primary" />
                  <span className="absolute -top-2 -right-2 bg-primary text-[8px] font-black text-black px-1 rounded-full animate-bounce">
                    {sessionCards.length}
                  </span>
                </div>
                <span className="text-xs font-bold text-white uppercase tracking-widest">Session Summary</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-full hover:bg-white/10"
                onClick={() => setSessionCards([])}
              >
                <X className="h-3 w-3 text-white/40" />
              </Button>
            </div>
            <div className="px-2 py-3 flex gap-3 overflow-x-auto scrollbar-hide">
              {sessionCards.map((card, i) => (
                <div key={`${card.card_id}-${i}`} className="flex-shrink-0 relative group">
                  <div className="w-16 h-22 rounded-md overflow-hidden border border-white/10 shadow-lg transition-transform group-hover:scale-105">
                    <img src={card.card_image_url} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="absolute -top-1 -right-1 bg-green-500 rounded-full p-0.5 border border-black">
                    <Check className="h-2 w-2 text-white" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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
        {cameraActive && !candidates.length && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center z-20">
            {/* Ambient State Aura */}
            <div
              className={cn(
                "absolute inset-0 transition-all duration-1000",
                cooldownRemaining > 0 ? "bg-black/40 animate-aura" :
                  stableFrameCount > 0 ? "bg-primary/20 animate-aura" :
                    hasMovedRef.current ? "bg-blue-500/10 animate-metronome" : "bg-white/5 animate-metronome"
              )}
            />

            {/* Viewfinder Brackets */}
            <div className="relative h-[65%] w-[80%] max-w-[300px] transition-all duration-500">
              {/* Corner brackets */}
              {[
                "left-0 top-0 rounded-tl-2xl border-l-4 border-t-4",
                "right-0 top-0 rounded-tr-2xl border-r-4 border-t-4",
                "left-0 bottom-0 rounded-bl-2xl border-l-4 border-b-4",
                "right-0 bottom-0 rounded-br-2xl border-r-4 border-b-4",
              ].map((style, i) => (
                <div
                  key={i}
                  className={cn(
                    "absolute h-10 w-10 transition-all duration-300",
                    style,
                    cooldownRemaining > 0
                      ? "border-white/10"
                      : stableFrameCount > 0
                        ? "border-primary scale-95 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                        : "border-white/40 animate-breathe"
                  )}
                />
              ))}

              {/* Central Action Portal */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                {cooldownRemaining > 0 ? (
                  <div className="flex flex-col items-center gap-3 animate-in fade-in zoom-in duration-300">
                    <div className="relative h-20 w-20 flex items-center justify-center">
                      <svg className="h-full w-full rotate-[-90deg]">
                        <circle
                          cx="40"
                          cy="40"
                          r="36"
                          fill="transparent"
                          stroke="currentColor"
                          strokeWidth="3"
                          className="text-white/5"
                        />
                        <circle
                          cx="40"
                          cy="40"
                          r="36"
                          fill="transparent"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeDasharray={226}
                          strokeDashoffset={226 * (cooldownRemaining / AUTO_SCAN_COOLDOWN_MS)}
                          className="text-primary/40 transition-all duration-100 ease-linear"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xl font-black tabular-nums text-white/90">
                          {Math.ceil(cooldownRemaining / 1000)}s
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <Badge variant="outline" className="bg-black/60 border-white/10 text-[8px] uppercase tracking-[0.3em] px-3 py-0.5 text-white/60">
                        Cooldown
                      </Badge>
                      <span className="text-[10px] font-black text-primary animate-pulse uppercase tracking-widest">
                        Swap Card
                      </span>
                    </div>
                  </div>
                ) : scanning ? (
                  <div className="flex flex-col items-center gap-3 animate-portal">
                    <div className="h-14 w-14 rounded-full border-4 border-primary border-t-transparent animate-spin shadow-[0_0_20px_rgba(59,130,246,0.5)]" />
                    <span className="text-xs font-black text-primary uppercase tracking-[0.4em] drop-shadow-md">
                      Indexing
                    </span>
                  </div>
                ) : stableFrameCount > 0 ? (
                  <div className="flex flex-col items-center gap-4 scale-110 transition-transform duration-300">
                    <div className="relative h-20 w-20 flex items-center justify-center">
                      <svg className="h-full w-full rotate-[-90deg]">
                        {[0, 1, 2].map(i => (
                          <circle
                            key={i}
                            cx="40"
                            cy="40"
                            r="34"
                            fill="transparent"
                            stroke="currentColor"
                            strokeWidth="6"
                            strokeDasharray="68 3"
                            strokeDashoffset={-(71 * i)}
                            className={cn(
                              "transition-all duration-500",
                              stableFrameCount > i ? "text-primary opacity-100" : "text-white/10 opacity-30"
                            )}
                          />
                        ))}
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className={cn("h-4 w-4 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.3)] transition-all duration-300", stableFrameCount >= 3 ? "bg-primary scale-150" : "bg-white/40")} />
                      </div>
                    </div>
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="text-[11px] font-black text-white uppercase tracking-[0.3em] bg-primary/90 px-5 py-1 rounded-full shadow-2xl">
                        Stay Still
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4 opacity-100">
                    {!hasMovedRef.current && cooldownRemaining === 0 ? (
                      <div className="flex flex-col items-center gap-4">
                        <div className="relative h-16 w-16">
                          <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-metronome" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="h-8 w-8 rounded-full bg-white/5 animate-pulse" />
                          </div>
                        </div>
                        <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.5em]">
                          Ready for next
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="relative h-16 w-16 group">
                          <div className="absolute inset-0 rounded-full border-2 border-white/5 animate-spin-slow" />
                          <div className="absolute inset-2 rounded-full border border-white/10 border-dashed animate-spin-slow reverse" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Camera className="h-6 w-6 text-white/20" />
                          </div>
                        </div>
                        <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] translate-y-1">
                          Ready
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Warnings Overlay (Extreme) */}
              <div className="absolute -top-16 left-0 right-0 flex flex-col items-center gap-2">
                {proximityWarning && (
                  <div className="px-4 py-2 rounded-xl bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest animate-bounce shadow-2xl border-2 border-amber-400">
                    Move Closer
                  </div>
                )}
                {glareWarning && (
                  <div className="px-4 py-2 rounded-xl bg-red-600 text-white text-[10px] font-black uppercase tracking-widest animate-pulse shadow-2xl border-2 border-red-500">
                    Avoid Glare
                  </div>
                )}
              </div>
            </div>

            {/* Hint text at the bottom of viewfinder */}
            {!cooldownRemaining && !scanning && !stableFrameCount && (
              <p className="mt-8 text-[11px] font-medium text-white/40 uppercase tracking-[0.2em] animate-pulse">
                Align card within brackets
              </p>
            )}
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
              <span className="text-sm font-medium">{isRetrying ? "Refining shot..." : "Identifying..."}</span>
            </div>
          ) : (
            !candidates.length && cameraActive && (
              <button
                onClick={() => captureAndScan()}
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

      {/* Success Fly-off Animation */}
      {flyOffCard && (
        <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
          <div className="w-32 h-44 rounded-xl border-2 border-primary overflow-hidden shadow-2xl animate-fly-off">
            <img src={flyOffCard} alt="Scanned card" className="w-full h-full object-cover" />
          </div>
        </div>
      )}

      <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default Scanner;
