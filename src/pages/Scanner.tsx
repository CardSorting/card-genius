import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { useCollection } from "@/hooks/useCollection";
import { useSubcollections } from "@/hooks/useSubcollections";
import { useGameContext } from "@/hooks/useGameContext";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Capacitor } from "@capacitor/core";
import { cn } from "@/lib/utils";
import {
  compareHashes,
  getCachedScan,
  setCachedScan,
  resizeImage,
  enhanceImage,
  extractCardText,
} from "@/utils/imageProcessing";

/**
 * Perform a fuzzy local search against a small cache of high-value popular cards.
 * If found, we can skip ALL remote calls for a massive win.
 */
const fuzzySearchLocal = (ocrText: string, currentGame: string): ScanCandidate | null => {
  const normalized = ocrText.toLowerCase();
  
  // 1. Check "Hot Cache" (Synced from Global History)
  try {
    const hotCacheRaw = localStorage.getItem("scanner_hot_cache");
    if (hotCacheRaw) {
      const { data } = JSON.parse(hotCacheRaw);
      const match = (data as any[]).find(s => 
        s.game === currentGame && 
        s.card_name && 
        normalized.includes(s.card_name.toLowerCase())
      );
      
      if (match) {
        console.log(`[Scanner] Hot Cache hit for "${match.card_name}"!`);
        return {
          card_id: match.id,
          card_name: match.card_name,
          card_image_url: match.card_image_url || "",
          card_set: match.card_set || "",
          card_number: match.card_number || "",
          card_type: match.game === 'sports' ? 'Sports' : 'TCG',
          confidence: 0.98,
          prices: match.estimated_usd ? { usd: match.estimated_usd.toString() } : undefined,
          price_source: "Hot Cache"
        };
      }
    }
  } catch (e) {
    console.warn("[Scanner] Hot Cache read failed:", e);
  }

  // 2. Fallback to hardcoded "Popular" cards (Phase 2 legacy)
  const popular = [
    { name: "Black Lotus", game: "mtg", set: "Alpha", price: 500000 },
    { name: "Charizard", game: "pokemon", set: "Base Set", price: 400 },
    { name: "Blue-Eyes White Dragon", game: "yugioh", set: "LOB-001", price: 100 },
    { name: "Monkey.D.Luffy", game: "onepiece", set: "OP01-001", price: 50 },
  ];

  const match = popular.find(p => p.game === currentGame && normalized.includes(p.name.toLowerCase()));
  if (match) {
    return {
      card_id: `local-${match.name.replace(/\s+/g, '-')}`,
      card_name: match.name,
      card_image_url: "",
      card_set: match.set,
      card_number: "",
      card_type: "Popular Card",
      confidence: 0.99,
      prices: { usd: match.price.toString() },
      price_source: "Local Cache"
    };
  }
  return null;
};
import { useScannerCamera } from "@/hooks/useScannerCamera";
import { ScanCandidate, ScanHistoryEntry } from "@/components/scanner/types";
import { ScannerHeader } from "@/components/scanner/ScannerHeader";
import { LastAddedFlash } from "@/components/scanner/LastAddedFlash";
import { ScannerViewfinder } from "@/components/scanner/ScannerViewfinder";
import { ScannerCandidates } from "@/components/scanner/ScannerCandidates";
import { ScannerFooter } from "@/components/scanner/ScannerFooter";
import { SuccessAnimation } from "@/components/scanner/SuccessAnimation";
import { ScannerStyles } from "@/components/scanner/ScannerStyles";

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
  const navigate = useNavigate();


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
  const [tiltWarning, setTiltWarning] = useState(false);
  const [flyOffCard, setFlyOffCard] = useState<string | null>(null);
  const [lastAddedPrice, setLastAddedPrice] = useState<string>("");
  const [manualPrice, setManualPrice] = useState<string>("");
  const [scanToSubcollection, setScanToSubcollection] = useState<string | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [brightnessWarning, setBrightnessWarning] = useState(false);
  const [isManualFallback, setIsManualFallback] = useState(false);
  const [ocrHint, setOcrHint] = useState("");




  const successSound = useRef<HTMLAudioElement | null>(null);
  const processingSound = useRef<HTMLAudioElement | null>(null);
  const hasMovedRef = useRef(false);
  const lastScannedHash = useRef<string | null>(null);
  const scanRingBuffer = useRef<string[]>([]);
  const lastAttemptHash = useRef<string | null>(null);

  const [aiTip, setAiTip] = useState<string | null>(null);
  const [cornerHints, setCornerHints] = useState<{x:number, y:number}[] | null>(null);
  const [isFoilDetected, setIsFoilDetected] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const lastHintTime = useRef<number>(0);
  const isScanningRef = useRef<boolean>(false);
  
  const ocrVotes = useRef<Record<string, number>>({});
  const lastVotedCard = useRef<string | null>(null);
  const consecutiveVotes = useRef<number>(0);

  useEffect(() => {
    const handleTriggerManual = () => {
      console.log("[Scanner] Manual search triggered via UI");
      handleManualSearch();
    };
    window.addEventListener('triggerManualSearch', handleTriggerManual);
    return () => window.removeEventListener('triggerManualSearch', handleTriggerManual);
  }, [game]);

  useEffect(() => {
    // Phase 7: Initialize Worker
    workerRef.current = new Worker(new URL('../workers/scanner.worker.ts', import.meta.url), { type: 'module' });
    
    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  // Worker task helper
  const runWorkerCV = (type: string, data: string | ImageBitmap): Promise<any> => {
    return new Promise((resolve, reject) => {
      if (!workerRef.current) return reject(new Error("Worker not initialized"));
      
      const onMsg = (e: MessageEvent) => {
        if (e.data.type === 'error') {
          workerRef.current?.removeEventListener('message', onMsg);
          reject(new Error(e.data.error));
        } else if (e.data.type.endsWith('Result')) {
          workerRef.current?.removeEventListener('message', onMsg);
          resolve(e.data.result);
        }
      };
      
      workerRef.current.addEventListener('message', onMsg);
      workerRef.current.postMessage({ type, imageData: data });
    });
  };

  // Real-time corner hinting loop
  useEffect(() => {
    if (scanStatus !== 'idle' || !cameraActive) {
      setCornerHints(null);
      return;
    }

    let rafId: number;
    const processFrame = async () => {
      const now = Date.now();
      if (now - lastHintTime.current > 150 && videoRef.current && canvasRef.current && !isScanningRef.current) {
        lastHintTime.current = now;
        try {
          const bitmap = await createImageBitmap(videoRef.current);
          
          // 1. CV Task: Find Corners
          const corners = await runWorkerCV('findCorners', bitmap);
          setCornerHints(corners);

          // 2. CV Task: Analyze Stats (Brightness, Blur, Glare)
          const stats = await runWorkerCV('analyzeImage', bitmap);
          setBrightnessWarning(stats.brightness < 45);
          setGlareWarning(stats.glare > 5);
          setFrameStability(stats.blur > 10 ? 1 : 0);
          
          if (corners) {
            // Check proximity based on corner spread
            const dx = Math.abs(corners[1].x - corners[0].x);
            setProximityWarning(dx < 0.35);
          }

          // 3. CV Task: Glint Detection (Foil Detect)
          const glint = await runWorkerCV('detectGlint', bitmap);
          if (glint > 2) setIsFoilDetected(true);

          // 4. Phase 9: Temporal OCR Voting
          if (scanStatus === 'idle' && corners) {
            const ocrResult = await extractCardText(originalDataUrl(videoRef.current), game);
            if (ocrResult && ocrResult.name) {
              const name = ocrResult.name;
              if (name === lastVotedCard.current) {
                consecutiveVotes.current++;
              } else {
                lastVotedCard.current = name;
                consecutiveVotes.current = 1;
              }

              if (consecutiveVotes.current >= 3) {
                console.log(`[Scanner] Temporal Stability reached for: ${name}. Triggering auto-scan.`);
                executeScan('auto', originalDataUrl(videoRef.current));
                consecutiveVotes.current = 0;
              }
            }
          }
        } catch (e) {
          // Non-fatal
        }
      }
      rafId = requestAnimationFrame(processFrame);
    };

    const originalDataUrl = (video: HTMLVideoElement) => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d')?.drawImage(video, 0, 0);
      return canvas.toDataURL('image/jpeg', 0.8);
    };

    rafId = requestAnimationFrame(processFrame);
    return () => cancelAnimationFrame(rafId);
  }, [scanStatus, cameraActive]);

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

    // Low hum for processing
    processingSound.current = new Audio("https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3");
    processingSound.current.volume = 0.15;
    processingSound.current.loop = true;

    // Phase 6: Stale-While-Revalidate Hot Cache
    const syncHotCache = async (force = false) => {
      try {
        const cached = localStorage.getItem("scanner_hot_cache");
        if (!force && cached) {
          const { timestamp } = JSON.parse(cached);
          const ageHours = (Date.now() - timestamp) / (1000 * 60 * 60);
          if (ageHours < 2) {
            console.log(`[Scanner] Hot Cache is fresh (age: ${ageHours.toFixed(1)}h). Skipping sync.`);
            return;
          }
        }

        console.log("[Scanner] Syncing Hot Cache...");
        const { data, error } = await supabase
          .from("global_scans")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100);

        if (error) throw error;
        if (data) {
          localStorage.setItem("scanner_hot_cache", JSON.stringify({
            data,
            timestamp: Date.now()
          }));
          console.log(`[Scanner] Dynamic Hot Cache synced: ${data.length} records.`);
        }
      } catch (err) {
        console.warn("[Scanner] Hot Cache sync failed (non-fatal):", err);
      }
    };
    syncHotCache();
  }, []);

  const triggerHaptic = async (type: "success" | "error" | "click" | "processing" = "success") => {
    try {
      if (type === "success") {
        await Haptics.notification({ type: NotificationType.Success });
      } else if (type === "click") {
        await Haptics.impact({ style: ImpactStyle.Medium });
      } else if (type === "error") {
        await Haptics.notification({ type: NotificationType.Error });
      } else if (type === "processing") {
        await Haptics.impact({ style: ImpactStyle.Light });
        setTimeout(() => Haptics.impact({ style: ImpactStyle.Light }), 150);
      }
    } catch (e) {
      if (navigator.vibrate) {
        if (type === "success") navigator.vibrate(200);
        else if (type === "click") navigator.vibrate(50);
        else if (type === "processing") navigator.vibrate([50, 100, 50]);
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

    const finalGame = (detectedGame as any) || game;
    const destinationName = subcollections?.find(s => s.id === scanToSubcollection)?.name || "Vault";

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
  }, [addCard, game, uploadUserPhoto, toast, scanToSubcollection, subcollections]);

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
      } else if (!originalDataUrl) {
        throw new Error("No image data provided for upload");
      }

      setScanStatus('scanning');
      triggerHaptic("processing");
      if (processingSound.current) processingSound.current.play().catch(() => { });

      // 2. Pre-processing & Validation
      // Stats already updated via raf loop
      if (brightnessWarning) {
        toast({ title: "Low light detected", description: "Try to find a brighter spot or use a flash.", variant: "destructive" });
        triggerHaptic("error");
      }

      isScanningRef.current = true;
      // Phase 7: Perspective Rectification (WebWorker Offloaded)
      const bitmap = await createImageBitmap(videoRef.current!);
      const rectifiedBitmap = await runWorkerCV('rectifyHomography', bitmap);
      
      let processedUrl;
      if (rectifiedBitmap) {
        const offCanvas = new OffscreenCanvas(500, 700);
        const offCtx = offCanvas.getContext('2d')!;
        offCtx.drawImage(rectifiedBitmap, 0, 0);
        const blob = await offCanvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
        processedUrl = URL.createObjectURL(blob);
      } else {
        processedUrl = originalDataUrl;
      }

      processedUrl = await resizeImage(processedUrl, 800);
      processedUrl = await enhanceImage(processedUrl);

      const currentHash = await runWorkerCV('calculatePhash', await createImageBitmap(videoRef.current!));

      // Duplicate check
      if (scanRingBuffer.current.some(h => compareHashes(h, currentHash) > 0.96)) {
        toast({ title: "Already scanned", description: "This card is already indexed.", duration: 2000 });
        setScanStatus('idle');
        setFrozenFrame(null);
        if (processingSound.current) {
          processingSound.current.pause();
          processingSound.current.currentTime = 0;
        }
        return;
      }

      // 3. Cache Check
      const cached = getCachedScan(game, currentHash);
      if (cached) {
        lastScannedHash.current = currentHash;
        addToRingBuffer(currentHash);
        handleScanResults(cached, originalDataUrl, game, currentHash);
        if (processingSound.current) {
          processingSound.current.pause();
          processingSound.current.currentTime = 0;
        }
        return;
      }

      // 3.5. Local OCR Identification (Bypass LLM Cost)
      let ocrResult = null;
      let localMatch = null;

      try {
        ocrResult = await extractCardText(processedUrl, game);
        console.log(`[Scanner] Local OCR Result:`, ocrResult);

        if (ocrResult?.name) {
          // Phase 2: Local Fuzzy Match (Popular Cards Cache)
          localMatch = fuzzySearchLocal(ocrResult.name, game);
          if (localMatch) {
            console.log(`[Scanner] High-confidence local match found! Skipping remote calls.`);
            handleScanResults({ candidates: [localMatch] }, processedUrl, game, currentHash);
            return;
          }

          // Phase 2: Sports Card Search-First Strategy
          if (game === 'sports') {
            console.log(`[Scanner] Sports card detected, attempting index search before LLM...`);
            // We use the ocr result as a query param
            const { data: indexResponse } = await supabase.functions.invoke(`sports-card-api?action=search&q=${encodeURIComponent(ocrResult.name)}&limit=5`, {
              method: "GET"
            });

            if (indexResponse?.data?.length > 0) {
              console.log(`[Scanner] Found ${indexResponse.data.length} matches in local index.`);
              const isMultiple = indexResponse.data.length > 1;
              const candidates = indexResponse.data.map((card: any) => ({
                card_name: card.player,
                confidence: isMultiple ? 0.84 : 0.98, // Force selection if multiple hits
                card_set: card.set_name,
                card_number: card.card_number,
                prices: { usd: card.avg_price_usd?.toString() },
                card_image_url: card.image_url,
                card_id: card.card_key || `idx-${card.player}-${card.year}`,
                card_type: card.sport,
                game: 'sports'
              }));

              // Phase 4: OCR Logic Synthesis for Sports
              if (ocrResult?.name && candidates.length > 1) {
                const normOcr = ocrResult.name.toLowerCase();
                const matchedIdx = candidates.findIndex((c: any) => 
                  c.card_name.toLowerCase().includes(normOcr) || normOcr.includes(c.card_name.toLowerCase())
                );
                if (matchedIdx !== -1) {
                  const pick = candidates.splice(matchedIdx, 1)[0];
                  pick.confidence = 0.99;
                  candidates.unshift(pick);
                }
              }

              handleScanResults({ candidates }, processedUrl, 'sports', currentHash);
              return;
            }
          }
        }
      } catch (ocrErr) {
        console.warn("[Scanner] Local OCR/Search failed, falling back to full LLM scan:", ocrErr);
      }

      // 4. Remote Scan (Optimized with OCR hint and pHash)
      let scanResponse = await supabase.functions.invoke("scan-card", { 
        body: { 
          image: processedUrl, 
          game,
          ocrResult: ocrResult?.name ? ocrResult : null,
          phash: currentHash
        } 
      });

      if (scanResponse.error) {
        console.error("Supabase function invoke error:", scanResponse.error);
        throw scanResponse.error;
      }

      let scanData = scanResponse.data;
      const detectedGame = scanData.detectedGame;

      // Phase 4: OCR Logic Synthesis for TCG
      if (ocrResult?.name && scanData.candidates?.length > 0) {
        const normOcr = ocrResult.name.toLowerCase();
        const matchedIdx = scanData.candidates.findIndex((c: any) => 
          c.card_name.toLowerCase().includes(normOcr) || normOcr.includes(c.card_name.toLowerCase())
        );
        if (matchedIdx !== -1) {
          const matched = scanData.candidates.splice(matchedIdx, 1)[0];
          matched.confidence = 0.99;
          scanData.candidates.unshift(matched);
          console.log(`[Scanner] OCR Synthesis match: ${matched.card_name}`);
        }
      }

      // 6. Final Processing
      if (scanData.is_manual_fallback) {
        console.log(`[Scanner] Manual Fallback triggered. Creating placeholder...`);
        
        // 1. Upload the photo first
        const userPhotoUrl = await uploadUserPhoto(originalDataUrl || "");
        
        // 2. Create placeholder in collection
        addCard.mutate({
          game: game,
          card_id: `temp-${crypto.randomUUID()}`,
          card_name: "Unidentified Scan",
          user_photo_url: userPhotoUrl,
          needs_identification: true,
          quantity: 1,
        }, {
          onSuccess: (data: any) => {
            // 3. Redirect to identify page
            const cardId = data.id;
            console.log(`[Scanner] Placeholder created with ID: ${cardId}. Redirecting...`);
            navigate(`/manual-identify/${cardId}`, { state: { ocrHint: scanData.ocr_hint || ocrResult?.name || "" } });
          }
        });

        if (processingSound.current) {
          processingSound.current.pause();
          processingSound.current.currentTime = 0;
        }
        return;
      }

      if (scanData.candidates?.length > 0 && scanData.candidates[0].confidence >= 0.85) {
        if (scanData.tip) setAiTip(scanData.tip);
      }
      
      handleScanResults(scanData, originalDataUrl, detectedGame, currentHash);
      if (processingSound.current) {
        processingSound.current.pause();
        processingSound.current.currentTime = 0;
      }

    } catch (error: any) {
      console.error("Scan error details:", error);
      if (processingSound.current) {
        processingSound.current.pause();
        processingSound.current.currentTime = 0;
      }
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
          // If we can't parse the error body, stick with the generic message
        }
      }

      // Map common error codes to user-friendly messages
      if (errorMessage.includes("429") || errorMessage.toLowerCase().includes("rate limit")) {
        errorMessage = "Slow down! You're scanning too fast. Please wait a minute.";
      } else if (errorMessage.includes("402") || errorMessage.toLowerCase().includes("credits")) {
        errorMessage = "Daily scan limit reached. Please try again tomorrow.";
      } else if (errorMessage.includes("413") || errorMessage.toLowerCase().includes("too large")) {
        errorMessage = "Image file is too large. Try taking a closer photo.";
      } else if (errorMessage.includes("401") || errorMessage.toLowerCase().includes("unauthorized")) {
        errorMessage = "Session expired. Please log in again.";
      }

      toast({ title: errorTitle, description: errorMessage, variant: "destructive" });
    }
  }, [scanStatus, game, toast, addCardToCollection]);

  // Frame Analysis Loop for Visual Hints (Non-blocking)
  // Accelerometer for perspective guidance
  useEffect(() => {
    if (!cameraActive || !window.DeviceOrientationEvent) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      // Check if phone is relatively flat (beta and gamma near 0)
      const isTilted = Math.abs(e.beta || 0) > 15 || Math.abs(e.gamma || 0) > 15;
      setTiltWarning(isTilted);
    };

    window.addEventListener("deviceorientation", handleOrientation);
    return () => window.removeEventListener("deviceorientation", handleOrientation);
  }, [cameraActive]);

  // Frame Analysis Loop for Visual Hints (Non-blocking)
  useEffect(() => {
    // Legacy checkFrameStability removed (handled by processFrame raf loop)
  }, []);

  const handleScanResults = useCallback((data: { candidates?: ScanCandidate[] }, capturedUrl: string, detectedGame?: string, phash?: string | null) => {
    if (data.candidates?.length > 0) {
      const top = data.candidates[0];
      if (top.confidence >= 0.85) {
        const marketPrice = top.prices?.usd || top.prices?.tcgplayer || top.prices?.eur || null;
        setLastAutoAddedMarketPrice(marketPrice);
        if (marketPrice) setLastAddedPrice(marketPrice);
        addCardToCollection(top, capturedUrl, marketPrice ? parseFloat(marketPrice) : undefined, detectedGame);
        
        // Cache for future instant local matches (Local Metadata Cache)
        if (phash) {
          setCachedScan(detectedGame || game, phash, data);
          addToRingBuffer(phash);
        }

        // Phase 8: Session-Aware Batch Hydration (Predictive Resilience)
        // If we found a set, pre-fetch other cards from it to the hot cache
        const firstCandidate = data.candidates?.[0];
        if (firstCandidate && firstCandidate.card_set && detectedGame && detectedGame !== 'sports') {
          console.log(`[Scanner] Batch Hydrating set: ${firstCandidate.card_set}`);
          supabase
            .from("global_scans")
            .select("*")
            .eq("game", detectedGame as any)
            .eq("card_set", firstCandidate.card_set)
            .limit(50)
            .then(({ data: setCards }) => {
              if (setCards && setCards.length > 0) {
                const hotCache = JSON.parse(localStorage.getItem("scanner_hot_cache") || '{"data":[]}');
                const newCache = {
                  data: [...setCards, ...hotCache.data].slice(0, 200),
                  timestamp: Date.now()
                };
                localStorage.setItem("scanner_hot_cache", JSON.stringify(newCache));
              }
            });
        }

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
        isScanningRef.current = false;
        triggerHaptic("success");
      }
    } else {
      isScanningRef.current = false;
      toast({ title: "Scan failed", description: "No card detected. Try again with better lighting or zoom in.", variant: "destructive" });
      triggerHaptic("error");
      setScanStatus('error');
      setFrozenFrame(null);
      setCapturedPhotoDataUrl(null);
    }
  }, [addCardToCollection, game, toast]);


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

  const handleManualSearch = async () => {
    // 1. Capture current frame
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);

    setScanStatus('processing');
    triggerHaptic("processing");

    // 2. Upload photo
    const userPhotoUrl = await uploadUserPhoto(dataUrl);

    // 3. Create placeholder
    addCard.mutate({
      game: game,
      card_id: `manual-${crypto.randomUUID()}`,
      card_name: "Manual Entry Request",
      user_photo_url: userPhotoUrl,
      needs_identification: true,
      quantity: 1,
    }, {
      onSuccess: (data: any) => {
        navigate(`/manual-identify/${data.id}`);
      },
      onError: () => {
        setScanStatus('idle');
      }
    });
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
      />

      {/* Subcollection Picker */}
      <div className="px-1 shrink-0 animate-in fade-in slide-in-from-top-1 duration-300">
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
          tiltWarning={tiltWarning}
          brightnessWarning={brightnessWarning}
          cornerHints={cornerHints}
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
          isManualFallback={isManualFallback}
          ocrHint={ocrHint}
          handleManualSearch={handleManualSearch}
        />

        <ScannerFooter
          scanning={scanStatus === 'preparing' || scanStatus === 'scanning' || scanStatus === 'processing'}
          candidatesCount={candidates.length}
          cameraActive={cameraActive}
          captureAndScan={() => executeScan('manual')}
        />
      </div>

      <SuccessAnimation flyOffCard={flyOffCard} tip={aiTip} />

      <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default Scanner;
