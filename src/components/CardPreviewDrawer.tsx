import { CollectionCard } from "@/hooks/useCollection";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { DollarSign, ShieldAlert, Zap, Globe } from "lucide-react";
import PriceMetric from "@/components/ui/price-metric";

interface CardPreviewDrawerProps {
    card: CollectionCard | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    game: string;
}

const CardPreviewDrawer = ({ card, open, onOpenChange, game }: CardPreviewDrawerProps) => {
    if (!card) return null;

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent className="max-h-[95vh] rounded-t-[3rem] border-t-red-600/30 bg-card/90 backdrop-blur-3xl overflow-hidden shadow-[0_-20px_50px_rgba(220,38,38,0.1)]">
                <div className="mx-auto mt-4 h-1.5 w-12 rounded-full bg-red-600/20" />

                <DrawerHeader className="text-left px-8 pt-8 pb-4">
                    <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                            <Badge className="bg-red-600/10 text-red-600 text-[10px] font-black uppercase tracking-[0.2em] px-2 border-none">
                                Institutional Record
                            </Badge>
                            <DrawerTitle className="text-3xl font-black uppercase tracking-tight leading-[0.9] italic">{card.card_name}</DrawerTitle>
                            <DrawerDescription className="flex items-center gap-2 text-red-600/60 font-black text-[10px] uppercase tracking-[0.2em] mt-2">
                                <Globe className="h-3 w-3" />
                                {card.card_set}
                            </DrawerDescription>
                        </div>
                        <div className="flex flex-col items-center justify-center h-14 w-14 shrink-0 rounded-2xl bg-red-600 text-white shadow-lg shadow-red-600/30">
                            <span className="text-[10px] font-black opacity-70">UNIT</span>
                            <span className="text-xl font-black leading-none">{card.quantity}</span>
                        </div>
                    </div>
                </DrawerHeader>

                <div className="px-8 pb-12 overflow-y-auto custom-scrollbar">
                    <div className="flex flex-col gap-8">
                        {/* Card Image */}
                        <div className="relative group perspective-1000 mx-auto w-full max-w-[240px]">
                            <div className="absolute inset-0 bg-red-600/10 blur-[60px] rounded-full scale-110 opacity-50" />
                            {card.card_image_url ? (
                                <img
                                    src={card.card_image_url}
                                    alt={card.card_name}
                                    className="relative z-10 rounded-[4.5%] shadow-2xl transition-transform duration-500 active:scale-95"
                                />
                            ) : (
                                <div className="relative z-10 aspect-[2.5/3.5] bg-red-600/5 rounded-[2rem] border border-dashed border-red-600/30 flex items-center justify-center text-[10px] font-black uppercase tracking-[0.2em] text-red-600/40 italic">Signal Lost</div>
                            )}
                        </div>

                        {/* Asset Value Section */}
                        <div className="grid grid-cols-2 gap-4 p-6 rounded-[2.5rem] border border-red-600/20 bg-red-600/[0.03] backdrop-blur-md">
                            <PriceMetric
                                value={card.user_price ?? 0}
                                label="Extraction"
                                trend="stable"
                                size="md"
                            />
                            <PriceMetric
                                value={0} // Mocking market intel for now
                                label="Market Intel"
                                trend="up"
                                size="md"
                                className="border-l border-red-600/10 pl-6"
                            />
                        </div>

                        {/* Game Specific Stats if applicable */}
                        {(card.atk != null || card.def != null || card.level != null || card.power || card.toughness || card.hp) && (
                            <div className="grid grid-cols-3 gap-3">
                                {game === "yugioh" && (
                                    <>
                                        {card.atk != null && <StatItem label="ATK" value={card.atk} color="text-red-500" />}
                                        {card.def != null && <StatItem label="DEF" value={card.def} color="text-blue-500" />}
                                        {card.level != null && <StatItem label="LVL" value={card.level} color="text-orange-500" />}
                                    </>
                                )}
                                {game === "mtg" && (
                                    <>
                                        {card.power != null && <StatItem label="PWR" value={card.power} color="text-red-500" />}
                                        {card.toughness != null && <StatItem label="TGH" value={card.toughness} color="text-blue-500" />}
                                        {card.cmc != null && <StatItem label="CMC" value={card.cmc} color="text-purple-500" />}
                                    </>
                                )}
                                {game === "pokemon" && card.hp && (
                                    <StatItem label="HP" value={card.hp} color="text-red-500" className="col-span-3" />
                                )}
                            </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                            {card.rarity && (
                                <Badge className="bg-white/5 text-foreground text-[10px] font-black uppercase tracking-widest px-3 py-1 border border-white/10 rounded-full">
                                    {card.rarity}
                                </Badge>
                            )}
                            {card.card_type && (
                                <Badge className="bg-red-600/10 text-red-600 text-[10px] font-black uppercase tracking-widest px-3 py-1 border border-red-600/20 rounded-full">
                                    {card.card_type}
                                </Badge>
                            )}
                        </div>

                        {/* Oracle Text */}
                        {card.oracle_text && (
                            <div className="space-y-3 p-5 rounded-[2rem] bg-white/5 border border-white/5">
                                <span className="text-[10px] uppercase text-red-600 font-black tracking-[0.2em] flex items-center gap-2">
                                    <Zap className="h-3 w-3" />
                                    Neural Logics
                                </span>
                                <p className="text-sm leading-relaxed text-muted-foreground font-medium">{card.oracle_text}</p>
                            </div>
                        )}

                        {/* Flavor Text */}
                        {card.flavor_text && (
                            <div className="opacity-50 italic px-4">
                                <p className="text-[11px] leading-relaxed text-muted-foreground">{card.flavor_text}</p>
                            </div>
                        )}

                        {/* Footer Notification */}
                        <div className="flex items-center justify-between p-4 rounded-2xl bg-red-600/5 border border-red-600/10 mt-4">
                            <div className="flex items-center gap-3">
                                <div className="h-2 w-2 rounded-full bg-red-600 animate-pulse" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Neural Lock</span>
                            </div>
                            <ShieldAlert className="h-4 w-4 text-red-600 opacity-50" />
                        </div>
                    </div>
                </div>
            </DrawerContent>
        </Drawer>
    );
};

const StatItem = ({ label, value, color, className }: { label: string; value: string | number; color: string; className?: string }) => (
    <div className={cn("bg-red-600/[0.03] p-3 rounded-2xl flex flex-col items-center justify-center border border-red-600/10 shadow-sm", className)}>
        <span className={cn("text-[8px] font-black uppercase tracking-widest opacity-60 mb-0.5", color)}>{label}</span>
        <span className="text-sm font-black italic uppercase">{value}</span>
    </div>
);

export default CardPreviewDrawer;
