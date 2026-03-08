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
      {scanHistoryCount > 0 && (
        <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest bg-primary/10 text-primary border-primary/20">
          {scanHistoryCount} scanned
        </Badge>
      )}
    </div>
  );
};
