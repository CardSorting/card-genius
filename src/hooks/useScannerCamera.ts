import { useState, useRef, useCallback, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { CameraPreview } from "@capacitor-community/camera-preview";
import { Capacitor } from "@capacitor/core";

export const useScannerCamera = () => {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const startCamera = useCallback(async () => {
    if (!Capacitor.isNativePlatform()) {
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
          toast({ title: "Camera error", description: "Could not start camera.", variant: "destructive" });
        }
      }
      return;
    }

    // Native Platform Logic
    try {
      await CameraPreview.start({
        parent: "camera-preview-container",
        position: "rear",
        toBack: true,
        width: window.screen.width,
        height: window.screen.height,
      });
      document.body.classList.add("camera-active");
      setCameraActive(true);
    } catch (err) {
      console.error("Native camera failed:", err);
      toast({ title: "Native camera error", description: "Failed to start camera preview." });
    }
  }, [toast]);

  const stopCamera = useCallback(async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        await CameraPreview.stop();
        document.body.classList.remove("camera-active");
      } catch (e) {
        console.error("Stop native camera failed", e);
      }
    } else if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  return {
    videoRef,
    canvasRef,
    cameraActive,
    startCamera,
    stopCamera
  };
};
