import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Camera, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ScannerHeaderProps {
  gameLabel: string;
  scanHistoryCount: number;
  mode: 'camera' | 'search';
  setMode: (mode: 'camera' | 'search') => void;
}

export const ScannerHeader = ({
  gameLabel,
  scanHistoryCount,
  mode,
  setMode,
}: ScannerHeaderProps) => {
  return (
    <div className="flex items-center justify-between z-10 px-4 py-3 glass-panel rounded-2xl shrink-0 transition-all duration-300">
      <div className="min-w-0">
        <h1 className="text-base font-black tracking-tight uppercase text-white/90">
          {mode === 'camera' ? 'Scanner' : 'Manual Search'}
        </h1>
        <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">
          {mode === 'camera'
            ? (scanHistoryCount > 0 ? `${scanHistoryCount} indexed` : "Point & Capture")
            : "Find any card manually"}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex bg-black/40 p-1 rounded-xl border border-white/5">
          <button
            onClick={() => setMode('camera')}
            className={cn(
              "h-8 px-3 rounded-lg flex items-center gap-2 transition-all",
              mode === 'camera' ? "bg-primary text-white shadow-lg" : "text-white/40 hover:text-white/70"
            )}
          >
            <Camera className="h-3.5 w-3.5" />
            <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Cam</span>
          </button>
          <button
            onClick={() => setMode('search')}
            className={cn(
              "h-8 px-3 rounded-lg flex items-center gap-2 transition-all",
              mode === 'search' ? "bg-primary text-white shadow-lg" : "text-white/40 hover:text-white/70"
            )}
          >
            <Search className="h-3.5 w-3.5" />
            <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Find</span>
          </button>
        </div>
      </div>
    </div>
  );
};
