import { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, Cpu, Fingerprint, ShieldCheck, Download, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import SeoHead from "@/components/SeoHead";

const Order = () => {
    const { id } = useParams<{ id: string }>();
    const [orderStatus, setOrderStatus] = useState<string>("pending");
    const [pollingActive, setPollingActive] = useState(true);
    const [orderId, setOrderId] = useState(id || "Forge-PROT-X");
    const [isInitializing, setIsInitializing] = useState(true);
    const [animateIn, setAnimateIn] = useState(false);

    // Poll for order status updates based on Stripe session ID (which is the param :id)
    useEffect(() => {
        if (!id) return;

        let interval: any;
        if (pollingActive) {
            const checkStatus = async () => {
                const { data, error } = await supabase.functions.invoke("create-checkout", {
                    body: { action: "get-status", session_id: id }
                });

                if (data?.status && !error) {
                    setOrderStatus(data.status);
                    if (data.id) setOrderId(data.id.substring(0, 8).toUpperCase());

                    // Stop polling if order is finalized or shipped
                    if (["paid", "shipped", "completed", "cancelled"].includes(data.status)) {
                        setPollingActive(false);
                    }
                }
                setIsInitializing(false);
                setTimeout(() => setAnimateIn(true), 100);
            };

            checkStatus();
            interval = setInterval(checkStatus, 3000);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [id, pollingActive]);

    const progressPercentage = useMemo(() => {
        switch (orderStatus) {
            case "pending": return 20;
            case "paid": return 40;
            case "shipped": return 70;
            case "completed": return 100;
            default: return 10;
        }
    }, [orderStatus]);

    const progressSteps = useMemo(() => [
        { label: 'Received', active: ["pending", "paid", "shipped", "completed"].includes(orderStatus) },
        { label: 'Forging', active: ["paid", "shipped", "completed"].includes(orderStatus) },
        { label: 'Inspection', active: ["shipped", "completed"].includes(orderStatus) },
        { label: 'Dispatched', active: ["completed"].includes(orderStatus) }
    ], [orderStatus]);

    const statusLabel = useMemo(() => {
        switch (orderStatus) {
            case "pending": return "Authenticating Payment...";
            case "paid": return "In the Forge";
            case "shipped": return "Dispatched";
            case "completed": return "Delivered";
            case "cancelled": return "Protocol Terminated";
            default: return "Processing...";
        }
    }, [orderStatus]);

    if (isInitializing) {
        return (
            <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center p-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
                <div className="relative mx-auto w-32 h-32 mb-8 z-10">
                    <div className="absolute inset-0 bg-primary/20 rounded-full blur-[40px] animate-pulse" />
                    <div className="relative h-full w-full bg-background/50 backdrop-blur-xl rounded-[2.5rem] flex items-center justify-center border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
                        <Loader2 className="h-10 w-10 text-primary animate-spin" />
                    </div>
                </div>
                <h2 className="text-3xl font-black uppercase tracking-tighter italic text-center z-10 text-white/90">Locating Manifest</h2>
                <p className="text-xs text-primary uppercase font-black tracking-[0.4em] mt-3 z-10 flex items-center gap-2">
                    <Cpu className="h-4 w-4 animate-pulse" />
                    Connecting to Secure Forge Grid...
                </p>
            </div>
        );
    }

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 5);
    const dateString = deliveryDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    return (
        <>
            <SeoHead title={`Order ${orderId} | Summary`} description="Secure transmission confirmation and dispatch timeline for your forge manifest." />
            <div className="min-h-screen bg-[#030712] flex flex-col items-center py-24 p-6 relative overflow-hidden selection:bg-primary/30">

                {/* Animated Cybernetic Background */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
                <div className="absolute top-0 right-0 w-[800px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none mix-blend-screen" />

                <div className={cn(
                    "w-full max-w-2xl bg-white/[0.02] border border-white/10 rounded-[2.5rem] p-8 sm:p-14 relative overflow-hidden flex flex-col items-center backdrop-blur-2xl shadow-2xl shadow-black/50 transition-all duration-1000",
                    animateIn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
                )}>
                    {/* Subtle Inner Glow */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />

                    {/* Background Watermark Icon */}
                    <div className="absolute -top-12 -right-12 p-8 opacity-5 mix-blend-overlay pointer-events-none">
                        <ShieldCheck className="h-64 w-64 text-primary" />
                    </div>

                    <div className="relative mb-10 w-full flex flex-col items-center">
                        <div className="absolute inset-0 bg-primary/20 rounded-full blur-[60px] animate-pulse" />
                        <div className="relative h-28 w-28 bg-gradient-to-br from-primary/20 to-primary/5 backdrop-blur-md text-primary-foreground rounded-3xl flex items-center justify-center shadow-2xl border border-primary/30 animate-in zoom-in duration-700">
                            <CheckCircle2 className="h-12 w-12 text-primary drop-shadow-[0_0_15px_rgba(var(--primary),0.8)]" />
                        </div>
                    </div>

                    <div className="text-center space-y-4 mb-12">
                        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-primary flex items-center justify-center gap-2 delay-100 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
                            <Fingerprint className="h-3 w-3" />
                            Protocol Successful
                        </p>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter uppercase italic text-white drop-shadow-md delay-200 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both leading-[0.9]">
                            Transmission <br className="hidden sm:block" />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-500 to-blue-500">Received.</span>
                        </h1>
                    </div>

                    <div className="w-full grid sm:grid-cols-2 gap-4 mb-12 delay-300 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
                        <div className="bg-black/40 border border-white/5 rounded-[1.5rem] p-6 space-y-3 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 relative z-10">Manifest ID</p>
                            <p className="text-lg font-mono font-bold text-white tracking-widest relative z-10">{orderId}</p>
                        </div>
                        <div className="bg-black/40 border border-white/5 rounded-[1.5rem] p-6 space-y-3 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 relative z-10">Estimated Arrival</p>
                            <div className="flex items-center gap-2 relative z-10">
                                <p className="text-sm font-black uppercase tracking-tight italic text-blue-400">{dateString}</p>
                            </div>
                        </div>
                    </div>

                    {/* Forge Status Protocol Tracker */}
                    <div className="w-full mb-14 space-y-6 delay-500 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
                        <div className="flex items-center justify-between px-2">
                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2">
                                <Cpu className="h-3 w-3" />
                                Forge Progress Protocol
                            </p>
                            <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 flex items-center gap-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                                <p className="text-[10px] font-black italic text-primary">{statusLabel}</p>
                            </div>
                        </div>

                        <div className="relative px-2">
                            <div className="h-2 w-full bg-white/[0.03] rounded-full overflow-hidden border border-white/5">
                                <div
                                    className="h-full bg-gradient-to-r from-primary/50 to-primary shadow-[0_0_20px_rgba(var(--primary),0.8)] rounded-full transition-all duration-1000 ease-out relative"
                                    style={{ width: `${progressPercentage}%` }}
                                >
                                    <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%,transparent_100%)] bg-[length:20px_20px] animate-shimmer" />
                                </div>
                            </div>
                            <div
                                className="absolute top-1/2 -translate-y-1/2 h-5 w-5 bg-background rounded-full border-[5px] border-primary shadow-[0_0_15px_rgba(var(--primary),0.6)] transition-all duration-1000 ease-out z-10"
                                style={{ left: `calc(${progressPercentage}% - 10px)` }}
                            />
                        </div>

                        <div className="grid grid-cols-4 gap-2 pt-2">
                            {progressSteps.map((s) => (
                                <div key={s.label} className="text-center space-y-2">
                                    <p className={cn(
                                        "text-[8px] font-black uppercase tracking-[0.2em] italic transition-colors duration-500",
                                        s.active ? "text-primary drop-shadow-[0_0_8px_rgba(var(--primary),0.5)]" : "text-muted-foreground/30"
                                    )}>
                                        {s.label}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex w-full gap-4 delay-700 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
                        <Button
                            variant="outline"
                            onClick={() => window.print()}
                            className="group flex-1 h-14 rounded-2xl border-white/10 bg-white/[0.02] hover:bg-white/[0.08] hover:border-white/20 font-black uppercase tracking-widest text-[10px] backdrop-blur-sm transition-all"
                        >
                            <Download className="mr-2 h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                            Save Record
                        </Button>
                        <Link to="/" className="flex-1">
                            <Button className="group w-full h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] bg-white text-black hover:bg-white/90 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300">
                                Hub Link
                                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Order;
