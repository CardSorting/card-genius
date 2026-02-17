import { useState, useRef, useCallback } from "react";
import { CollectionCard } from "@/hooks/useCollection";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, DollarSign, Camera, CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import CardHoverPreview from "@/components/CardHoverPreview";

const mtgColorMap: Record<string, string> = {
    W: "bg-amber-100 text-amber-900", U: "bg-blue-500 text-white",
    B: "bg-zinc-800 text-white", R: "bg-red-500 text-white", G: "bg-green-600 text-white",
};

const ygoAttrColors: Record<string, string> = {
    DARK: "bg-purple-700 text-white", LIGHT: "bg-yellow-300 text-yellow-900",
    WATER: "bg-blue-500 text-white", FIRE: "bg-red-500 text-white",
    EARTH: "bg-amber-700 text-white", WIND: "bg-green-500 text-white",
    DIVINE: "bg-yellow-500 text-yellow-900",
};

interface CardTileProps {
    card: CollectionCard;
    game: string;
    onUpdateQuantity: (args: { id: string; quantity: number }) => void;
    onUpdatePrice: (args: { id: string; price: number | null }) => void;
    onPreview: () => void;
    isManageMode?: boolean;
    isSelected?: boolean;
    onToggleSelect?: (id: string) => void;
}

export const CardTile = ({
    card,
    game,
    onUpdateQuantity,
    onUpdatePrice,
    onPreview,
    isManageMode,
    isSelected,
    onToggleSelect,
}: CardTileProps) => {
    const [imgLoaded, setImgLoaded] = useState(false);
    const [editingPrice, setEditingPrice] = useState(false);
    const [priceInput, setPriceInput] = useState(card.user_price?.toString() ?? "");
    const [showUserPhoto, setShowUserPhoto] = useState(false);
    const isRare = card.rarity?.toLowerCase().includes("rare") || card.rarity?.toLowerCase().includes("mythic");
    const longPressTimer = useRef<NodeJS.Timeout | null>(null);

    const startLongPress = useCallback(() => {
        longPressTimer.current = setTimeout(() => {
            if (!isManageMode) {
                onToggleSelect?.(card.id);
                if ("vibrate" in navigator) navigator.vibrate(50);
            }
        }, 500);
    }, [card.id, isManageMode, onToggleSelect]);

    const clearLongPress = useCallback(() => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    }, []);

    const handleClick = (e: React.MouseEvent) => {
        if (isManageMode) {
            e.stopPropagation();
            onToggleSelect?.(card.id);
        } else {
            onPreview();
        }
    };

    return (
        <CardHoverPreview imageUrl={card.card_image_url} cardName={card.card_name}>
            <div
                onClick={handleClick}
                onMouseDown={startLongPress}
                onMouseUp={clearLongPress}
                onMouseLeave={clearLongPress}
                onTouchStart={startLongPress}
                onTouchEnd={clearLongPress}
                className={cn(
                    "group relative flex flex-col overflow-hidden rounded-xl border bg-card transition-all duration-300 hover:shadow-xl active:scale-[0.98] cursor-pointer",
                    isSelected ? "ring-2 ring-primary border-primary shadow-primary/20" : "hover:shadow-primary/10",
                    isRare && "holographic-shine"
                )}
            >
                {isManageMode && (
                    <div className="absolute left-2 top-2 z-30">
                        <div className={cn(
                            "h-5 w-5 rounded-md border-2 transition-all flex items-center justify-center",
                            isSelected ? "bg-primary border-primary shadow-sm" : "bg-background/80 border-muted-foreground/50"
                        )}>
                            {isSelected && <CheckSquare className="h-4 w-4 text-primary-foreground" />}
                        </div>
                    </div>
                )}

                <div className="overflow-hidden">
                    {(showUserPhoto && card.user_photo_url) || card.card_image_url ? (
                        <div className="relative aspect-[2.5/3.5] overflow-hidden bg-muted">
                            {!imgLoaded && <div className="absolute inset-0 animate-pulse bg-muted" />}
                            <img
                                src={(showUserPhoto && card.user_photo_url) ? card.user_photo_url : (card.card_image_url || "")}
                                alt={card.card_name}
                                className={cn(
                                    "h-full w-full object-cover transition-all duration-500 group-hover:scale-110",
                                    imgLoaded ? "opacity-100" : "opacity-0",
                                    isManageMode && isSelected && "brightness-75"
                                )}
                                loading="lazy"
                                onLoad={() => setImgLoaded(true)}
                            />
                            {!isManageMode && (
                                <div className="absolute right-1.5 top-1.5">
                                    <Badge className="bg-background/90 text-foreground backdrop-blur-md text-[10px] font-black shadow-lg tabular-nums px-1.5 py-0.5 border-none">
                                        ×{card.quantity}
                                    </Badge>
                                </div>
                            )}
                            {!isManageMode && card.user_photo_url && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); setShowUserPhoto(!showUserPhoto); setImgLoaded(false); }}
                                    className="absolute left-1.5 top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-background/80 backdrop-blur-md text-foreground shadow-md transition-all hover:bg-background active:scale-90"
                                    title={showUserPhoto ? "Show official image" : "Show your photo"}
                                >
                                    <Camera className="h-3 w-3" />
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="flex aspect-[2.5/3.5] items-center justify-center bg-muted text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">No Image</div>
                    )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-2 space-y-1">
                    <p className="line-clamp-1 text-[11px] font-bold leading-none tracking-tight sm:text-xs">
                        {card.card_name}
                    </p>

                    {!isManageMode && (
                        <div className="flex items-center gap-1">
                            {editingPrice ? (
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={priceInput}
                                    onChange={(e) => setPriceInput(e.target.value)}
                                    onBlur={() => {
                                        const val = parseFloat(priceInput);
                                        onUpdatePrice({ id: card.id, price: isNaN(val) ? null : val });
                                        setEditingPrice(false);
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                                        if (e.key === "Escape") { setPriceInput(card.user_price?.toString() ?? ""); setEditingPrice(false); }
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    autoFocus
                                    className="w-full h-5 text-[10px] font-bold bg-muted/50 border border-primary/30 rounded px-1 focus:outline-none focus:ring-1 focus:ring-primary/50"
                                    placeholder="0.00"
                                />
                            ) : (
                                <button
                                    onClick={(e) => { e.stopPropagation(); setEditingPrice(true); setPriceInput(card.user_price?.toString() ?? ""); }}
                                    className={cn(
                                        "flex items-center gap-0.5 text-[10px] font-bold transition-colors rounded px-1 py-0.5 -ml-1",
                                        card.user_price != null
                                            ? "text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
                                            : "text-muted-foreground/50 hover:bg-muted/50 hover:text-muted-foreground"
                                    )}
                                    title="Set price"
                                >
                                    <DollarSign className="h-2.5 w-2.5" />
                                    {card.user_price != null ? card.user_price.toFixed(2) : "Set price"}
                                </button>
                            )}
                        </div>
                    )}

                    <div className="flex items-center justify-between gap-1 mt-auto">
                        <div className="flex-1 min-w-0">
                            {game === "mtg" && card.color_identity && card.color_identity.length > 0 && (
                                <div className="flex gap-0.5">
                                    {card.color_identity.map((c) => (
                                        <span key={c} className={cn("inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-[7px] font-black shadow-sm", mtgColorMap[c] || "bg-muted")}>{c}</span>
                                    ))}
                                </div>
                            )}
                            {game === "mtg" && (!card.color_identity || card.color_identity.length === 0) && (
                                <Badge variant="secondary" className="text-[8px] px-1.5 py-0 font-bold">C</Badge>
                            )}
                            {game === "yugioh" && card.attribute && (
                                <Badge variant="secondary" className={cn("text-[8px] px-1.5 py-0 font-bold uppercase border-none text-white shadow-sm", ygoAttrColors[card.attribute] || "")}>
                                    {card.attribute}
                                </Badge>
                            )}
                        </div>

                        {!isManageMode && (
                            <div className="flex items-center bg-muted/50 rounded-lg overflow-hidden border border-border/50">
                                <button
                                    onClick={(e) => { e.stopPropagation(); onUpdateQuantity({ id: card.id, quantity: card.quantity - 1 }); }}
                                    className="p-1.25 text-muted-foreground transition-all hover:bg-destructive hover:text-destructive-foreground active:scale-90 touch-manipulation"
                                    title="Decrease quantity"
                                >
                                    <Minus className="h-3 w-3" />
                                </button>
                                <span className="min-w-[1rem] text-center text-[10px] font-black tabular-nums text-foreground">{card.quantity}</span>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onUpdateQuantity({ id: card.id, quantity: card.quantity + 1 }); }}
                                    className="p-1.25 text-muted-foreground transition-all hover:bg-primary hover:text-primary-foreground active:scale-90 touch-manipulation"
                                    title="Increase quantity"
                                >
                                    <Plus className="h-3 w-3" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </CardHoverPreview>
    );
};
