import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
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
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const Cart = () => {
    const { items, removeItem, updateQuantity, total, count } = useCart();
    const navigate = useNavigate();

    const taxRate = 0.0825;
    const tax = total * taxRate;
    const grandTotal = total + tax;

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
                            <h1 className="text-4xl sm:text-6xl font-black tracking-tighter uppercase italic leading-none">
                                Review your <span className="text-primary">Manifest</span>
                            </h1>
                        </div>
                        <p className="text-sm font-medium text-muted-foreground/60 uppercase tracking-widest">
                            {count} {count === 1 ? 'Item' : 'Items'} Ready for Fulfillment
                        </p>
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

                                                    <div className="flex items-center justify-between pt-2 border-t border-white/5">
                                                        <div className="flex gap-4">
                                                            <div className="flex items-center gap-1.5 opacity-40 cursor-not-allowed">
                                                                <button disabled className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Edit Build</button>
                                                                <Badge className="h-3 px-1 text-[6px] font-black bg-white/10 text-white/40 border-0">ALPHA</Badge>
                                                            </div>
                                                            <div className="w-[1px] h-3 bg-white/10 self-center" />
                                                            <div className="flex items-center gap-1.5 opacity-40 cursor-not-allowed">
                                                                <button disabled className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Save for later</button>
                                                                <Badge className="h-3 px-1 text-[6px] font-black bg-white/10 text-white/40 border-0">UPCOMING</Badge>
                                                            </div>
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
                                            <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest">
                                                <span className="text-muted-foreground">Logistics Protocol</span>
                                                <span className="text-green-500 italic">FREE</span>
                                            </div>
                                            <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest">
                                                <span className="text-muted-foreground">Quantum VAT (8.25%)</span>
                                                <span className="text-foreground italic">${tax.toFixed(2)}</span>
                                            </div>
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

                                    {/* Promotion Box */}
                                    <div className="bg-primary/5 p-8 border-t border-white/5 space-y-4">
                                        <div className="flex items-center gap-2">
                                            <Rotate3d className="h-4 w-4 text-primary animate-spin-slow" />
                                            <p className="text-[10px] font-black uppercase tracking-widest text-primary italic">Forge Rewards Active</p>
                                        </div>
                                        <p className="text-[10px] font-medium text-muted-foreground/70 leading-relaxed italic">
                                            This order qualifies for our <span className="text-foreground font-black underline decoration-primary underline-offset-4">Lifetime Structural Warranty</span>.
                                        </p>
                                    </div>
                                </Card>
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
