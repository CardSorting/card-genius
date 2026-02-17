import { Button } from "@/components/ui/button";
import { Loader2, Upload } from "lucide-react";

interface ScannerFooterProps {
  scanning: boolean;
  isRetrying: boolean;
  candidatesCount: number;
  cameraActive: boolean;
  captureAndScan: () => void;
  onUploadClick: () => void;
}

export const ScannerFooter = ({
  scanning,
  isRetrying,
  candidatesCount,
  cameraActive,
  captureAndScan,
  onUploadClick
}: ScannerFooterProps) => {
  return (
    <div className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-4 z-20 pointer-events-none">
      {scanning ? (
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/60 backdrop-blur-md text-white border border-white/10 shadow-lg animate-pulse">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span className="text-sm font-medium">{isRetrying ? "Refining shot..." : "Identifying..."}</span>
        </div>
      ) : (
        candidatesCount === 0 && cameraActive && (
          <button
            onClick={captureAndScan}
            className="pointer-events-auto h-16 w-16 rounded-full border-4 border-white/30 bg-white/20 backdrop-blur-sm flex items-center justify-center transition-transform active:scale-95 hover:bg-white/30 shadow-2xl"
          >
            <div className="h-12 w-12 rounded-full bg-white shadow-sm" />
          </button>
        )
      )}

      {/* Upload Button (Small, Corner) */}
      {!scanning && candidatesCount === 0 && (
        <Button
          variant="secondary"
          size="icon"
          className="absolute bottom-6 right-6 z-20 h-10 w-10 rounded-full bg-black/40 hover:bg-black/60 text-white border border-white/10 backdrop-blur-md shadow-lg pointer-events-auto"
          onClick={onUploadClick}
        >
          <Upload className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
};
