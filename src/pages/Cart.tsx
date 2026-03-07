import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { useLogistics } from "@/hooks/useLogistics";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import SeoHead from "@/components/SeoHead";
import { Button } from "@/components/ui/button";
import {
    Trash2,
    ArrowRight,
    ShoppingBag,
    Zap,
    Rotate3d,
    ShieldCheck,
    Truck
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useMemo } from "react";
import { Clock } from "lucide-react";

const Cart = () => {
    const { items, savedItems, removeItem, updateQuantity, total, count, clearCart, moveToSaved, moveToCart, removeSavedItem } = useCart();
    const { getForgeLoad } = useLogistics();
    const navigate = useNavigate();
    const [promoCode, setPromoCode] = useState("");
    const [isPromoApplied, setIsPromoApplied] = useState(false);
    const [promoError, setPromoError] = useState("");

    // Reservation Protocol State
    const [timeLeft, setTimeLeft] = useState(900); // 15 minutes
    const forgeLoad = useMemo(() => getForgeLoad(), [getForgeLoad]);

    useEffect(() => {
        if (items.length === 0) return;
        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [items.length]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    const applyPromo = () => {
        if (promoCode.toUpperCase() === "NEXUS10") {
            setIsPromoApplied(true);
            setPromoError("");
        } else {
            setIsPromoApplied(false);
            setPromoError("Invalid cipher code.");
        }
    };

    const removePromo = () => {
        setIsPromoApplied(false);
        setPromoCode("");
    };

    const taxRate = 0.0825;
    const discount = isPromoApplied ? (total * 0.10) : 0;
    const subtotalAfterDiscount = total - discount;
    const tax = subtotalAfterDiscount * taxRate;
    const grandTotal = subtotalAfterDiscount + tax;

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <SeoHead
                title="Your Cart | PlayMoreTCG"
                description="Review your custom playmat designs and TCG card selections before checkout."
            />
            <PublicNavbar />

            <main className="flex-1 container py-12 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest mb-4">
                                <Zap className="h-3 w-3" />
                                Secure Checkout Interface
                            </div>
                            <div className="flex items-center gap-6">
                                <h1 className="text-4xl sm:text-6xl font-black tracking-tighter uppercase italic leading-none">
                                    Review your <span className="text-primary">Manifest</span>
                                </h1>
                                {items.length > 0 && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={clearCart}
                                        className="h-10 px-4 rounded-xl border-red-500/20 text-red-500 hover:bg-red-500/10 hover:border-red-500/30 text-[10px] font-black uppercase tracking-widest"
                                    >
                                        <Trash2 className="h-3 w-3 mr-2" />
                                        Clear Manifest
                                    </Button>
                                )}
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-medium text-muted-foreground/60 uppercase tracking-widest mb-2">
                                {count} {count === 1 ? 'Item' : 'Items'} Ready for Fulfillment
                            </p>
                            {items.length > 0 && (
                                <div className="flex items-center justify-end gap-2 text-primary animate-pulse">
                                    <Clock className="h-3.5 w-3.5" />
                                    <span className="text-[10px] font-black uppercase tracking-widest italic">Slot Reservation: {formatTime(timeLeft)}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {items.length === 0 ? (
                        <div className="py-24 text-center border-2 border-dashed border-white/5 rounded-[3rem] bg-muted/5 animate-in fade-in slide-in-from-bottom-8 duration-700">
                            <div className="relative inline-block mb-6 group">
                                <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                                <ShoppingBag className="h-16 w-16 text-muted-foreground/20 relative z-10 group-hover:text-primary/50 group-hover:scale-110 group-hover:-rotate-12 transition-all duration-500" />
                            </div>
                            <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Manifest is Empty</h2>
                            <p className="text-muted-foreground mb-8">You haven't added any custom designs or cards yet.</p>
                            <Link to="/custom-playmat">
                                <Button className="h-12 px-8 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all hover:scale-105 active:scale-95">
                                    Start Customizing
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="grid lg:grid-cols-12 gap-12 items-start">
                            {/* Items List */}
                            <div className="lg:col-span-8 space-y-4">
                                {items.map((item, index) => (
                                    <Card
                                        key={item.id}
                                        className="bg-white/5 border-white/10 rounded-[2rem] overflow-hidden group hover:bg-white/[0.08] transition-all duration-500 animate-in fade-in slide-in-from-left-8"
                                        style={{ animationFillMode: 'both', animationDelay: `${index * 150}ms` }}
                                    >
                                        <CardContent className="p-6">
                                            <div className="flex flex-col sm:flex-row gap-6">
                                                {/* Mini Preview */}
                                                <div className="relative aspect-[24/14] w-full sm:w-48 bg-black/40 rounded-2xl overflow-hidden border border-white/10 shadow-2xl group-hover:scale-[1.05] transition-transform duration-700">
                                                    {item.image ? (
                                                        <>
                                                            <img
                                                                src={item.image}
                                                                alt={item.name}
                                                                className="w-full h-full object-cover opacity-80"
                                                                style={{
                                                                    filter: item.options ? `brightness(${item.options.brightness}%) contrast(${item.options.contrast}%)` : 'none'
                                                                }}
                                                            />
                                                            {item.type === "playmat" && (
                                                                <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent pointer-events-none" />
                                                            )}
                                                        </>
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-white/10 uppercase font-black text-[10px]">No Image</div>
                                                    )}
                                                </div>

                                                <div className="flex-1 space-y-4">
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <Badge className="bg-primary/20 text-primary border-primary/20 text-[8px] font-black uppercase tracking-widest">
                                                                    {item.type === "playmat" ? "Handcrafted Playmat" : "Card Listing"}
                                                                </Badge>
                                                                {item.options?.dpi && item.options.dpi >= 300 && (
                                                                    <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-green-500/30 text-green-500">HD Print</Badge>
                                                                )}
                                                            </div>
                                                            <h3 className="text-xl font-black uppercase tracking-tight italic">{item.name}</h3>
                                                        </div>
                                                        <div className="text-right flex flex-col items-end gap-2">
                                                            <p className="text-xl font-black tracking-tighter italic leading-none">${(item.price * item.quantity).toFixed(2)}</p>

                                                            <div className="flex items-center gap-2 bg-black/40 rounded-lg p-1 border border-white/5">
                                                                <button
                                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                                    className="w-6 h-6 flex items-center justify-center rounded-md bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                                    disabled={item.quantity <= 1}
                                                                >
                                                                    -
                                                                </button>
                                                                <span className="text-[10px] font-black w-4 text-center">{item.quantity}</span>
                                                                <button
                                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                                    className="w-6 h-6 flex items-center justify-center rounded-md bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
                                                                >
                                                                    +
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {item.type === "playmat" && item.options && (
                                                        <div className="flex flex-wrap gap-2">
                                                            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground bg-white/5 px-2 py-0.5 rounded border border-white/5 italic">
                                                                {item.options.texture} weave
                                                            </span>
                                                            {item.options.stitching && (
                                                                <span className="text-[9px] font-black uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">Stitched</span>
                                                            )}
                                                            {item.options.premiumRubber && (
                                                                <span className="text-[9px] font-black uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">4mm Pro-Base</span>
                                                            )}
                                                        </div>
                                                    )}

                                                    {/* Urgency Indicator */}
                                                    <div className="flex items-center gap-2 mt-2">
                                                        <div className={cn("h-2 w-2 rounded-full animate-pulse", item.type === 'playmat' ? "bg-primary" : "bg-yellow-500")} />
                                                        <span className={cn("text-[10px] font-black uppercase tracking-widest italic", item.type === 'playmat' ? "text-primary/70" : "text-yellow-500/80")}>
                                                            {item.type === 'playmat' ? `Forge Slot: Queue position #${Math.floor(Math.random() * 50) + 10}` : `Only ${Math.floor(Math.random() * 3) + 1} remaining in Stock`}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center justify-between pt-2 border-t border-white/5">
                                                        <div className="flex gap-4">
                                                            {item.type === "playmat" ? (
                                                                <button
                                                                    onClick={() => navigate(`/custom-playmat?edit=${item.id}`)}
                                                                    className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-colors italic"
                                                                >
                                                                    Edit Build
                                                                </button>
                                                            ) : (
                                                                <div className="flex items-center gap-1.5 opacity-40 cursor-not-allowed">
                                                                    <button disabled className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Edit Build</button>
                                                                    <Badge className="h-3 px-1 text-[6px] font-black bg-white/10 text-white/40 border-0">ALPHA</Badge>
                                                                </div>
                                                            )}
                                                            <div className="w-[1px] h-3 bg-white/10 self-center" />
                                                            <button
                                                                onClick={() => moveToSaved(item.id)}
                                                                className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-colors italic"
                                                            >
                                                                Save for later
                                                            </button>
                                                        </div>
                                                        <button
                                                            onClick={() => removeItem(item.id)}
                                                            className="h-8 w-8 flex items-center justify-center rounded-lg bg-red-500/5 text-red-500 hover:bg-red-500/10 transition-colors"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>

                            {/* Summary Sidebar */}
                            <div className="lg:col-span-4 sticky top-24">
                                <Card className="bg-white/5 border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl">
                                    <div className="p-8 space-y-8">
                                        <div className="space-y-1">
                                            <h2 className="text-2xl font-black uppercase tracking-tight italic scale-y-95">Summary</h2>
                                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em] opacity-50 italic">Priority Fulfillment Tier</p>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest">
                                                <span className="text-muted-foreground">Subtotal</span>
                                                <span className="text-foreground italic">${total.toFixed(2)}</span>
                                            </div>
                                            {isPromoApplied && (
                                                <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest text-primary">
                                                    <span className="flex items-center gap-2">
                                                        Nexus Discount (10%)
                                                    </span>
                                                    <span className="italic">-${discount.toFixed(2)}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest">
                                                <span className="text-muted-foreground">Logistics Protocol</span>
                                                <span className="text-green-500 italic">FREE</span>
                                            </div>
                                            <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest">
                                                <span className="text-muted-foreground">Quantum VAT (8.25%)</span>
                                                <span className="text-foreground italic">${tax.toFixed(2)}</span>
                                            </div>
                                        </div>

                                        {/* Promo Code Input */}
                                        <div className="space-y-2 relative">
                                            <div className="flex gap-2">
                                                <Input
                                                    placeholder="Enter cipher code..."
                                                    value={promoCode}
                                                    onChange={(e) => setPromoCode(e.target.value)}
                                                    disabled={isPromoApplied}
                                                    className="h-12 bg-black/40 border-white/10 rounded-xl font-medium text-sm tracking-widest uppercase placeholder:normal-case placeholder:tracking-normal"
                                                />
                                                {isPromoApplied ? (
                                                    <Button
                                                        onClick={removePromo}
                                                        variant="outline"
                                                        className="h-12 px-4 rounded-xl border-primary/20 text-primary hover:bg-primary/10 text-[10px] font-black uppercase tracking-widest"
                                                    >
                                                        Remove
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        onClick={applyPromo}
                                                        disabled={!promoCode}
                                                        className="h-12 px-6 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[10px] font-black uppercase tracking-widest"
                                                    >
                                                        Apply
                                                    </Button>
                                                )}
                                            </div>
                                            {promoError && <p className="text-[10px] font-black uppercase tracking-widest text-red-500 absolute -bottom-6">{promoError}</p>}
                                        </div>

                                        <Separator className="bg-white/10" />

                                        <div className="flex items-end justify-between">
                                            <span className="text-sm font-black uppercase tracking-[0.2em] italic text-primary">Manifest Total</span>
                                            <span className="text-5xl font-black tracking-tighter italic scale-y-95 leading-none">${grandTotal.toFixed(2)}</span>
                                        </div>

                                        <div className="space-y-4">
                                            <Button
                                                onClick={() => navigate("/checkout")}
                                                className="w-full h-16 rounded-[1.5rem] text-lg font-black uppercase tracking-widest shadow-2xl shadow-primary/40 bg-primary hover:bg-primary/90 transition-all hover:scale-[1.02] active:scale-95 group relative overflow-hidden italic"
                                            >
                                                <span className="relative z-10 flex items-center gap-3">
                                                    Proceed to Checkout
                                                    <ArrowRight className="h-5 w-5 group-hover:translate-x-2 transition-transform" />
                                                </span>
                                            </Button>

                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 italic">
                                                    <ShieldCheck className="h-4 w-4 text-primary opacity-50" />
                                                    Encrypted
                                                </div>
                                                <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 italic">
                                                    <Truck className="h-4 w-4 text-primary opacity-50" />
                                                    Insured
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Forge Load Box */}
                                    <div className="bg-primary/5 p-8 border-t border-white/5 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Rotate3d className="h-4 w-4 text-primary animate-spin-slow" />
                                                <p className="text-[10px] font-black uppercase tracking-widest text-primary italic">Forge Load Status</p>
                                            </div>
                                            <span className="text-[10px] font-black text-primary">{forgeLoad.percentage}%</span>
                                        </div>
                                        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-primary transition-all duration-1000"
                                                style={{ width: `${forgeLoad.percentage}%` }}
                                            />
                                        </div>
                                        <p className="text-[10px] font-medium text-muted-foreground/70 leading-relaxed italic">
                                            Thermal units operating at <span className="text-foreground font-black uppercase">{forgeLoad.status}</span> capacity. {forgeLoad.percentage < 70 ? "Priority slots available." : "Queues are currently extended."}
                                        </p>
                                    </div>
                                </Card>
                            </div>
                        </div>
                    )}

                    {/* Saved for Later Section */}
                    {savedItems.length > 0 && (
                        <div className="mt-24 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                            <div className="flex items-center gap-4">
                                <h2 className="text-3xl font-black uppercase tracking-tighter italic">Vaulted <span className="text-primary/60">Blueprints</span></h2>
                                <Badge variant="outline" className="border-white/10 text-muted-foreground text-[10px]">{savedItems.length} Saved</Badge>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {savedItems.map((item) => (
                                    <Card key={item.id} className="bg-white/5 border-white/10 rounded-[2rem] overflow-hidden hover:bg-white/[0.08] transition-all group">
                                        <CardContent className="p-6">
                                            <div className="flex gap-4 mb-4">
                                                <div className="h-16 w-24 bg-black/40 rounded-xl overflow-hidden border border-white/5">
                                                    {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover opacity-60" />}
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className="text-sm font-black uppercase tracking-tight italic truncate">{item.name}</h3>
                                                    <p className="text-xs font-black tracking-tighter opacity-60">${item.price.toFixed(2)}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                                <Button
                                                    onClick={() => moveToCart(item.id)}
                                                    variant="ghost"
                                                    className="text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/10 h-8 px-3 rounded-lg"
                                                >
                                                    Move to Manifest
                                                </Button>
                                                <button
                                                    onClick={() => removeSavedItem(item.id)}
                                                    className="text-red-500/40 hover:text-red-500 transition-colors p-2"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <PublicFooter />
        </div>
    );
};

export default Cart;
