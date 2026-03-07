import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, RotateCcw, Loader2, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScanCandidate, CardPrices } from "./types";

const getMarketPrice = (prices?: CardPrices): string | null => {
  if (!prices) return null;
  return prices.usd || prices.tcgplayer || prices.eur || null;
};

const getMarketLabel = (prices?: CardPrices): string => {
  if (!prices) return "";
  if (prices.usd) return "USD";
  if (prices.tcgplayer) return "TCG";
  if (prices.eur) return "EUR";
  return "";
};

const getGameLabel = (game?: string) => {
  if (game === "mtg") return "MTG";
  if (game === "yugioh") return "YGO";
  if (game === "onepiece") return "OP";
  return null;
};

interface ScannerCandidatesProps {
  candidates: ScanCandidate[];
  selectedCard: ScanCandidate | null;
  setSelectedCard: (card: ScanCandidate | null) => void;
  resetScan: () => void;
  manualPrice: string;
  setManualPrice: (value: string) => void;
  handleManualAdd: (card: ScanCandidate) => void;
  isAddingCard: boolean;
}

export const ScannerCandidates = ({
  candidates,
  selectedCard,
  setSelectedCard,
  resetScan,
  manualPrice,
  setManualPrice,
  handleManualAdd,
  isAddingCard
}: ScannerCandidatesProps) => {
  if (candidates.length === 0) return null;

  const selectedMarketPrice = getMarketPrice(selectedCard?.prices);

  return (
    <div className="absolute inset-x-0 bottom-0 top-0 z-30 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/40 to-transparent">
      {/* Dismiss area (top part) */}
      <div className="flex-1" onClick={resetScan} />

      {/* Carousel / List */}
      <div className="p-4 space-y-3 animate-in slide-in-from-bottom-10 duration-300">
        <div className="flex items-center justify-between px-1">
          <p className="text-xs font-semibold text-white/90 uppercase tracking-wider shadow-sm">
            Select match ({candidates.length})
          </p>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-white/70 hover:text-white" onClick={resetScan}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid gap-2 max-h-[50vh] overflow-y-auto pr-1">
          {candidates.map((c) => {
            const price = getMarketPrice(c.prices);
            const label = getMarketLabel(c.prices);
            return (
              <div
                key={c.card_id}
                className={cn(
                  "flex items-center gap-3 p-2 rounded-xl border backdrop-blur-md transition-all active:scale-[0.98] cursor-pointer",
                  selectedCard?.card_id === c.card_id
                    ? "bg-primary/90 border-primary text-primary-foreground"
                    : "bg-black/60 border-white/10 text-white hover:bg-black/70"
                )}
                onClick={() => setSelectedCard(c)}
              >
                {c.card_image_url ? (
                  <img src={c.card_image_url} alt={c.card_name} className="h-12 w-8.5 rounded object-cover shadow-sm bg-black/50" />
                ) : (
                  <div className="h-12 w-8.5 rounded bg-white/10" />
                )}

                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium truncate leading-tight">{c.card_name}</p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {getGameLabel((c as any).detectedGame) && (
                        <Badge variant="secondary" className="text-[8px] h-3.5 px-1 bg-white/10 border-white/5 text-white/70">
                          {getGameLabel((c as any).detectedGame)}
                        </Badge>
                      )}
                      {price && (
                        <span className={cn(
                          "text-[10px] font-black tabular-nums",
                          selectedCard?.card_id === c.card_id ? "text-primary-foreground/80" : "text-emerald-400"
                        )}>
                          ${price}
                        </span>
                      )}
                      <Badge variant={selectedCard?.card_id === c.card_id ? "secondary" : "outline"} className="text-[9px] h-4 px-1 border-white/20">
                        {Math.round(c.confidence * 100)}%
                      </Badge>
                    </div>
                  </div>
                  <p className={cn("text-[10px] mt-0.5 opacity-80 truncate")}>
                    {c.card_set} · #{c.card_number}
                    {price && (
                      <>
                        {label && ` · ${label}`}
                        {(c as any).price_source && ` (${(c as any).price_source})`}
                      </>
                    )}
                  </p>
                </div>

                {selectedCard?.card_id === c.card_id && <Check className="h-4 w-4 shrink-0" />}
              </div>
            );
          })}
        </div>

        {selectedCard ? (
          <div className="space-y-3">
            {/* Market price reference */}
            {selectedMarketPrice && (
              <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-1.5">
                <TrendingUp className="h-3 w-3 text-emerald-400 shrink-0" />
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-bold uppercase text-emerald-400/80 tracking-wider">Market Value</span>
                  {(selectedCard as any).price_source && (
                    <span className="text-[8px] text-emerald-400/60 uppercase font-black">Source: {(selectedCard as any).price_source}</span>
                  )}
                </div>
                <span className="text-sm font-black text-emerald-400 tabular-nums ml-auto">${selectedMarketPrice}</span>
              </div>
            )}
            <div className="flex items-center gap-3 bg-black/40 border border-white/10 rounded-xl px-3 py-2">
              <span className="text-[10px] font-black uppercase text-white/40 tracking-widest shrink-0">Your Value</span>
              <div className="flex-1 flex items-center">
                <span className="text-white/60 text-sm font-black mr-1">$</span>
                <input
                  type="number"
                  step="0.01"
                  placeholder={selectedMarketPrice || "0.00"}
                  value={manualPrice}
                  onChange={(e) => setManualPrice(e.target.value)}
                  className="bg-transparent border-none p-0 text-sm font-black text-white focus:ring-0 w-full placeholder:text-white/20"
                  autoFocus
                />
              </div>
            </div>
            <Button className="w-full h-12 text-base font-semibold shadow-xl shadow-primary/20" onClick={() => handleManualAdd(selectedCard)} disabled={isAddingCard}>
              {isAddingCard ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Check className="mr-2 h-5 w-5" />}
              Add Card
            </Button>
          </div>
        ) : (
          <Button variant="secondary" className="w-full h-10 bg-white/10 hover:bg-white/20 text-white border-0 backdrop-blur-md" onClick={resetScan}>
            Scan Again
          </Button>
        )}
      </div>
    </div>
  );
};
