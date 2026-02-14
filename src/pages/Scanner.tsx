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

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const addCardToCollection = useCallback((card: ScanCandidate, autoAdded: boolean) => {
    addCard.mutate({
      card_id: card.card_id, card_name: card.card_name,
      card_image_url: card.card_image_url, card_set: card.card_set,
      card_number: card.card_number, card_type: card.card_type,
      energy_type: card.energy_type, quantity: 1,
      ...(game === "mtg" ? { mana_cost: card.mana_cost, color_identity: card.color_identity, cmc: card.cmc, rarity: card.rarity, oracle_text: card.oracle_text } : {}),
      ...(game === "yugioh" ? { atk: card.atk, def: card.def, level: card.level, attribute: card.attribute, card_race: card.card_race } : {}),
    });
    setScanHistory((prev) => [
      { card_name: card.card_name, card_image_url: card.card_image_url, confidence: card.confidence, auto_added: autoAdded },
      ...prev,
    ]);
    setLastAdded(card.card_name);
  }, [addCard, game]);

  const scanImage = async (imageDataUrl: string) => {
    setScanning(true);
    setCandidates([]);
    setSelectedCard(null);
    try {
      const { data, error } = await supabase.functions.invoke("scan-card", { body: { image: imageDataUrl, game } });
      if (error) throw error;
      if (data.candidates?.length > 0) {
        const top = data.candidates[0];
        // Auto-add high-confidence matches (≥85%)
        if (top.confidence >= 0.85) {
          addCardToCollection(top, true);
          toast({
            title: `✓ ${top.card_name}`,
            description: `Added to collection (${Math.round(top.confidence * 100)}% match)`,
          });
          // Stay ready for next scan — don't show candidates
        } else {
          // Show candidates for manual selection
          setCandidates(data.candidates);
        }
      } else {
        toast({ title: "No card detected", description: "Try again with better lighting.", variant: "destructive" });
      }
    } catch (error: any) {
      toast({ title: "Scan failed", description: error.message, variant: "destructive" });
    } finally {
      setScanning(false);
    }
  };

  const captureAndScan = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    // Don't stop camera — keep it running for continuous scanning
    await scanImage(dataUrl);
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => { await scanImage(ev.target?.result as string); };
    reader.readAsDataURL(file);
    // Reset file input so same file can be re-selected
    e.target.value = "";
  };

  const handleManualAdd = (card: ScanCandidate) => {
    addCardToCollection(card, false);
    setCandidates([]);
    setSelectedCard(null);
  };

  const getSubline = (c: ScanCandidate) => {
    if (game === "pokemon") return `${c.energy_type} · ${c.card_type}`;
    if (game === "mtg") return `${c.mana_cost || ""} · ${c.card_type}`;
    return `${c.attribute || ""} · ${c.card_type}${c.atk !== undefined ? ` · ATK ${c.atk}` : ""}`;
  };

  const readyForScan = !candidates.length && !scanning;

  return (
    <div className="mx-auto max-w-lg space-y-3 pb-2">
      {/* Compact header */}
      <div className="flex items-center justify-between">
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
          {cameraActive && readyForScan && (
            <Button size="sm" variant="outline" className="h-7 text-[11px] px-2" onClick={stopCamera}>
              Close
            </Button>
          )}
        </div>
      </div>

      {/* Last-added flash — more prominent */}
      {lastAdded && (
        <div className="flex items-center gap-2.5 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-2.5 animate-in fade-in slide-in-from-top-2 duration-300">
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

      {/* Camera / Upload area */}
      {readyForScan && (
        <>
          {cameraActive ? (
            <div className="relative overflow-hidden rounded-2xl border border-border shadow-lg">
              <video ref={videoRef} className="w-full" playsInline muted />
              {/* Viewfinder overlay with corner brackets */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="relative h-[70%] w-[60%]">
                  {/* Corner brackets */}
                  <div className="absolute left-0 top-0 h-6 w-6 rounded-tl-xl border-l-2 border-t-2 border-primary" />
                  <div className="absolute right-0 top-0 h-6 w-6 rounded-tr-xl border-r-2 border-t-2 border-primary" />
                  <div className="absolute bottom-0 left-0 h-6 w-6 rounded-bl-xl border-b-2 border-l-2 border-primary" />
                  <div className="absolute bottom-0 right-0 h-6 w-6 rounded-br-xl border-b-2 border-r-2 border-primary" />
                </div>
                {/* Dim outside viewfinder */}
                <div className="absolute inset-0 bg-background/30" style={{ clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 15%, 20% 15%, 20% 85%, 80% 85%, 80% 15%, 0% 15%)" }} />
              </div>
              {/* Bottom controls bar */}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-center pb-5 pt-10 bg-gradient-to-t from-background/60 to-transparent">
                <button
                  onClick={captureAndScan}
                  disabled={scanning}
                  className={cn(
                    "flex h-[72px] w-[72px] items-center justify-center rounded-full border-[3px] border-primary/80 transition-all active:scale-90 disabled:opacity-50",
                    scanning ? "bg-primary/10" : "bg-primary/20 backdrop-blur-md shadow-lg shadow-primary/20"
                  )}
                >
                  {scanning ? (
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  ) : (
                    <div className="h-[54px] w-[54px] rounded-full bg-primary/30 backdrop-blur-sm flex items-center justify-center">
                      <Camera className="h-6 w-6 text-primary" />
                    </div>
                  )}
                </button>
              </div>
              {/* Scanning status pill on camera */}
              {scanning && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-background/80 backdrop-blur-sm px-3 py-1 shadow-sm">
                  <Loader2 className="h-3 w-3 animate-spin text-primary" />
                  <span className="text-[11px] font-medium text-foreground">Identifying…</span>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-5 rounded-2xl border border-dashed border-border/80 bg-muted/30 p-10">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 shadow-inner">
                <Camera className="h-9 w-9 text-primary" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-sm font-semibold">Scan a {gameLabel} card</p>
                <p className="text-xs text-muted-foreground max-w-[220px]">High-confidence matches are added to your collection automatically</p>
              </div>
              <div className="flex w-full flex-col gap-2 sm:flex-row sm:w-auto">
                <Button onClick={startCamera} className="w-full sm:w-auto h-11 text-sm">
                  <Camera className="mr-1.5 h-4 w-4" /> Open Camera
                </Button>
                <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full sm:w-auto h-11 text-sm">
                  <Upload className="mr-1.5 h-4 w-4" /> Upload Image
                </Button>
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />
            </div>
          )}
        </>
      )}

      {/* Scanning indicator (no camera, file upload) */}
      {scanning && !cameraActive && (
        <div className="flex flex-col items-center gap-3 py-14">
          <div className="relative">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <div className="absolute inset-0 animate-ping rounded-full bg-primary/10" />
          </div>
          <p className="text-sm text-muted-foreground">Identifying card…</p>
        </div>
      )}

      {/* Low-confidence candidates — manual selection */}
      {candidates.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Select the correct match
          </p>
          <div className="grid gap-1.5">
            {candidates.map((c) => (
              <Card
                key={c.card_id}
                className={cn(
                  "cursor-pointer transition-all active:scale-[0.98]",
                  selectedCard?.card_id === c.card_id ? "ring-2 ring-primary bg-primary/5" : "hover:border-primary/40"
                )}
                onClick={() => setSelectedCard(c)}
              >
                <CardContent className="flex items-center gap-3 p-2">
                  {c.card_image_url && (
                    <img src={c.card_image_url} alt={c.card_name} className="h-14 w-10 rounded object-cover shadow-sm" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium truncate">{c.card_name}</p>
                    <p className="text-[10px] text-muted-foreground">{c.card_set} · #{c.card_number}</p>
                    <p className="text-[10px] text-muted-foreground">{getSubline(c)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge variant="secondary" className="text-[9px] tabular-nums">
                      {Math.round(c.confidence * 100)}%
                    </Badge>
                    {selectedCard?.card_id === c.card_id && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {selectedCard && (
            <Button className="w-full h-11" onClick={() => handleManualAdd(selectedCard)} disabled={addCard.isPending}>
              {addCard.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Check className="mr-1.5 h-4 w-4" />}
              Add {selectedCard.card_name}
            </Button>
          )}

          <Button variant="ghost" className="w-full text-xs h-9" onClick={() => { setCandidates([]); setSelectedCard(null); }}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Scan again
          </Button>
        </div>
      )}

      {/* Scan history — horizontal scroll strip */}
      {scanHistory.length > 0 && readyForScan && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Recent</p>
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
            {scanHistory.slice(0, 12).map((entry, i) => (
              <div key={i} className="shrink-0 w-12 group">
                {entry.card_image_url ? (
                  <img src={entry.card_image_url} alt={entry.card_name}
                    className="h-[68px] w-12 rounded-lg object-cover border border-border/50 shadow-sm transition-transform group-hover:scale-105" />
                ) : (
                  <div className="flex h-[68px] w-12 items-center justify-center rounded-lg border bg-muted text-[7px] text-muted-foreground">?</div>
                )}
                <p className="mt-0.5 truncate text-[7px] text-muted-foreground text-center">{entry.card_name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default Scanner;
