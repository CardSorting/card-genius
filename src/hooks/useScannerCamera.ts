import { useState, useRef, useCallback, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export const useScannerCamera = () => {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast({ title: "Camera not supported", description: "Your browser does not support camera access.", variant: "destructive" });
      return;
    }

    try {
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
        const err = fallbackErr as Error;
        if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
          title = "Permission denied";
          description = "Please allow camera access in your browser settings.";
        } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
          title = "No camera found";
          description = "No camera device was found on your system.";
        } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
          title = "Camera in use";
          description = "Camera is being used by another application.";
        } else if (err.message) {
          description = err.message;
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

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  return {
    videoRef,
    canvasRef,
    cameraActive,
    startCamera,
    stopCamera
  };
};
