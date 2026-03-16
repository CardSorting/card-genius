import { useState, useRef, useCallback } from "react";
import { useScannerCamera } from "@/hooks/useScannerCamera";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { ScannerHeader } from "@/components/scanner/ScannerHeader";
import { ScannerViewfinder } from "@/components/scanner/ScannerViewfinder";
import { ScannerFooter } from "@/components/scanner/ScannerFooter";
import { GradingResults, GradingResult } from "@/components/scanner/GradingResults";
import { ScannerStyles } from "@/components/scanner/ScannerStyles";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { resizeImage } from "@/utils/imageProcessing";

const GradingScanner = () => {
  const { videoRef, canvasRef, cameraActive } = useScannerCamera();
  const { toast } = useToast();
  const [isScanning, setIsScanning] = useState(false);
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(null);
  const [frozenFrame, setFrozenFrame] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleScan = async (source: 'manual' | 'upload', uploadDataUrl?: string) => {
    if (isScanning) return;
    setIsScanning(true);
    triggerHaptic("click");

    try {
      let dataUrl = uploadDataUrl;

      if (source === 'manual') {
        if (!videoRef.current || !canvasRef.current) throw new Error("Camera not ready");
        const canvas = canvasRef.current;
        const video = videoRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d")!.drawImage(video, 0, 0);
        dataUrl = canvas.toDataURL("image/jpeg", 0.95);
        setFrozenFrame(dataUrl);
      }

      if (!dataUrl) throw new Error("No image data");

      // Large image for grading to see details
      const processedUrl = await resizeImage(dataUrl, 1200);

      const { data, error } = await supabase.functions.invoke("estimate-grading", { 
        body: { image: processedUrl } 
      });

      if (error) throw error;
      
      setGradingResult(data);
      triggerHaptic("success");
    } catch (err: any) {
      console.error("Grading error:", err);
      toast({ 
        title: "Grading Failed", 
        description: err.message || "Could not analyze card condition.", 
        variant: "destructive" 
      });
      triggerHaptic("error");
      setFrozenFrame(null);
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      handleScan('upload', ev.target?.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const reset = () => {
    setGradingResult(null);
    setFrozenFrame(null);
    setIsScanning(false);
  };

  return (
    <div className="mx-auto max-w-lg space-y-4 pb-2 flex-1 flex flex-col relative w-full h-full min-h-0">
      <ScannerStyles />
      <ScannerHeader gameLabel="AI Card Grader" scanHistoryCount={0} />

      <div className="flex-1 relative overflow-hidden rounded-[2rem] glass-panel shadow-2xl bg-black w-full min-h-0 flex flex-col">
        {gradingResult ? (
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            <GradingResults result={gradingResult} onReset={reset} />
          </div>
        ) : (
          <>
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
              <img src={frozenFrame} className="absolute inset-0 w-full h-full object-cover z-10" alt="Captured" />
            )}

            <ScannerViewfinder 
                cameraActive={cameraActive} 
                candidatesCount={0}
                scanning={isScanning} 
                stability={1} 
                proximityWarning={false} 
                glareWarning={false} 
            />

            {isScanning && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/40 backdrop-blur-md">
                <div className="w-20 h-20 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
                <p className="text-xs font-black uppercase tracking-[0.3em] text-white animate-pulse">Analyzing Condition...</p>
                <div className="mt-8 space-y-2 text-center">
                    <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Scanning Micro-surface...</p>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold opacity-0 animate-[fade-in_2s_ease-in-out_infinite_500ms]">Calculating Border Ratio...</p>
                </div>
              </div>
            )}

            <ScannerFooter
              scanning={isScanning}
              candidatesCount={0}
              cameraActive={cameraActive}
              captureAndScan={() => handleScan('manual')}
            />
          </>
        )}
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default GradingScanner;
