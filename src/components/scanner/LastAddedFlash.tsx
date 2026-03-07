import { Badge } from "@/components/ui/badge";
import { Sparkles, TrendingUp } from "lucide-react";

interface LastAddedFlashProps {
  lastAdded: string;
  lastAddedPrice: string;
  setLastAddedPrice: (value: string) => void;
  marketPrice?: string | null;
  destination?: string;
}

export const LastAddedFlash = ({
  lastAdded,
  lastAddedPrice,
  setLastAddedPrice,
  marketPrice,
  destination = "Vault"
}: LastAddedFlashProps) => {
  return (
    <div className="absolute top-14 left-4 right-4 z-40 flex flex-col gap-2 rounded-xl border border-primary/30 bg-background/90 backdrop-blur-md shadow-xl px-3.5 py-2.5 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-center gap-2.5 w-full">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 shrink-0">
          <Sparkles className="h-4 w-4 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold truncate">{lastAdded}</p>
          <div className="flex items-center gap-2">
            <p className="text-[10px] text-muted-foreground italic font-medium">Added to {destination}</p>
            {marketPrice && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-500">
                <TrendingUp className="h-2.5 w-2.5" />${marketPrice}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center bg-black/20 rounded-lg px-2 py-1 border border-white/5">
          <span className="text-[10px] font-black text-white/40 mr-1">$</span>
          <input
            type="number"
            step="0.01"
            placeholder={marketPrice || "0.00"}
            value={lastAddedPrice}
            onChange={(e) => setLastAddedPrice(e.target.value)}
            className="bg-transparent border-none p-0 text-[10px] font-black text-white focus:ring-0 w-12 placeholder:text-white/20 tabular-nums text-right"
          />
        </div>
        <Badge className="bg-primary text-primary-foreground text-[10px] shrink-0 shadow-sm ml-1">+1</Badge>
      </div>
    </div>
  );
};
