import { useState, useRef, useCallback, useEffect } from "react";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { useGameContext } from "@/hooks/useGameContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Capacitor } from "@capacitor/core";
import { cn } from "@/lib/utils";
import {
  calculatePhash,
  compareHashes,
  isBlurry,
  detectGlare,
  findCardBoundingBox,
  cropToBoundingBox,
  resizeImage,
  enhanceImage,
  applyHighContrastFilter,
  getCachedScan,
  setCachedScan,
} from "@/utils/imageProcessing";
import { useScannerCamera } from "@/hooks/useScannerCamera";
import { ScanCandidate } from "@/components/scanner/types";
import { ScannerViewfinder } from "@/components/scanner/ScannerViewfinder";
import { ScannerFooter } from "@/components/scanner/ScannerFooter";
import { SuccessAnimation } from "@/components/scanner/SuccessAnimation";
import { ScannerStyles } from "@/components/scanner/ScannerStyles";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, RotateCcw, Loader2, X } from "lucide-react";

type ScanStatus = "idle" | "preparing" | "scanning" | "processing" | "candidates" | "success" | "error";

interface DeckScannerProps {
  onCardScanned: (card: ScanCandidate) => void;
  onClose: () => void;
}

export const DeckScanner = ({ onCardScanned, onClose }: DeckScannerProps) => {
  const { game } = useGameContext();
  const { toast } = useToast();
  const { videoRef, canvasRef, cameraActive } = useScannerCamera();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [scanStatus, setScanStatus] = useState<ScanStatus>("idle");
  const [candidates, setCandidates] = useState<ScanCandidate[]>([]);
  const [selectedCard, setSelectedCard] = useState<ScanCandidate | null>(null);
  const [frozenFrame, setFrozenFrame] = useState<string | null>(null);
  const [frameStability, setFrameStability] = useState(0);
  const [proximityWarning, setProximityWarning] = useState(false);
  const [glareWarning, setGlareWarning] = useState(false);
  const [flyOffCard, setFlyOffCard] = useState<string | null>(null);
  const [aiTip, setAiTip] = useState<string | null>(null);

  const scanRingBuffer = useRef<string[]>([]);
  const lastScannedHash = useRef<string | null>(null);

  const triggerHaptic = async (type: "success" | "error" | "click" = "success") => {
    try {
      if (type === "success") await Haptics.notification({ type: NotificationType.Success });
      else if (type === "click") await Haptics.impact({ style: ImpactStyle.Light });
      else await Haptics.notification({ type: NotificationType.Error });
    } catch {
      if (navigator.vibrate) {
        if (type === "success") navigator.vibrate(200);
        else if (type === "click") navigator.vibrate(50);
        else navigator.vibrate([100, 50, 100]);
      }
    }
  };

  const addToRingBuffer = (hash: string) => {
    const buffer = scanRingBuffer.current;
    if (!buffer.some((h) => compareHashes(h, hash) > 0.98)) {
      buffer.unshift(hash);
      if (buffer.length > 5) buffer.pop();
    }
  };

  const handleScanResults = useCallback(
    (data: { candidates?: ScanCandidate[]; tip?: string }, _capturedUrl: string) => {
      if (data.candidates?.length) {
        const top = data.candidates[0];
        if (top.confidence >= 0.85) {
          // Auto-add high confidence
          onCardScanned(top);
          setFlyOffCard(top.card_image_url);
          setTimeout(() => setFlyOffCard(null), 800);
          if (data.tip) setAiTip(data.tip);
          triggerHaptic("success");
          setFrozenFrame(null);
          setScanStatus("idle");
        } else {
          setCandidates(data.candidates);
          setScanStatus("candidates");
          triggerHaptic("success");
        }
      } else {
        toast({ title: "No card detected", description: "Try again with better lighting.", variant: "destructive" });
        triggerHaptic("error");
        setScanStatus("error");
        setFrozenFrame(null);
      }
    },
    [onCardScanned, toast]
  );

  const executeScan = useCallback(
    async (source: "manual" | "upload", uploadDataUrl?: string) => {
      if (scanStatus !== "idle" && scanStatus !== "error") return;
      setScanStatus("preparing");
      setCandidates([]);
      setSelectedCard(null);

      try {
        let originalDataUrl = uploadDataUrl;

        if (source !== "upload") {
          if (!videoRef.current || !canvasRef.current) throw new Error("Camera not ready");
          const canvas = canvasRef.current;
          const video = videoRef.current;
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          canvas.getContext("2d")!.drawImage(video, 0, 0);
          originalDataUrl = canvas.toDataURL("image/jpeg", 0.85);
          setFrozenFrame(originalDataUrl);
          triggerHaptic("click");

          const bbox = await findCardBoundingBox(originalDataUrl);
          if (bbox && bbox.w > 0.2) {
            originalDataUrl = await cropToBoundingBox(originalDataUrl, bbox);
          }
        } else if (!originalDataUrl) {
          throw new Error("No image data");
        }

        setScanStatus("scanning");

        let processedUrl = await resizeImage(originalDataUrl, 800);
        processedUrl = await enhanceImage(processedUrl);
        const currentHash = await calculatePhash(processedUrl);

        if (scanRingBuffer.current.some((h) => compareHashes(h, currentHash) > 0.96)) {
          toast({ title: "Already scanned", description: "This card is already indexed.", duration: 2000 });
          setScanStatus("idle");
          setFrozenFrame(null);
          return;
        }

        const cached = getCachedScan(game, currentHash);
        if (cached) {
          lastScannedHash.current = currentHash;
          addToRingBuffer(currentHash);
          handleScanResults(cached as any, originalDataUrl);
          return;
        }

        let { data, error } = await supabase.functions.invoke("scan-card", { body: { image: processedUrl, game } });
        if (error) throw error;

        if (data.candidates?.length > 0 && data.candidates[0].confidence < 0.7 && data.candidates[0].confidence > 0.3) {
          const highContrastUrl = await applyHighContrastFilter(processedUrl);
          const retryResult = await supabase.functions.invoke("scan-card", { body: { image: highContrastUrl, game: data.detectedGame || game } });
          if (!retryResult.error && retryResult.data.candidates?.[0]?.confidence > data.candidates[0].confidence) {
            data = retryResult.data;
          }
        }

        lastScannedHash.current = currentHash;
        if (data.candidates?.length > 0 && data.candidates[0].confidence >= 0.85) {
          setCachedScan(data.detectedGame || game, currentHash, data);
          addToRingBuffer(currentHash);
        }

        handleScanResults(data, originalDataUrl);
      } catch (error: any) {
        console.error("Scan error details:", error);
        let errorMessage = error.message || "An unexpected error occurred.";
        let errorTitle = "Scan failed";

        // Handle Supabase-specific function errors
        if (error.name === 'FunctionsHttpError') {
          const status = error.context?.status;
          errorTitle = `Scan Error (${status || 'HTTP'})`;
          
          try {
            const body = await error.context?.json();
            if (body?.error) errorMessage = body.error;
            if (body?.details) console.error("Error details:", body.details);
          } catch (e) {
            // Fallback to message
          }
        }

        toast({ title: errorTitle, description: errorMessage, variant: "destructive" });
        triggerHaptic("error");
        setScanStatus("error");
        setFrozenFrame(null);
      }
    },
    [scanStatus, game, toast, handleScanResults, videoRef, canvasRef]
  );

  // Frame analysis loop
  useEffect(() => {
    if (!cameraActive || scanStatus !== "idle" || Capacitor.isNativePlatform()) return;
    let active = true;
    const analyzeFrame = async () => {
      if (!videoRef.current || !canvasRef.current || !active) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = 300;
      canvas.height = (video.videoHeight / video.videoWidth) * 300;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.5);
      const blur = await isBlurry(dataUrl);
      const glare = await detectGlare(dataUrl);
      const bbox = await findCardBoundingBox(dataUrl);
      setFrameStability(blur.blurry ? 0 : 1);
      setGlareWarning(glare > 0.1);
      setProximityWarning(bbox ? bbox.w < 0.35 : false);
      if (active) setTimeout(analyzeFrame, 500);
    };
    analyzeFrame();
    return () => { active = false; };
  }, [cameraActive, scanStatus, videoRef, canvasRef]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      await executeScan("upload", ev.target?.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleManualAdd = (card: ScanCandidate) => {
    onCardScanned(card);
    setFlyOffCard(card.card_image_url);
    setTimeout(() => setFlyOffCard(null), 800);
    triggerHaptic("success");
    resetScan();
  };

  const resetScan = useCallback(() => {
    setCandidates([]);
    setSelectedCard(null);
    setFrozenFrame(null);
    setScanStatus("idle");
  }, []);

  useEffect(() => {
    return () => {
      setFrozenFrame(null);
      setCandidates([]);
    };
  }, []);

  return (
    <div className="relative flex flex-col w-full" style={{ height: "70vh" }}>
      <ScannerStyles />

      {/* Close button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-3 right-3 z-40 h-8 w-8 rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <X className="h-4 w-4" />
      </Button>

      <div
        className="flex-1 relative overflow-hidden rounded-2xl border border-white/5 shadow-2xl bg-black w-full min-h-0 flex flex-col"
        id="camera-preview-container"
      >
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
          scanning={scanStatus === "scanning" || scanStatus === "processing"}
          stability={frameStability}
          proximityWarning={proximityWarning}
          glareWarning={glareWarning}
        />

        {(scanStatus === "scanning" || scanStatus === "processing") && <div className="scan-animation" />}

        {/* Inline candidates for deck mode - simplified, no price input */}
        {candidates.length > 0 && (
          <div className="absolute inset-x-0 bottom-0 top-0 z-30 flex flex-col justify-end bg-gradient-to-t from-black/95 via-black/60 to-transparent">
            <div className="flex-1" onClick={resetScan} />
            <div className="p-4 pb-8 space-y-3 animate-in slide-in-from-bottom-10 duration-300">
              <div className="flex items-center justify-between px-1">
                <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">
                  Add to deck ({candidates.length})
                </p>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl bg-white/5 text-white/40 hover:text-white" onClick={resetScan}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid gap-2 max-h-[35vh] overflow-y-auto pr-1">
                {candidates.map((c) => (
                  <div
                    key={c.card_id}
                    className={cn(
                      "flex items-center gap-4 p-3 rounded-2xl transition-all active:scale-[0.98] cursor-pointer border",
                      selectedCard?.card_id === c.card_id
                        ? "bg-primary border-primary text-primary-foreground shadow-2xl shadow-primary/20"
                        : "bg-black/40 border-white/5 text-white hover:border-white/20"
                    )}
                    onClick={() => setSelectedCard(c)}
                  >
                    <div className="relative h-14 w-10 rounded-lg overflow-hidden bg-black/40 shrink-0">
                      {c.card_image_url && <img src={c.card_image_url} alt={c.card_name} className="h-full w-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate leading-tight">{c.card_name}</p>
                      <p className="text-[10px] mt-1 font-black uppercase tracking-wider opacity-50 truncate">
                        {c.card_set} · #{c.card_number}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[8px] h-3.5 px-1 bg-white/5 border-white/10 font-black shrink-0">
                      {Math.round(c.confidence * 100)}%
                    </Badge>
                    {selectedCard?.card_id === c.card_id && <Check className="h-5 w-5 shrink-0 text-white" />}
                  </div>
                ))}
              </div>

              {selectedCard && (
                <Button
                  className="w-full h-12 text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 rounded-2xl active:scale-[0.98] transition-all"
                  onClick={() => handleManualAdd(selectedCard)}
                >
                  Add to Deck
                </Button>
              )}
            </div>
          </div>
        )}

        <ScannerFooter
          scanning={scanStatus === "preparing" || scanStatus === "scanning" || scanStatus === "processing"}
          candidatesCount={candidates.length}
          cameraActive={cameraActive}
          captureAndScan={() => executeScan("manual")}
        />
      </div>

      <SuccessAnimation flyOffCard={flyOffCard} tip={aiTip} />
      <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
