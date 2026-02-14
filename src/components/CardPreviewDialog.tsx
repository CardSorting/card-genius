import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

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
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-3xl border-border/50 bg-card/98 p-0 shadow-2xl backdrop-blur-2xl sm:max-w-xl">
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-4 top-4 z-20 rounded-full bg-background/80 p-2 text-muted-foreground backdrop-blur-md transition-all hover:bg-background hover:text-foreground hover:scale-110 active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Card Image Section */}
          <div className="relative flex items-center justify-center bg-black/5 p-4 md:p-6">
            {card.card_image_url ? (
              <div className="relative group perspective-1000">
                <img
                  src={card.card_image_url}
                  alt={card.card_name}
                  className="relative z-10 mx-auto max-h-[50vh] w-auto rounded-[4.5%] object-contain shadow-2xl transition-transform duration-500 group-hover:rotate-y-12"
                />
                <div className="absolute inset-0 z-0 bg-primary/20 blur-3xl rounded-full opacity-20 transition-opacity group-hover:opacity-40" />
              </div>
            ) : (
              <div className="flex aspect-[2.5/3.5] w-full items-center justify-center rounded-xl bg-muted text-muted-foreground">
                No image available
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="flex flex-col h-full bg-card p-6 md:p-8">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xl font-black tracking-tight leading-tight sm:text-2xl">{card.card_name}</h3>
                  {card.quantity != null && (
                    <Badge variant="secondary" className="h-6 shrink-0 tabular-nums px-2 text-xs font-bold">
                      ×{card.quantity}
                    </Badge>
                  )}
                </div>
                {card.card_set && (
                  <p className="text-xs font-medium text-primary uppercase tracking-wider">{card.card_set}</p>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {card.card_type && (
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5 border-primary/20 bg-primary/5">{card.card_type}</Badge>
                )}
                {card.energy_type && (
                  <Badge variant="secondary" className="text-[10px] px-2 py-0.5">{card.energy_type}</Badge>
                )}
                {card.attribute && (
                  <Badge variant="secondary" className="text-[10px] px-2 py-0.5">{card.attribute}</Badge>
                )}
                {card.rarity && (
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5 capitalize bg-muted/50">{card.rarity}</Badge>
                )}
                {card.mana_cost && (
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-[10px] font-bold">
                    <span>Costs:</span>
                    <span className="text-primary">{card.mana_cost}</span>
                  </div>
                )}
              </div>

              {/* Game Specific Stats */}
              {(card.atk != null || card.def != null || card.power || card.toughness || card.hp) && (
                <div className="grid grid-cols-2 gap-3 py-3 border-y border-border/50">
                  {game === "yugioh" && (
                    <>
                      {card.atk != null && (
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase text-muted-foreground font-bold">ATK</span>
                          <span className="text-lg font-black text-foreground">{card.atk}</span>
                        </div>
                      )}
                      {card.def != null && (
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase text-muted-foreground font-bold">DEF</span>
                          <span className="text-lg font-black text-foreground">{card.def}</span>
                        </div>
                      )}
                      {card.level != null && (
                        <div className="col-span-2 flex items-center gap-1.5">
                          <span className="text-[10px] uppercase text-muted-foreground font-bold">Level</span>
                          <div className="flex gap-0.5">
                            {Array.from({ length: Math.min(card.level, 12) }).map((_, i) => (
                              <div key={i} className="h-2 w-2 rounded-full bg-orange-500 shadow-sm shadow-orange-500/50" />
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  {game === "mtg" && (card.power || card.toughness) && (
                    <div className="col-span-2 flex flex-col">
                      <span className="text-[10px] uppercase text-muted-foreground font-bold">P/T</span>
                      <span className="text-2xl font-black text-foreground">{card.power}/{card.toughness}</span>
                    </div>
                  )}
                  {game === "pokemon" && card.hp && (
                    <div className="col-span-2 flex flex-col">
                      <span className="text-[10px] uppercase text-muted-foreground font-bold">HP</span>
                      <span className="text-2xl font-black text-foreground">{card.hp}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-4 max-h-[25vh] overflow-y-auto pr-2 custom-scrollbar">
                {card.oracle_text && (
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-widest">Abilities / Effects</span>
                    <p className="text-[13px] leading-relaxed text-foreground whitespace-pre-wrap">{card.oracle_text}</p>
                  </div>
                )}

                {card.flavor_text && (
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-widest italic opacity-50">Flavor</span>
                    <p className="text-[12px] italic leading-relaxed text-muted-foreground">{card.flavor_text}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-auto pt-6">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground font-medium">
                <span>SCANNED ON</span>
                <span className="tabular-nums">{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CardPreviewDialog;
