import { useState, useRef, useCallback, useEffect } from "react";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { useCollection } from "@/hooks/useCollection";
import { useSubcollections } from "@/hooks/useSubcollections";
import { useGameContext } from "@/hooks/useGameContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Capacitor } from "@capacitor/core";
import { cn } from "@/lib/utils";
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

const AUTO_SCAN_COOLDOWN_MS = 4000;

const Scanner = () => {
  const { addCard } = useCollection();
  const { data: subcollections } = useSubcollections();
  const { game, gameLabel } = useGameContext();
  const { toast } = useToast();
  const { videoRef, canvasRef, cameraActive, startCamera } = useScannerCamera();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [scanning, setScanning] = useState(false);
  const [lastAutoAddedMarketPrice, setLastAutoAddedMarketPrice] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<ScanCandidate[]>([]);
  const [selectedCard, setSelectedCard] = useState<ScanCandidate | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanHistoryEntry[]>([]);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [frozenFrame, setFrozenFrame] = useState<string | null>(null);
  const [capturedPhotoDataUrl, setCapturedPhotoDataUrl] = useState<string | null>(null);
  const [autoScan, setAutoScan] = useState(true);
  const [frameStability, setFrameStability] = useState(0);
  const [proximityWarning, setProximityWarning] = useState(false);
  const [glareWarning, setGlareWarning] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [stableFrameCount, setStableFrameCount] = useState(0);
  const [flyOffCard, setFlyOffCard] = useState<string | null>(null);
  const [lastAddedPrice, setLastAddedPrice] = useState<string>("");
  const [manualPrice, setManualPrice] = useState<string>("");
  const [scanToSubcollection, setScanToSubcollection] = useState<string | null>(null);

  const successSound = useRef<HTMLAudioElement | null>(null);
  const hasMovedRef = useRef(false);
  const lastScannedHash = useRef<string | null>(null);
  const scanRingBuffer = useRef<string[]>([]);
  const lastAttemptHash = useRef<string | null>(null);
  const lastAutoScanTime = useRef<number>(0);
  const scanInFlightRef = useRef(false);
  const captureInProgressRef = useRef(false);

  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(() => {
      setLastAdded(null);
      setLastAddedPrice("");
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

  const addCardToCollection = useCallback(async (card: ScanCandidate, isAuto = false, capturedPhotoDataUrl?: string, price?: number) => {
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
      user_price: price,
      subcollection_id: scanToSubcollection,
    }, {
      onSuccess: () => {
        setLastAdded(card.card_name);
        if (price) setLastAddedPrice(price.toString());
        setScanHistory(prev => [...prev, {
          card_name: card.card_name,
          card_image_url: card.card_image_url,
          confidence: card.confidence,
          auto_added: isAuto
        }]);
      }
    });

    setFlyOffCard(card.card_image_url);
    setTimeout(() => setFlyOffCard(null), 800);
    hasMovedRef.current = false;
    triggerHaptic("success");
    if (successSound.current) successSound.current.play().catch(() => { });

    if (isAuto) {
      toast({
        title: `✓ ${card.card_name}`,
        description: "Auto-added to collection",
      });
    }
  }, [addCard, game, uploadUserPhoto, toast]);

  const addToRingBuffer = (hash: string) => {
    const buffer = scanRingBuffer.current;
    if (!buffer.some(h => compareHashes(h, hash) > 0.98)) {
      buffer.unshift(hash);
      if (buffer.length > 5) buffer.pop();
    }
  };

  const processScanResults = useCallback((data: { candidates?: ScanCandidate[] }) => {
    if (data.candidates?.length > 0) {
      const top = data.candidates[0];
      if (top.confidence >= 0.85) {
        const marketPrice = top.prices?.usd || top.prices?.tcgplayer || top.prices?.eur || null;
        setLastAutoAddedMarketPrice(marketPrice);
        if (marketPrice) setLastAddedPrice(marketPrice);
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
  }, [addCardToCollection, capturedPhotoDataUrl, toast]);

  const scanImage = async (originalImageDataUrl: string, isRetry = false) => {
    if (!isRetry && scanInFlightRef.current) return;
    if (!isRetry) {
      scanInFlightRef.current = true;
      setScanning(true);
      setCandidates([]);
      setSelectedCard(null);
    }

    try {
      let imageDataUrl = await resizeImage(originalImageDataUrl, 800);
      if (!isRetry) {
        imageDataUrl = await enhanceImage(imageDataUrl);
      } else {
        imageDataUrl = await applyHighContrastFilter(imageDataUrl);
      }

      const currentHash = await calculatePhash(imageDataUrl);
      if (lastAttemptHash.current) {
        const frameSimilarity = compareHashes(lastAttemptHash.current, currentHash);
        setFrameStability(frameSimilarity);
        if (frameSimilarity < 0.35) {
          console.log("Scan rejected: Excessive motion (Similarity:", frameSimilarity, ")");
          if (!autoScan) toast({ title: "Moving too fast", description: "Hold still for a moment.", variant: "destructive" });
          setFrozenFrame(null);
          if (!isRetry) setScanning(false);
          lastAttemptHash.current = currentHash;
          return;
        }
      }
      lastAttemptHash.current = currentHash;

      const brightness = await getBrightness(imageDataUrl);
      if (brightness < 8) {
        if (!autoScan) toast({ title: "Too dark", description: "Try scanning in better lighting.", variant: "destructive" });
        setFrozenFrame(null);
        if (!isRetry) setScanning(false);
        return;
      }

      const { blurry, score } = await isBlurry(imageDataUrl);
      if (blurry) {
        console.log("Image blurry (Score:", score, "), proceeding anyway for best-effort scan");
      }

      const { detected, score: edgeScore } = await detectCardShape(imageDataUrl);
      if (!detected) {
        console.log("Card shape not detected (Score:", edgeScore, "), but proceeding anyway...");
      }

      if (scanRingBuffer.current.some(h => compareHashes(h, currentHash) > 0.98)) {
        console.log("Duplicate scan detected in ring buffer");
        toast({ title: "Already scanned", description: "This card is already indexed.", duration: 2000 });
        setFrozenFrame(null);
        if (!isRetry) setScanning(false);
        return;
      }

      const cached = getCachedScan(game, currentHash);
      if (cached) {
        console.log("Cache hit for hash:", currentHash);
        lastScannedHash.current = currentHash;
        addToRingBuffer(currentHash);
        processScanResults(cached);
        return;
      }

      const { data, error } = await supabase.functions.invoke("scan-card", { body: { image: imageDataUrl, game } });
      if (error) throw error;

      if (!isRetry && data.candidates?.length > 0 && data.candidates[0].confidence < 0.7 && data.candidates[0].confidence > 0.3) {
        console.log("Low confidence hit (", data.candidates[0].confidence, "), attempting high-contrast retry...");
        setIsRetrying(true);
        await scanImage(originalImageDataUrl, true);
        return;
      }
      setIsRetrying(false);

      lastScannedHash.current = currentHash;
      if (data.candidates?.length > 0 && data.candidates[0].confidence >= 0.85) {
        setCachedScan(game, currentHash, data);
        addToRingBuffer(currentHash);
      }

      processScanResults(data);
    } catch (error) {
      const err = error as Error;
      const message = err.message || "Scan request failed";
      if (message.toLowerCase().includes("rate") || message.includes("429")) {
        toast({ title: "Scanner is busy", description: "Please hold the card still and retry in a moment." });
      } else {
        toast({ title: "Scan failed", description: message, variant: "destructive" });
      }
      triggerHaptic("error");
      setFrozenFrame(null);
    } finally {
      if (!isRetry) {
        scanInFlightRef.current = false;
        setScanning(false);
      }
    }
  };

  const captureAndScan = useCallback(async (isAuto = false) => {
    if (!videoRef.current || !canvasRef.current || scanning || scanInFlightRef.current || captureInProgressRef.current) return;
    captureInProgressRef.current = true;

    try {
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
        setCapturedPhotoDataUrl(dataUrl);
      }

      let finalImageDataUrl = dataUrl;
      if (isAuto && videoRef.current && canvasRef.current) {
        const frames = [dataUrl];
        for (let i = 0; i < 2; i++) {
          await new Promise(r => setTimeout(r, 50));
          canvasRef.current.getContext("2d")!.drawImage(videoRef.current, 0, 0);
          frames.push(canvasRef.current.toDataURL("image/jpeg", 0.85));
        }
        finalImageDataUrl = await getBestFrame(frames);
      }

      const bbox = await findCardBoundingBox(finalImageDataUrl);
      if (bbox && bbox.w > 0.2) {
        console.log("Applying targeted crop to card boundaries:", bbox);
        finalImageDataUrl = await cropToBoundingBox(finalImageDataUrl, bbox);
      }

      await scanImage(finalImageDataUrl);
    } finally {
      captureInProgressRef.current = false;
    }
  }, [scanning, videoRef, canvasRef, scanImage]);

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

            const bbox = await findCardBoundingBox(analysisUrl);
            const isTooFar = !!bbox && bbox.w < 0.4;
            setProximityWarning(isTooFar);

            const glareScore = await detectGlare(analysisUrl);
            const isGlarey = glareScore > 0.07;
            setGlareWarning(isGlarey);

            if (stability < 0.40) hasMovedRef.current = true;

            if (cooldownRemaining > 0) {
              if (hasMovedRef.current && stability > 0.85 && !isTooFar && !isGlarey) {
                setCooldownRemaining(0);
                lastAutoScanTime.current = 0;
              }
            }

            if (stability > 0.85 && !isTooFar && (cooldownRemaining === 0 && hasMovedRef.current)) {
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
          }
          lastAttemptHash.current = currentHash;
        }
        analysisInProgress = false;
      }

      setTimeout(() => requestAnimationFrame(analysisLoop), 100);
    };

    const requestId = requestAnimationFrame(analysisLoop);
    return () => cancelAnimationFrame(requestId);
  }, [autoScan, cameraActive, scanning, candidates.length, captureAndScan, isRetrying, cooldownRemaining, videoRef, canvasRef]);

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
    e.target.value = "";
  };

  const handleManualAdd = (card: ScanCandidate) => {
    const price = manualPrice ? parseFloat(manualPrice) : undefined;
    addCardToCollection(card, false, capturedPhotoDataUrl || undefined, isNaN(price as any) ? undefined : price);
    setCandidates([]);
    setSelectedCard(null);
    setFrozenFrame(null);
    setCapturedPhotoDataUrl(null);
    setManualPrice("");
  };

  const resetScan = () => {
    setCandidates([]);
    setSelectedCard(null);
    setFrozenFrame(null);
    setCapturedPhotoDataUrl(null);
  };

  return (
    <div className="mx-auto max-w-lg space-y-3 pb-2 flex-1 flex flex-col relative w-full h-full min-h-0">
      <ScannerStyles />

      <ScannerHeader
        gameLabel={gameLabel}
        scanHistoryCount={scanHistory.length}
        autoScan={autoScan}
        setAutoScan={setAutoScan}
      />

      {/* Subcollection Picker */}
      {subcollections && subcollections.length > 0 && (
        <div className="flex items-center gap-2 px-1 shrink-0">
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Scan to:</span>
          <select
            value={scanToSubcollection || ""}
            onChange={(e) => setScanToSubcollection(e.target.value || null)}
            className="h-7 rounded-lg bg-muted/50 border border-border px-2 text-[11px] font-bold focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="">Default (Unsorted)</option>
            {subcollections.map((sub) => (
              <option key={sub.id} value={sub.id}>{sub.name}</option>
            ))}
          </select>
        </div>
      )}

      {lastAdded && (
        <LastAddedFlash
          lastAdded={lastAdded}
          lastAddedPrice={lastAddedPrice}
          setLastAddedPrice={setLastAddedPrice}
          marketPrice={lastAutoAddedMarketPrice}
        />
      )}

      <div
        className="flex-1 relative overflow-hidden rounded-2xl border border-border shadow-md bg-black w-full"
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
          cooldownRemaining={cooldownRemaining}
          AUTO_SCAN_COOLDOWN_MS={AUTO_SCAN_COOLDOWN_MS}
          scanning={scanning}
          stableFrameCount={stableFrameCount}
          hasMoved={hasMovedRef.current}
          proximityWarning={proximityWarning}
          glareWarning={glareWarning}
        />

        {scanning && <div className="scan-animation" />}

        <ScannerCandidates
          candidates={candidates}
          selectedCard={selectedCard}
          setSelectedCard={setSelectedCard}
          resetScan={resetScan}
          manualPrice={manualPrice}
          setManualPrice={setManualPrice}
          handleManualAdd={handleManualAdd}
          isAddingCard={addCard.isPending}
        />

        <ScannerFooter
          scanning={scanning}
          isRetrying={isRetrying}
          candidatesCount={candidates.length}
          cameraActive={cameraActive}
          captureAndScan={() => captureAndScan()}
          onUploadClick={() => fileInputRef.current?.click()}
        />
      </div>

      <SuccessAnimation flyOffCard={flyOffCard} />

      <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default Scanner;
