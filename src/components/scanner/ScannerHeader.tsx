import { Badge } from "@/components/ui/badge";

interface ScannerHeaderProps {
  gameLabel: string;
  scanHistoryCount: number;
}

export const ScannerHeader = ({
  gameLabel,
  scanHistoryCount,
}: ScannerHeaderProps) => {
  return (
    <div className="flex items-center justify-between z-10 px-4 py-3 glass-panel rounded-2xl shrink-0 transition-all duration-300">
      <div className="min-w-0">
        <h1 className="text-base font-black tracking-tight uppercase text-white/90">
          Scanner
        </h1>
        <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">
          {scanHistoryCount > 0 ? `${scanHistoryCount} indexed` : "Point & Capture"}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1.5">
        <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-2 py-0.5">
          Professional Pricing
        </Badge>
        {scanHistoryCount > 0 && (
          <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest bg-primary/10 text-primary border-primary/20 px-2 py-0.5">
            {scanHistoryCount} scanned
          </Badge>
        )}
      </div>
    </div>
  );
};
