import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, X } from "lucide-react";

interface CardHoverImageProps {
    cardName: string;
    children: React.ReactNode;
}

const cardImageCache: Record<string, string> = {};

export const CardPreviewClick = ({ cardName, children }: CardHoverImageProps) => {
    const [imageUrl, setImageUrl] = useState<string | null>(cardImageCache[cardName] || null);
    const [loading, setLoading] = useState(!cardImageCache[cardName]);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (imageUrl || !open) return;

        const fetchCardImage = async () => {
            setLoading(true);
            try {
                const res = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?name=${encodeURIComponent(cardName)}`);
                if (res.ok) {
                    const data = await res.json();
                    const img = data.data?.[0]?.card_images?.[0]?.image_url || null;
                    if (img) {
                        cardImageCache[cardName] = img;
                        setImageUrl(img);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch card image:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCardImage();
    }, [cardName, imageUrl, open]);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button 
                    className="cursor-zoom-in text-left transition-all hover:text-primary hover:scale-[1.02] active:scale-95 outline-none"
                    onClick={(e) => {
                        e.stopPropagation();
                    }}
                >
                    {children}
                </button>
            </DialogTrigger>
            <DialogContent className="max-w-[400px] border-none bg-transparent p-0 shadow-none outline-none sm:max-w-[450px]">
                <div className="relative group perspective-1000">
                    {/* Glassmorphism Background Card */}
                    <div className="relative aspect-[2.5/3.5] overflow-hidden rounded-[2rem] bg-card/40 backdrop-blur-2xl border border-white/10 shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] transition-all duration-500 group-hover:shadow-primary/20">
                        {loading ? (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-4">
                                <div className="relative">
                                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                                    <div className="absolute inset-0 blur-xl bg-primary/20 animate-pulse" />
                                </div>
                                <p className="text-xs font-black uppercase tracking-[0.2em] text-primary/50">Fetching Intel...</p>
                            </div>
                        ) : imageUrl ? (
                            <div className="relative h-full w-full p-4">
                                <img
                                    src={imageUrl}
                                    alt={cardName}
                                    className="h-full w-full object-contain animate-in fade-in zoom-in-95 duration-500 ease-out"
                                />
                                {/* Glossy Overlay Effect */}
                                <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-white/5 via-transparent to-transparent opacity-30" />
                            </div>
                        ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center text-center p-8">
                                <div className="mb-4 h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                                    <X className="h-6 w-6 text-destructive" />
                                </div>
                                <p className="text-sm font-bold text-foreground">Visual Data Missing</p>
                                <p className="mt-2 text-xs text-muted-foreground italic">"{cardName}" could not be retrieved from the database.</p>
                            </div>
                        )}
                    </div>

                    {/* Decorative Elements */}
                    <div className="absolute -inset-4 -z-10 bg-primary/10 blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    
                    {/* Floating Info Badge */}
                    {!loading && imageUrl && (
                        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-[0.2em] shadow-xl animate-in slide-in-from-top-2 duration-500">
                            {cardName}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};
