import { CollectionCard } from "@/hooks/useCollection";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter } from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Calendar, Sword, Shield, Star, Heart } from "lucide-react";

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
            <DrawerContent className="max-h-[85vh]">
                <DrawerHeader className="text-left pb-2">
                    <div className="flex items-start justify-between">
                        <div>
                            <DrawerTitle className="text-xl font-black">{card.card_name}</DrawerTitle>
                            <DrawerDescription className="text-primary font-bold text-[10px] uppercase tracking-wider mt-0.5">
                                {card.card_set} • {card.rarity || card.card_type}
                            </DrawerDescription>
                        </div>
                        <Badge variant="secondary" className="font-black text-xs tabular-nums">×{card.quantity}</Badge>
                    </div>
                </DrawerHeader>

                <div className="px-4 pb-8 overflow-y-auto">
                    <div className="flex flex-col gap-6">
                        {/* Card Image */}
                        <div className="relative aspect-[2.5/3.5] w-48 mx-auto perspective-1000">
                            {card.card_image_url ? (
                                <img
                                    src={card.card_image_url}
                                    alt={card.card_name}
                                    className="rounded-[4.5%] shadow-xl"
                                />
                            ) : (
                                <div className="w-full h-full bg-muted rounded-xl flex items-center justify-center text-xs font-bold uppercase">No Image</div>
                            )}
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-3 gap-2">
                            {game === "yugioh" && (
                                <>
                                    <div className="bg-muted/50 p-2 rounded-xl flex flex-col items-center justify-center border border-border/50">
                                        <Sword className="h-3 w-3 mb-1 text-red-500" />
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase">ATK</span>
                                        <span className="text-sm font-black">{card.atk ?? "?"}</span>
                                    </div>
                                    <div className="bg-muted/50 p-2 rounded-xl flex flex-col items-center justify-center border border-border/50">
                                        <Shield className="h-3 w-3 mb-1 text-blue-500" />
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase">DEF</span>
                                        <span className="text-sm font-black">{card.def ?? "?"}</span>
                                    </div>
                                    <div className="bg-muted/50 p-2 rounded-xl flex flex-col items-center justify-center border border-border/50">
                                        <Star className="h-3 w-3 mb-1 text-yellow-500" />
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase">LVL</span>
                                        <span className="text-sm font-black">{card.level ?? "?"}</span>
                                    </div>
                                </>
                            )}
                            {game === "mtg" && (
                                <>
                                    <div className="bg-muted/50 p-2 rounded-xl flex flex-col items-center justify-center border border-border/50">
                                        <Sword className="h-3 w-3 mb-1 text-red-500" />
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase">PWR</span>
                                        <span className="text-sm font-black">{card.power ?? "?"}</span>
                                    </div>
                                    <div className="bg-muted/50 p-2 rounded-xl flex flex-col items-center justify-center border border-border/50">
                                        <Shield className="h-3 w-3 mb-1 text-blue-500" />
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase">TGH</span>
                                        <span className="text-sm font-black">{card.toughness ?? "?"}</span>
                                    </div>
                                    <div className="bg-muted/50 p-2 rounded-xl flex flex-col items-center justify-center border border-border/50">
                                        <Star className="h-3 w-3 mb-1 text-purple-500" />
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase">CMC</span>
                                        <span className="text-sm font-black">{card.cmc ?? "?"}</span>
                                    </div>
                                </>
                            )}
                            {game === "pokemon" && card.hp && (
                                <div className="bg-muted/50 p-2 rounded-xl flex flex-col items-center justify-center border border-border/50 col-span-3">
                                    <Heart className="h-3 w-3 mb-1 text-red-500" />
                                    <span className="text-[10px] font-bold text-muted-foreground uppercase">HP</span>
                                    <span className="text-lg font-black">{card.hp}</span>
                                </div>
                            )}
                        </div>

                        {/* Oracle Text */}
                        {card.oracle_text && (
                            <div className="space-y-1.5">
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Effect / Oracle Text</p>
                                <div className="bg-muted/30 p-4 rounded-2xl border border-border/50">
                                    <p className="text-xs leading-relaxed font-medium whitespace-pre-wrap">{card.oracle_text}</p>
                                </div>
                            </div>
                        )}

                        {/* Flavor Text */}
                        {card.flavor_text && (
                            <div className="space-y-1.5 opacity-80 italic">
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Flavor Text</p>
                                <p className="text-xs leading-relaxed pl-3 border-l-2 border-muted">{card.flavor_text}</p>
                            </div>
                        )}

                        {/* Metadata Footer */}
                        <div className="flex items-center gap-4 text-[10px] font-medium text-muted-foreground border-t pt-4">
                            <div className="flex items-center gap-1.5">
                                <Calendar className="h-3 w-3" />
                                <span>Added Today</span>
                            </div>
                            <div>#{card.card_number || "---"}</div>
                            <div className="flex-1" />
                            <div className="font-bold text-primary uppercase">{card.game}</div>
                        </div>
                    </div>
                </div>
            </DrawerContent>
        </Drawer>
    );
};

export default CardPreviewDrawer;
