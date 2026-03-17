import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, RotateCcw, Loader2, TrendingUp, Plus, Minus } from "lucide-react";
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
  quantity: number;
  setQuantity: (qty: number) => void;
  isManualFallback?: boolean;
  ocrHint?: string;
  handleManualSearch?: (query: string) => void;
}

export const ScannerCandidates = ({
  candidates,
  selectedCard,
  setSelectedCard,
  resetScan,
  manualPrice,
  setManualPrice,
  handleManualAdd,
  isAddingCard,
  quantity,
  setQuantity,
  isManualFallback,
  ocrHint,
  handleManualSearch
}: ScannerCandidatesProps) => {
  if (candidates.length === 0) return null;

  const selectedMarketPrice = getMarketPrice(selectedCard?.prices);

  return (
    <div className="absolute inset-x-0 bottom-0 top-0 z-30 flex flex-col justify-end bg-gradient-to-t from-black/95 via-black/60 to-transparent">
      {/* Dismiss area (top part) */}
      <div className="flex-1" onClick={resetScan} />

      {/* Carousel / List */}
      <div className="p-4 pb-12 space-y-4 animate-in slide-in-from-bottom-10 duration-300">
        <div className="flex items-center justify-between px-1">
          <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] shadow-sm">
            {isManualFallback ? "Manual Selection Required" : `Matching result (${candidates.length})`}
          </p>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl bg-white/5 text-white/40 hover:text-white" onClick={resetScan}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        {isManualFallback && (
          <div className="space-y-3 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 space-y-2">
              <p className="text-xs font-bold text-white leading-relaxed">
                We couldn't automatically identify this card.
              </p>
              <p className="text-[10px] text-white/60 font-medium">
                Please search by name or set to find the exact match manually.
              </p>
            </div>
            
            <div className="relative group">
              <input
                type="text"
                placeholder="Search card name..."
                defaultValue={ocrHint}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleManualSearch?.((e.target as HTMLInputElement).value);
                  }
                }}
                className="w-full h-14 bg-black/40 border-2 border-white/10 rounded-2xl px-6 text-sm font-bold text-white focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all placeholder:text-white/20"
                autoFocus
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                 <Badge variant="outline" className="text-[8px] font-black uppercase text-white/20 border-white/5">Enter to Search</Badge>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-2 max-h-[40vh] overflow-y-auto pr-1 custom-scrollbar">
          {candidates.map((c) => {
            const price = getMarketPrice(c.prices);
            const label = getMarketLabel(c.prices);
            return (
              <div
                key={c.card_id}
                className={cn(
                  "flex items-center gap-4 p-3 rounded-2xl glass-panel transition-all active:scale-[0.98] cursor-pointer",
                  selectedCard?.card_id === c.card_id
                    ? "bg-primary !border-primary text-primary-foreground shadow-2xl shadow-primary/20"
                    : "bg-black/40 border-white/5 text-white hover:border-white/20 active:bg-white/5"
                )}
                onClick={() => setSelectedCard(c)}
              >
                <div className="relative h-14 w-10.5 rounded-lg overflow-hidden bg-black/40 shadow-sm shrink-0 border border-white/5">
                  {c.card_image_url ? (
                    <img src={c.card_image_url} alt={c.card_name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-[6px] font-black text-white/20 uppercase bg-zinc-900">No Image</div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold truncate leading-tight tracking-tight">{c.card_name}</p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {price && (
                        <span className={cn(
                          "text-[11px] font-black tabular-nums flex items-center gap-1",
                          selectedCard?.card_id === c.card_id ? "text-primary-foreground" : "text-emerald-400"
                        )}>
                          ${price}
                          {c.trend === "up" && <TrendingUp className="h-2.5 w-2.5 text-emerald-400" />}
                          {c.trend === "down" && <TrendingUp className="h-2.5 w-2.5 rotate-180 text-rose-500" />}
                        </span>
                      )}
                      {c.market_consensus && (
                        <Badge variant="secondary" className="text-[7px] h-3.5 px-1 bg-emerald-500/20 text-emerald-400 border-none font-bold uppercase">
                          Consensus
                        </Badge>
                      )}
                      <Badge
                        variant={selectedCard?.card_id === c.card_id ? "secondary" : "outline"}
                        className={cn(
                          "text-[8px] h-3.5 px-1 font-black",
                          selectedCard?.card_id === c.card_id
                            ? "bg-white/20"
                            : c.confidence > 0.8
                              ? "text-emerald-400 border-emerald-400/30 bg-emerald-400/10"
                              : c.confidence > 0.5
                                ? "text-amber-400 border-amber-400/30 bg-amber-400/10"
                                : "text-rose-400 border-rose-400/30 bg-rose-400/10"
                        )}
                      >
                        {Math.round(c.confidence * 100)}% Match
                      </Badge>
                    </div>
                  </div>
                  {/* Confidence Bar */}
                  <div className="w-full h-1 bg-white/5 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className={cn(
                        "h-full transition-all duration-500",
                        c.confidence > 0.8 ? "bg-emerald-500" : c.confidence > 0.5 ? "bg-amber-500" : "bg-rose-500"
                      )}
                      style={{ width: `${c.confidence * 100}%` }}
                    />
                  </div>
                  <p className={cn("text-[10px] mt-1 font-black uppercase tracking-wider opacity-50 truncate")}>
                    {c.card_set} · #{c.card_number}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {(c as any).is_graded && (
                      <Badge variant="secondary" className="text-[7px] h-3.5 px-1 bg-blue-500/20 text-blue-300 border-none font-bold uppercase">
                        {(c as any).grade || "Graded"}
                      </Badge>
                    )}
                    {(c as any).is_autograph && (
                      <Badge variant="secondary" className="text-[7px] h-3.5 px-1 bg-purple-500/20 text-purple-300 border-none font-bold uppercase">
                        Auto
                      </Badge>
                    )}
                    {(c as any).is_memorabilia && (
                      <Badge variant="secondary" className="text-[7px] h-3.5 px-1 bg-amber-500/20 text-amber-300 border-none font-bold uppercase">
                        Patch
                      </Badge>
                    )}
                  </div>
                </div>

                {selectedCard?.card_id === c.card_id && <Check className="h-5 w-5 shrink-0 text-white" />}
              </div>
            );
          })}
        </div>

        {selectedCard ? (
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              {/* Market price reference */}
              <div className="flex flex-col gap-1.5 bg-black/40 border border-white/5 rounded-2xl px-4 py-3">
                <span className="text-[9px] font-black uppercase text-white/20 tracking-widest">Market Value</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-black text-emerald-400 tabular-nums">${selectedMarketPrice || "???"}</span>
                  {(selectedCard as any).price_source && (
                    <span className="text-[7px] text-white/20 uppercase font-black">{(selectedCard as any).price_source}</span>
                  )}
                </div>
              </div>

              {/* Your Value Input */}
              <div className="flex flex-col gap-1.5 bg-black/40 border border-white/10 rounded-2xl px-4 py-3 focus-within:border-primary/50 transition-colors">
                <span className="text-[9px] font-black uppercase text-white/20 tracking-widest">Your Price</span>
                <div className="flex items-center">
                  <span className="text-white/40 text-sm font-black mr-1">$</span>
                  <input
                    type="number"
                    step="0.01"
                    placeholder={selectedMarketPrice || "0.00"}
                    value={manualPrice}
                    onChange={(e) => setManualPrice(e.target.value)}
                    className="bg-transparent border-none p-0 text-sm font-black text-white focus:ring-0 w-full placeholder:text-white/10 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    autoFocus
                  />
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="flex flex-col gap-1.5 bg-black/40 border border-white/10 rounded-2xl px-4 py-3">
                <span className="text-[9px] font-black uppercase text-white/20 tracking-widest">Quantity</span>
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="h-6 w-6 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 active:scale-90 transition-all"
                  >
                    <Minus className="h-3 w-3 text-white" />
                  </button>
                  <span className="text-sm font-black text-white tabular-nums">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="h-6 w-6 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 active:scale-90 transition-all"
                  >
                    <Plus className="h-3 w-3 text-white" />
                  </button>
                </div>
              </div>
            </div>

            <Button className="w-full h-14 text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 rounded-2xl active:scale-[0.98] transition-all" onClick={() => handleManualAdd(selectedCard)} disabled={isAddingCard}>
              {isAddingCard ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Plus className="mr-2 h-5 w-5" />}
              Add to {(candidates[0] as any).isDeck ? 'Deck' : 'Library'}
            </Button>
          </div>
        ) : (
          <Button variant="secondary" className="w-full h-12 bg-white/5 hover:bg-white/10 text-white border border-white/5 rounded-2xl font-black uppercase tracking-widest text-[10px]" onClick={resetScan}>
            <RotateCcw className="mr-2 h-4 w-4" /> Reset Scan
          </Button>
        )}
      </div>
    </div>
  );
};
