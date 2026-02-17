import { useState, useRef, useCallback } from "react";
import { CollectionCard } from "@/hooks/useCollection";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, Camera, CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import CardHoverPreview from "@/components/CardHoverPreview";
import PriceMetric from "@/components/ui/price-metric";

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
    const isPremium = card.user_price != null && card.user_price >= 50;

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

    const handlePriceSubmit = () => {
        const val = parseFloat(priceInput);
        onUpdatePrice({ id: card.id, price: isNaN(val) ? null : val });
        setEditingPrice(false);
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
                    "group relative flex flex-col overflow-hidden rounded-2xl border bg-card/50 backdrop-blur-sm transition-all duration-500 hover:shadow-2xl active:scale-[0.98] cursor-pointer",
                    isSelected ? "ring-2 ring-red-600 border-red-600 shadow-red-600/20" : "hover:shadow-red-600/10 border-border/40",
                    isRare && "holographic-shine",
                    isPremium && "border-red-600/30 bg-red-600/[0.02] shadow-[0_0_30px_-12px_rgba(220,38,38,0.2)]"
                )}
            >
                {isManageMode && (
                    <div className="absolute left-3 top-3 z-30">
                        <div className={cn(
                            "h-6 w-6 rounded-lg border-2 transition-all flex items-center justify-center",
                            isSelected ? "bg-red-600 border-red-600 shadow-lg shadow-red-600/40" : "bg-background/80 border-muted-foreground/50 shadow-sm"
                        )}>
                            {isSelected && <CheckSquare className="h-4 w-4 text-white" />}
                        </div>
                    </div>
                )}

                <div className="overflow-hidden">
                    {(showUserPhoto && card.user_photo_url) || card.card_image_url ? (
                        <div className="relative aspect-[2.5/3.5] overflow-hidden bg-muted/20">
                            {!imgLoaded && <div className="absolute inset-0 animate-pulse bg-muted" />}
                            <img
                                src={(showUserPhoto && card.user_photo_url) ? card.user_photo_url : (card.card_image_url || "")}
                                alt={card.card_name}
                                className={cn(
                                    "h-full w-full object-cover transition-all duration-700 group-hover:scale-110",
                                    imgLoaded ? "opacity-100" : "opacity-0",
                                    isManageMode && isSelected && "brightness-75"
                                )}
                                loading="lazy"
                                onLoad={() => setImgLoaded(true)}
                            />
                            {!isManageMode && (
                                <div className="absolute right-2 top-2">
                                    <Badge className="bg-red-600 text-white text-[10px] font-black uppercase tracking-widest px-2 py-0.5 border-none shadow-lg">
                                        ×{card.quantity}
                                    </Badge>
                                </div>
                            )}
                            {!isManageMode && card.user_photo_url && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); setShowUserPhoto(!showUserPhoto); setImgLoaded(false); }}
                                    className="absolute left-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-background/80 backdrop-blur-md text-foreground shadow-md transition-all hover:bg-background hover:scale-110 active:scale-90"
                                    title={showUserPhoto ? "Show official image" : "Show your photo"}
                                >
                                    <Camera className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="flex aspect-[2.5/3.5] items-center justify-center bg-muted/20 text-[10px] text-muted-foreground/60 font-black uppercase tracking-widest italic">Signal Lost</div>
                    )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-3 space-y-2">
                    <p className="line-clamp-1 text-xs font-black uppercase tracking-tighter leading-none group-hover:text-red-600 transition-colors">
                        {card.card_name}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-1">
                        {!isManageMode && (
                            <div className="flex-1">
                                {editingPrice ? (
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={priceInput}
                                        onChange={(e) => setPriceInput(e.target.value)}
                                        onBlur={handlePriceSubmit}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") handlePriceSubmit();
                                            if (e.key === "Escape") { setPriceInput(card.user_price?.toString() ?? ""); setEditingPrice(false); }
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        autoFocus
                                        className="w-full h-7 text-[10px] font-black uppercase bg-background/50 border border-red-600/30 rounded-lg px-2 focus:outline-none focus:ring-1 focus:ring-red-600/50 tabular-nums"
                                        placeholder="0.00"
                                    />
                                ) : (
                                    <PriceMetric
                                        value={card.user_price}
                                        size="sm"
                                        label="Extraction"
                                        isInteractive
                                        onClick={(e) => { e?.stopPropagation(); setEditingPrice(true); setPriceInput(card.user_price?.toString() ?? ""); }}
                                    />
                                )}
                            </div>
                        )}

                        <div className="flex items-center gap-1.5 shrink-0">
                            {game === "mtg" && card.color_identity && card.color_identity.length > 0 && (
                                <div className="flex -space-x-1">
                                    {card.color_identity.map((c) => (
                                        <span key={c} className={cn("inline-flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-black border border-background shadow-lg", mtgColorMap[c] || "bg-muted")}>{c}</span>
                                    ))}
                                </div>
                            )}
                            {game === "yugioh" && card.attribute && (
                                <Badge variant="secondary" className={cn("text-[9px] px-2 py-0 font-black uppercase border-none text-white shadow-lg", ygoAttrColors[card.attribute] || "")}>
                                    {card.attribute}
                                </Badge>
                            )}
                        </div>
                    </div>

                    {!isManageMode && (
                        <div className="flex items-center justify-center bg-muted/30 rounded-xl overflow-hidden border border-border/20 mt-1 transition-colors hover:border-red-600/20">
                            <button
                                onClick={(e) => { e.stopPropagation(); onUpdateQuantity({ id: card.id, quantity: card.quantity - 1 }); }}
                                className="flex-1 flex justify-center py-2 text-muted-foreground transition-all hover:bg-red-600/10 hover:text-red-600 active:bg-red-600/20 touch-manipulation"
                            >
                                <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-3 text-[11px] font-black tabular-nums text-foreground border-x border-border/10 tracking-widest">{card.quantity}</span>
                            <button
                                onClick={(e) => { e.stopPropagation(); onUpdateQuantity({ id: card.id, quantity: card.quantity + 1 }); }}
                                className="flex-1 flex justify-center py-2 text-muted-foreground transition-all hover:bg-red-600/10 hover:text-red-600 active:bg-red-600/20 touch-manipulation"
                            >
                                <Plus className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </CardHoverPreview>
    );
};
