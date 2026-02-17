import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap } from "lucide-react";

interface ScannerHeaderProps {
  gameLabel: string;
  scanHistoryCount: number;
  autoScan: boolean;
  setAutoScan: (value: boolean) => void;
}

export const ScannerHeader = ({
  gameLabel,
  scanHistoryCount,
  autoScan,
  setAutoScan
}: ScannerHeaderProps) => {
  return (
    <div className="flex items-center justify-between z-10 px-1 relative shrink-0">
      <div className="min-w-0">
        <h1 className="text-lg font-bold tracking-tight">Scan Card</h1>
        <p className="text-[11px] text-muted-foreground">
          {scanHistoryCount > 0
            ? `${scanHistoryCount} card${scanHistoryCount !== 1 ? "s" : ""} added this session`
            : `Point at a ${gameLabel} card`}
        </p>
      </div>
      <div className="flex items-center gap-4 px-4 py-3 bg-black/40 backdrop-blur-xl border-b border-white/10 rounded-xl overflow-hidden">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setAutoScan(!autoScan)}
          className={`flex-1 h-10 gap-2 rounded-xl transition-all duration-300 ${autoScan
            ? "bg-primary/20 text-primary border border-primary/20 hover:bg-primary/30"
            : "bg-white/5 text-white/40 border border-white/5"
            }`}
        >
          <Zap className={`h-4 w-4 ${autoScan ? "fill-primary animate-pulse" : ""}`} />
          <span className="text-xs font-bold uppercase tracking-wider">
            {autoScan ? "Hands-Free On" : "Hands-Free Off"}
          </span>
        </Button>
        <Badge variant="secondary" className="text-[10px] tabular-nums">{scanHistoryCount} scanned</Badge>
      </div>
    </div>
  );
};
