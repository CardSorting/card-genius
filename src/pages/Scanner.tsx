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
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 960 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
      }
    } catch {
      toast({ title: "Camera access denied", variant: "destructive" });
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
    <div className="mx-auto max-w-lg space-y-4">
      {/* Header with scan count */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Scan Card</h1>
          <p className="text-xs text-muted-foreground">
            {scanHistory.length > 0
              ? `${scanHistory.length} card${scanHistory.length !== 1 ? "s" : ""} scanned this session`
              : `Point at a ${gameLabel} card`}
          </p>
        </div>
        {cameraActive && readyForScan && (
          <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={stopCamera}>
            Close
          </Button>
        )}
      </div>

      {/* Last-added flash */}
      {lastAdded && (
        <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 animate-in fade-in slide-in-from-top-2 duration-300">
          <Sparkles className="h-4 w-4 text-primary shrink-0" />
          <span className="text-sm font-medium truncate">{lastAdded}</span>
          <Badge variant="secondary" className="ml-auto text-[10px] shrink-0">+1</Badge>
        </div>
      )}

      {/* Camera / Upload area */}
      {readyForScan && (
        <div className="space-y-3">
          {cameraActive ? (
            <div className="relative overflow-hidden rounded-xl border-2 border-primary/20">
              <video ref={videoRef} className="w-full" playsInline muted />
              {/* Viewfinder overlay */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-[75%] w-[65%] rounded-2xl border-2 border-primary/40 shadow-[0_0_0_9999px_rgba(0,0,0,0.3)]" />
              </div>
              {/* Capture button - large, centered, mobile-friendly */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                <button
                  onClick={captureAndScan}
                  disabled={scanning}
                  className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-primary bg-primary/20 backdrop-blur-sm transition-all active:scale-90 disabled:opacity-50"
                >
                  {scanning ? (
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  ) : (
                    <Camera className="h-6 w-6 text-primary" />
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-dashed border-border p-8 sm:p-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                <Camera className="h-8 w-8 text-primary" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium">Scan a {gameLabel} card</p>
                <p className="mt-1 text-xs text-muted-foreground">High-confidence matches are added automatically</p>
              </div>
              <div className="flex w-full flex-col gap-2 sm:flex-row sm:w-auto">
                <Button onClick={startCamera} className="w-full sm:w-auto">
                  <Camera className="mr-1.5 h-4 w-4" /> Open Camera
                </Button>
                <Button variant="secondary" onClick={() => fileInputRef.current?.click()} className="w-full sm:w-auto">
                  <Upload className="mr-1.5 h-4 w-4" /> Upload Image
                </Button>
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />
            </div>
          )}
        </div>
      )}

      {/* Scanning indicator (when camera stays open) */}
      {scanning && cameraActive && (
        <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">Identifying card…</span>
        </div>
      )}

      {/* Scanning indicator (no camera) */}
      {scanning && !cameraActive && (
        <div className="flex flex-col items-center gap-3 py-12">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Identifying card…</p>
        </div>
      )}

      {/* Low-confidence candidates — manual selection */}
      {candidates.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">
            Multiple matches found — tap the correct card
          </p>
          <div className="grid gap-2">
            {candidates.map((c) => (
              <Card
                key={c.card_id}
                className={cn(
                  "cursor-pointer transition-all active:scale-[0.98]",
                  selectedCard?.card_id === c.card_id ? "ring-2 ring-primary" : "hover:border-primary/50"
                )}
                onClick={() => setSelectedCard(c)}
              >
                <CardContent className="flex items-center gap-3 p-2.5">
                  {c.card_image_url && (
                    <img src={c.card_image_url} alt={c.card_name} className="h-16 w-11 rounded object-cover" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{c.card_name}</p>
                    <p className="text-[11px] text-muted-foreground">{c.card_set} · #{c.card_number}</p>
                    <p className="text-[11px] text-muted-foreground">{getSubline(c)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge variant="secondary" className="text-[9px]">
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
            <Button className="w-full" onClick={() => handleManualAdd(selectedCard)} disabled={addCard.isPending}>
              {addCard.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Check className="mr-1.5 h-4 w-4" />}
              Add {selectedCard.card_name}
            </Button>
          )}

          <Button variant="ghost" className="w-full text-xs" onClick={() => { setCandidates([]); setSelectedCard(null); }}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Try again
          </Button>
        </div>
      )}

      {/* Scan history */}
      {scanHistory.length > 0 && readyForScan && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Recently scanned</p>
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {scanHistory.slice(0, 10).map((entry, i) => (
              <div key={i} className="shrink-0 w-14">
                {entry.card_image_url ? (
                  <img src={entry.card_image_url} alt={entry.card_name} className="h-20 w-14 rounded-md object-cover border" />
                ) : (
                  <div className="flex h-20 w-14 items-center justify-center rounded-md border bg-muted text-[8px] text-muted-foreground">
                    No img
                  </div>
                )}
                <p className="mt-0.5 truncate text-[8px] text-muted-foreground">{entry.card_name}</p>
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
