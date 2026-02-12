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
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl border-border/50 bg-card/95 p-0 shadow-2xl backdrop-blur-xl sm:max-w-lg">
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-3 top-3 z-10 rounded-full bg-background/80 p-1.5 text-muted-foreground backdrop-blur-sm transition-colors hover:bg-background hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>

        {card.card_image_url ? (
          <div className="relative bg-black/20">
            <img
              src={card.card_image_url}
              alt={card.card_name}
              className="mx-auto max-h-[60vh] w-auto object-contain"
            />
          </div>
        ) : (
          <div className="flex h-64 items-center justify-center bg-muted text-muted-foreground">
            No image available
          </div>
        )}

        <div className="space-y-3 p-5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold leading-tight">{card.card_name}</h3>
            {card.quantity != null && (
              <Badge variant="secondary" className="shrink-0 tabular-nums">
                ×{card.quantity}
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {card.card_type && (
              <Badge variant="outline" className="text-xs">{card.card_type}</Badge>
            )}
            {card.energy_type && (
              <Badge variant="secondary" className="text-xs">{card.energy_type}</Badge>
            )}
            {card.attribute && (
              <Badge variant="secondary" className="text-xs">{card.attribute}</Badge>
            )}
            {card.rarity && (
              <Badge variant="outline" className="text-xs capitalize">{card.rarity}</Badge>
            )}
            {card.card_set && (
              <Badge variant="outline" className="text-xs">{card.card_set}</Badge>
            )}
            {card.mana_cost && (
              <span className="text-xs text-muted-foreground">Mana: {card.mana_cost}</span>
            )}
          </div>

          {game === "yugioh" && (card.atk != null || card.def != null) && (
            <div className="flex gap-3 text-sm">
              {card.atk != null && <span className="font-medium">ATK <span className="text-primary">{card.atk}</span></span>}
              {card.def != null && <span className="font-medium">DEF <span className="text-primary">{card.def}</span></span>}
              {card.level != null && <span className="font-medium">LV <span className="text-primary">{card.level}</span></span>}
            </div>
          )}

          {card.oracle_text && (
            <p className="text-sm leading-relaxed text-muted-foreground">{card.oracle_text}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CardPreviewDialog;
