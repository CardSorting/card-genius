import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { X, ShieldAlert, Zap, Globe } from "lucide-react";
import PriceMetric from "@/components/ui/price-metric";
import { cn } from "@/lib/utils";

type CardInfo = {
  card_name: string;
  card_image_url: string | null;
  card_type?: string | null;
  energy_type?: string | null;
  attribute?: string | null;
  color_identity?: string[] | null;
  rarity?: string | null;
  quantity?: number;
  card_set?: string | null;
  oracle_text?: string | null;
  mana_cost?: string | null;
  atk?: number | null;
  def?: number | null;
  level?: number | null;
  power?: string | null;
  toughness?: string | null;
  flavor_text?: string | null;
  hp?: string | null;
  user_price?: number | null;
  market_price?: number | null;
};

type Props = {
  card: CardInfo | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  game?: string;
};

const CardPreviewDialog = ({ card, open, onOpenChange, game }: Props) => {
  if (!card) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl gap-0 overflow-hidden rounded-[2.5rem] border-red-600/30 bg-card/90 p-0 shadow-[0_0_100px_-20px_rgba(220,38,38,0.3)] backdrop-blur-3xl sm:max-w-3xl">
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-6 top-6 z-30 rounded-full bg-red-600/10 p-2 text-red-600 backdrop-blur-md transition-all hover:bg-red-600 hover:text-white hover:scale-110 active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Card Image Section */}
          <div className="relative flex items-center justify-center bg-gradient-to-br from-red-600/10 via-black/40 to-primary/5 p-8 md:p-12">
            <div className="absolute inset-0 z-0">
              <div className="absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600/20 blur-[100px]" />
            </div>

            {card.card_image_url ? (
              <div className="relative group perspective-1000 z-10 w-full">
                <img
                  src={card.card_image_url}
                  alt={card.card_name}
                  className="relative mx-auto h-auto w-full max-w-[320px] rounded-[4.5%] object-contain shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-transform duration-700 group-hover:rotate-y-12 active:scale-95 cursor-zoom-in"
                />
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-[80%] h-8 bg-red-600/30 blur-2xl opacity-50" />
              </div>
            ) : (
              <div className="flex aspect-[2.5/3.5] w-full items-center justify-center rounded-[2rem] border border-dashed border-red-600/30 bg-red-600/5 text-red-600/40 font-black uppercase tracking-[0.2em]">
                Signal Terminated
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="flex flex-col h-full bg-card/40 p-10 md:p-14 relative overflow-hidden">
            <div className="space-y-8 relative z-10">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <Badge className="bg-red-600/10 text-red-600 text-[10px] font-black uppercase tracking-[0.2em] px-2 border-none mb-2">
                      Institutional Record
                    </Badge>
                    <h3 className="text-3xl font-black tracking-tight leading-[0.9] uppercase italic sm:text-4xl">{card.card_name}</h3>
                  </div>
                  {card.quantity != null && (
                    <div className="flex flex-col items-center justify-center h-14 w-14 rounded-2xl bg-red-600 text-white shadow-lg shadow-red-600/30">
                      <span className="text-[10px] font-black opacity-70">UNIT</span>
                      <span className="text-xl font-black leading-none">{card.quantity}</span>
                    </div>
                  )}
                </div>
                {card.card_set && (
                  <p className="text-xs font-black text-red-600/80 uppercase tracking-[0.2em] inline-flex items-center gap-2">
                    <Globe className="h-3 w-3" />
                    {card.card_set}
                  </p>
                )}
              </div>

              {/* Asset Value Section */}
              <div className="grid grid-cols-2 gap-6 p-6 rounded-[2rem] border border-red-600/20 bg-red-600/[0.03] backdrop-blur-md">
                <PriceMetric
                  value={card.market_price ?? 0}
                  label="Market Intel"
                  trend="up"
                  size="md"
                />
                <PriceMetric
                  value={card.user_price ?? 0}
                  label="Extraction"
                  trend="stable"
                  size="md"
                  className="border-l border-red-600/10 pl-6"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {card.rarity && (
                  <Badge className="bg-white/5 hover:bg-white/10 text-foreground text-[10px] font-black uppercase tracking-widest px-3 py-1 border border-white/10 rounded-full">
                    {card.rarity}
                  </Badge>
                )}
                {card.card_type && (
                  <Badge className="bg-red-600/10 text-red-600 text-[10px] font-black uppercase tracking-widest px-3 py-1 border border-red-600/20 rounded-full">
                    {card.card_type}
                  </Badge>
                )}
              </div>

              <div className="space-y-6 max-h-[30vh] overflow-y-auto pr-4 custom-scrollbar group/scroll">
                {card.oracle_text && (
                  <div className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/5 transition-colors group-hover/scroll:border-red-600/10">
                    <span className="text-[10px] uppercase text-red-600 font-black tracking-[0.2em] flex items-center gap-2">
                      <Zap className="h-3 w-3" />
                      Neural Logics
                    </span>
                    <p className="text-sm leading-relaxed text-muted-foreground font-medium">{card.oracle_text}</p>
                  </div>
                )}

                {card.flavor_text && (
                  <div className="space-y-2 px-4 py-2 opacity-50 italic">
                    <p className="text-xs leading-relaxed text-muted-foreground">{card.flavor_text}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-auto pt-10">
              <div className="flex items-center justify-between p-4 rounded-xl bg-red-600/5 border border-red-600/10">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-red-600 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Neural Lock Active</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-black text-foreground tabular-nums opacity-60">
                  <ShieldAlert className="h-3 w-3 text-red-600" />
                  {new Date().toISOString().split('T')[0]}
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CardPreviewDialog;
