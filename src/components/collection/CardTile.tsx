import { useState, useRef, useCallback } from "react";
import { CollectionCard } from "@/hooks/useCollection";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, Camera, CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import PriceMetric from "@/components/ui/price-metric";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";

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

    const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
        if (Capacitor.isNativePlatform()) {
            await Haptics.impact({ style });
        }
    };

    const startLongPress = useCallback(() => {
        longPressTimer.current = setTimeout(() => {
            if (!isManageMode) {
                onToggleSelect?.(card.id);
                triggerHaptic(ImpactStyle.Medium);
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
            triggerHaptic(ImpactStyle.Light);
        } else {
            triggerHaptic(ImpactStyle.Light);
            onPreview();
        }
    };

    const handlePriceSubmit = () => {
        const val = parseFloat(priceInput);
        onUpdatePrice({ id: card.id, price: isNaN(val) ? null : val });
        setEditingPrice(false);
        triggerHaptic(ImpactStyle.Medium);
    };

    const handleUpdateQuantity = (e: React.MouseEvent, newQty: number) => {
        e.stopPropagation();
        onUpdateQuantity({ id: card.id, quantity: Math.max(0, newQty) });
        triggerHaptic(ImpactStyle.Light);
    };

    return (
        <div
            onClick={handleClick}
            onMouseDown={startLongPress}
            onMouseUp={clearLongPress}
            onMouseLeave={clearLongPress}
            onTouchStart={startLongPress}
            onTouchEnd={clearLongPress}
            className={cn(
                "group relative flex flex-col overflow-hidden rounded-[2rem] border bg-card/40 backdrop-blur-sm transition-all duration-500 hover:shadow-2xl active:scale-[0.96] cursor-pointer",
                isSelected ? "ring-2 ring-primary border-primary shadow-primary/20" : "hover:shadow-primary/10 border-white/5 shadow-sm",
                isRare && "holographic-shine",
                isPremium && "border-amber-500/30 bg-amber-500/[0.02] shadow-[0_0_30px_-12px_rgba(245,158,11,0.2)]"
            )}
        >
                {isManageMode && (
                    <div className="absolute left-4 top-4 z-30">
                        <div className={cn(
                            "h-7 w-7 rounded-xl border-2 transition-all flex items-center justify-center",
                            isSelected ? "bg-primary border-primary shadow-lg shadow-primary/40" : "bg-black/20 backdrop-blur-md border-white/30"
                        )}>
                            {isSelected && <CheckSquare className="h-4 w-4 text-primary-foreground" />}
                        </div>
                    </div>
                )}

                <div className="overflow-hidden">
                    {(showUserPhoto && card.user_photo_url) || card.card_image_url ? (
                        <div className="relative aspect-[2.5/3.5] overflow-hidden bg-muted/20">
                            {!imgLoaded && <div className="absolute inset-0 animate-pulse bg-muted/40" />}
                            {card.needs_identification && (
                                <div className="absolute top-2 left-2 z-30">
                                    <Badge className="bg-amber-500 text-black font-black uppercase text-[8px] tracking-[0.2em] py-1 px-2 rounded-xl shadow-2xl border-none animate-pulse">
                                        Needs ID
                                    </Badge>
                                </div>
                            )}
                            <img
                                src={(showUserPhoto && card.user_photo_url) ? card.user_photo_url : (card.card_image_url || "")}
                                alt={card.card_name}
                                className={cn(
                                    "h-full w-full object-cover transition-all duration-1000 group-hover:scale-110",
                                    imgLoaded ? "opacity-100" : "opacity-0",
                                    isManageMode && isSelected && "brightness-50 grayscale-[0.5]"
                                )}
                                loading="lazy"
                                onLoad={() => setImgLoaded(true)}
                            />
                            {!isManageMode && (
                                <div className="absolute right-3 top-3">
                                    <Badge className="bg-black/60 text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1 border border-white/10 shadow-xl backdrop-blur-md">
                                        ×{card.quantity}
                                    </Badge>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40" />
                        </div>
                    ) : (
                        <div className="flex aspect-[2.5/3.5] items-center justify-center bg-muted/20 text-[10px] text-muted-foreground/60 font-black uppercase tracking-widest italic">Signal Lost</div>
                    )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                    <p className="line-clamp-1 text-[13px] font-black tracking-tight leading-none group-hover:text-primary transition-colors">
                        {card.card_name}
                    </p>

                    <div className="flex items-center justify-between gap-2">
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
                                        className="w-full h-8 text-[11px] font-black uppercase bg-muted/40 border border-white/10 rounded-xl px-3 focus:outline-none focus:ring-1 focus:ring-primary/50 tabular-nums"
                                        placeholder="0.00"
                                    />
                                ) : (
                                    <PriceMetric
                                        value={card.user_price}
                                        size="sm"
                                        label="Market"
                                        isInteractive
                                        onClick={(e) => { e?.stopPropagation(); setEditingPrice(true); setPriceInput(card.user_price?.toString() ?? ""); triggerHaptic(); }}
                                    />
                                )}
                            </div>
                        )}

                        <div className="flex items-center gap-1.5 shrink-0">
                            {game === "mtg" && card.color_identity && card.color_identity.length > 0 && (
                                <div className="flex -space-x-1.5">
                                    {card.color_identity.map((c) => (
                                        <span key={c} className={cn("inline-flex h-4.5 w-4.5 items-center justify-center rounded-full text-[8px] font-black border-2 border-card shadow-lg", mtgColorMap[c] || "bg-muted")}>{c}</span>
                                    ))}
                                </div>
                            )}
                            {game === "yugioh" && card.attribute && (
                                <Badge variant="secondary" className={cn("text-[8px] px-2 py-0.5 font-black uppercase border-none text-white shadow-lg", ygoAttrColors[card.attribute] || "")}>
                                    {card.attribute}
                                </Badge>
                            )}
                        </div>
                    </div>

                    {!isManageMode && (
                        <div className="flex items-center justify-center bg-muted/20 rounded-[1.2rem] overflow-hidden border border-white/5 mt-1 transition-all group-hover:border-primary/20 shadow-inner">
                            <button
                                onClick={(e) => handleUpdateQuantity(e, card.quantity - 1)}
                                className="flex-1 flex justify-center py-2.5 text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary active:bg-primary/20 touch-manipulation"
                            >
                                <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-4 text-[12px] font-black tabular-nums text-foreground border-x border-white/5 tracking-tighter">{card.quantity}</span>
                            <button
                                onClick={(e) => handleUpdateQuantity(e, card.quantity + 1)}
                                className="flex-1 flex justify-center py-2.5 text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary active:bg-primary/20 touch-manipulation"
                            >
                                <Plus className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
    );
};
