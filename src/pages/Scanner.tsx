import { useState, useRef, useCallback } from "react";
import { useCollection } from "@/hooks/useCollection";
import { useGameContext } from "@/hooks/useGameContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Camera, Upload, Loader2, Check, Plus, Minus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type ScanCandidate = {
  card_id: string;
  card_name: string;
  card_image_url: string;
  card_set: string;
  card_number: string;
  card_type: string;
  energy_type: string;
  confidence: number;
  // MTG fields
  mana_cost?: string;
  color_identity?: string[];
  cmc?: number;
  rarity?: string;
  oracle_text?: string;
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
  const [quantity, setQuantity] = useState(1);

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

  const captureAndScan = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    stopCamera();
    await scanImage(dataUrl);
  }, [stopCamera]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      await scanImage(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const scanImage = async (imageDataUrl: string) => {
    setScanning(true);
    setCandidates([]);
    setSelectedCard(null);
    try {
      const { data, error } = await supabase.functions.invoke("scan-card", {
        body: { image: imageDataUrl, game },
      });
      if (error) throw error;
      if (data.candidates && data.candidates.length > 0) {
        setCandidates(data.candidates);
        if (data.candidates[0].confidence > 0.85) {
          setSelectedCard(data.candidates[0]);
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

  const handleAddCard = () => {
    if (!selectedCard) return;
    addCard.mutate({
      card_id: selectedCard.card_id,
      card_name: selectedCard.card_name,
      card_image_url: selectedCard.card_image_url,
      card_set: selectedCard.card_set,
      card_number: selectedCard.card_number,
      card_type: selectedCard.card_type,
      energy_type: selectedCard.energy_type,
      quantity,
      ...(game === "mtg" ? {
        mana_cost: selectedCard.mana_cost,
        color_identity: selectedCard.color_identity,
        cmc: selectedCard.cmc,
        rarity: selectedCard.rarity,
        oracle_text: selectedCard.oracle_text,
      } : {}),
    });
    setCandidates([]);
    setSelectedCard(null);
    setQuantity(1);
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Scan Card</h1>

      {!candidates.length && !scanning && (
        <div className="space-y-4">
          {cameraActive ? (
            <div className="relative overflow-hidden rounded-lg border">
              <video ref={videoRef} className="w-full" playsInline muted />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-[80%] w-[70%] rounded-xl border-2 border-dashed border-primary/50" />
              </div>
              <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                <Button onClick={captureAndScan}>
                  <Camera className="mr-1 h-4 w-4" /> Capture
                </Button>
                <Button variant="secondary" onClick={stopCamera}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-lg border-2 border-dashed border-border p-12">
              <Camera className="h-12 w-12 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Scan a {gameLabel} card using your camera or upload an image
              </p>
              <div className="flex gap-2">
                <Button onClick={startCamera}>
                  <Camera className="mr-1 h-4 w-4" /> Open Camera
                </Button>
                <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="mr-1 h-4 w-4" /> Upload
                </Button>
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />
            </div>
          )}
        </div>
      )}

      {scanning && (
        <div className="flex flex-col items-center gap-3 py-12">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Identifying card…</p>
        </div>
      )}

      {candidates.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm font-medium text-muted-foreground">
            {selectedCard ? "Matched card" : "Select the correct card"}
          </p>
          <div className="grid gap-3">
            {candidates.map((c) => (
              <Card
                key={c.card_id}
                className={`cursor-pointer transition-all ${selectedCard?.card_id === c.card_id ? "ring-2 ring-primary" : "hover:border-primary/50"}`}
                onClick={() => setSelectedCard(c)}
              >
                <CardContent className="flex items-center gap-4 p-3">
                  {c.card_image_url && <img src={c.card_image_url} alt={c.card_name} className="h-20 w-14 rounded object-cover" />}
                  <div className="flex-1">
                    <p className="font-medium">{c.card_name}</p>
                    <p className="text-xs text-muted-foreground">{c.card_set} · #{c.card_number}</p>
                    <p className="text-xs text-muted-foreground">
                      {game === "pokemon" ? `${c.energy_type} · ${c.card_type}` : `${c.mana_cost || ""} · ${c.card_type}`}
                    </p>
                  </div>
                  {selectedCard?.card_id === c.card_id && <Check className="h-5 w-5 text-primary" />}
                </CardContent>
              </Card>
            ))}
          </div>

          {selectedCard && (
            <div className="flex items-center justify-between rounded-lg border bg-card p-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">Quantity</span>
                <div className="flex items-center gap-2">
                  <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-6 text-center text-sm font-medium">{quantity}</span>
                  <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setQuantity(quantity + 1)}>
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <Button onClick={handleAddCard} disabled={addCard.isPending}>
                {addCard.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
                Add to Collection
              </Button>
            </div>
          )}

          <Button variant="ghost" className="w-full" onClick={() => { setCandidates([]); setSelectedCard(null); }}>
            Scan another card
          </Button>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default Scanner;
