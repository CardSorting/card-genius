import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap } from "lucide-react";

interface ScannerHeaderProps {
  gameLabel: string;
  scanHistoryCount: number;
}

export const ScannerHeader = ({
  gameLabel,
  scanHistoryCount,
}: ScannerHeaderProps) => {
  return (
    <div className="flex items-center justify-between z-10 px-4 py-3 bg-black/20 backdrop-blur-xl border-b border-white/5 rounded-2xl shrink-0">
      <div className="min-w-0">
        <h1 className="text-base font-black tracking-tight uppercase text-white/90">Scanner</h1>
        <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">
          {scanHistoryCount > 0
            ? `${scanHistoryCount} card${scanHistoryCount !== 1 ? "s" : ""} indexed`
            : `Point at ${gameLabel} card`}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="h-6 border-white/10 bg-white/5 text-[10px] font-black tabular-nums text-primary px-3 rounded-lg shadow-sm">
          {scanHistoryCount} Sessions
        </Badge>
      </div>
    </div>
  );
};
