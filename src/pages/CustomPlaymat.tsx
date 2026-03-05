import { useState, useCallback, DragEvent, ChangeEvent } from "react";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import SeoHead from "@/components/SeoHead";
import { usePlaymatCustomizer } from "@/hooks/usePlaymatCustomizer";
import { useCart } from "@/hooks/useCart";
import { useLogistics } from "@/hooks/useLogistics";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import {
    Sparkles,
    ChevronRight,
    MousePointerClick,
    PackageCheck,
    Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

// Modular Components
import PlaymatPreview from "@/components/playmat/PlaymatPreview";
import PlaymatControls from "@/components/playmat/PlaymatControls";

const CustomPlaymat = () => {
    const { options, updateOptions, handleImageUpload, totalPrice } = usePlaymatCustomizer();
    const { addItem, items, replaceItem } = useCart();
    const { getForgeLoad } = useLogistics();
    const { toast } = useToast();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const editId = searchParams.get("edit");
    const isEditing = !!editId;

    const [dragActive, setDragActive] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSealing, setIsSealing] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [viewMode, setViewMode] = useState<"flat" | "perspective">("perspective");
    const forgeLoad = useMemo(() => getForgeLoad(), [getForgeLoad]);

    // Hydrate for Edit Flow
    useEffect(() => {
        if (editId) {
            const itemToEdit = items.find(i => i.id === editId);
            if (itemToEdit && itemToEdit.options) {
                updateOptions(itemToEdit.options);
            }
        }
    }, [editId, items]);

    const handleAddToCart = () => {
        setIsSealing(true);

        // Success Ritual Animation Sequence
        setTimeout(() => {
            const newItem = {
                type: "playmat" as const,
                name: `Custom Playmat - Premium Edition`,
                price: totalPrice,
                image: options.image,
                options,
                quantity: 1,
            };

            if (isEditing && editId) {
                replaceItem(editId, { ...newItem, id: editId });
                toast({
                    title: "Manifest Updated",
                    description: "Your build has been re-tuned and synchronized.",
                });
                navigate("/cart");
            } else {
                addItem(newItem);
                toast({
                    title: "Build Committed & Sealed",
                    description: "Your custom playmat has been added to your collection.",
                });
            }

            setIsSealing(false);
        }, 1500);
    };

    const processFile = (file: File) => {
        if (!file.type.startsWith("image/")) {
            toast({
                title: "Invalid file type",
                description: "Please upload a valid image file (JPG or PNG).",
                variant: "destructive",
            });
            return;
        }

        setIsProcessing(true);
        setUploadProgress(0);

        // Simulate upload/processing progress
        const interval = setInterval(() => {
            setUploadProgress((prev) => {
                if (prev >= 95) {
                    clearInterval(interval);
                    return 95;
                }
                return prev + 5;
            });
        }, 100);

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                setUploadProgress(100);
                setTimeout(() => {
                    handleImageUpload(event.target?.result as string, img.width, img.height);
                    setIsProcessing(false);
                }, 500);
            };
            img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
    };

    const handleDrag = useCallback((e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e: DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    }, []);

    const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col selection:bg-primary/30">
            <SeoHead
                title="Custom Gaming Playmats | Create Your Own Masterpiece"
                description="Design your custom TCG playmat with 8-color dye-sublimation printing. Premium quality for MTG, Pokémon, and Yu-Gi-Oh!."
            />
            <PublicNavbar />

            <main className="flex-1">
                {/* Sealing Overlay Ritual */}
                {isSealing && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-xl animate-in fade-in duration-500">
                        <div className="text-center space-y-8 max-w-sm px-6">
                            <div className="relative mx-auto w-24 h-24">
                                <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse" />
                                <div className="relative h-24 w-24 bg-primary rounded-[2.5rem] flex items-center justify-center shadow-2xl border border-white/20 animate-bounce-subtle">
                                    <PackageCheck className="h-12 w-12 text-white" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-3xl font-black uppercase tracking-tighter italic">{isEditing ? "Updating Blueprint" : "Sealing Build"}</h2>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.3em]">{isEditing ? "Synchronizing manifest changes..." : "Compressing assets & locking specs..."}</p>
                            </div>
                            <div className="flex flex-col items-center gap-2">
                                <Loader2 className="h-6 w-6 text-primary animate-spin" />
                            </div>
                        </div>
                    </div>
                )}

                {/* Premium Hero Section */}
                <section className="relative py-20 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
                    <div className="container relative z-10">
                        <div className="max-w-3xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest mb-6 animate-fade-in">
                                <Sparkles className="h-3 w-3" />
                                Premium Craftsmanship
                            </div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 text-[10px] font-black uppercase tracking-widest mb-6 animate-fade-in ml-2">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Forge Load: {forgeLoad.percentage}% ({forgeLoad.status})
                            </div>
                            <h1 className="text-5xl sm:text-7xl font-black tracking-tighter mb-6 leading-[0.9]">
                                {isEditing ? "RE-TUNING" : "YOUR IMAGINATION,"}<br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-500 to-blue-500">{isEditing ? "SPECIFICATIONS." : "ON THE TABLE."}</span>
                            </h1>
                            <p className="text-lg text-muted-foreground/80 max-w-xl mb-8 font-medium">
                                High-definition 8-color dye-sublimation prints on tournament-grade materials.
                                Thicker cloth, smoother glides, and colors that pop.
                            </p>
                        </div>
                    </div>

                    {/* Animated Background Elements */}
                    <div className="absolute top-1/4 -right-20 w-96 h-96 bg-primary/10 rounded-full blur-[120px] animate-pulse" />
                    <div className="absolute bottom-0 -left-20 w-72 h-72 bg-blue-500/10 rounded-full blur-[100px]" />
                </section>

                {/* Customizer Interface */}
                <section className="container py-12">
                    <div className="grid lg:grid-cols-12 gap-12 items-start">

                        {/* Left: Live Preview */}
                        <div className={cn(
                            "lg:col-span-7 space-y-6 sticky top-24 transition-all duration-700",
                            isSealing && "scale-95 opacity-50 blur-sm brightness-50"
                        )}>
                            <PlaymatPreview
                                options={options}
                                viewMode={viewMode}
                                setViewMode={setViewMode}
                            />
                        </div>

                        {/* Right: Controls */}
                        <div className={cn(
                            "lg:col-span-5 space-y-8 transition-all duration-700",
                            isSealing && "opacity-20 translate-x-12 blur-sm"
                        )}>
                            <PlaymatControls
                                options={options}
                                updateOptions={updateOptions}
                                totalPrice={totalPrice}
                                handleAddToCart={handleAddToCart}
                                buttonText={isEditing ? "Update Manifest" : "Add to Cart"}
                                dragActive={dragActive}
                                handleDrag={handleDrag}
                                handleDrop={handleDrop}
                                handleFileInput={handleFileInput}
                                isProcessing={isProcessing}
                                uploadProgress={uploadProgress}
                            />
                        </div>
                    </div>
                </section>

                {/* Technical Specs & Guide */}
                <section className="container py-24 mb-12">
                    <div className="grid md:grid-cols-2 gap-20 items-center">
                        <div className="space-y-8">
                            <div>
                                <h2 className="text-4xl font-black tracking-tighter mb-4 uppercase">Technical Details</h2>
                                <p className="text-muted-foreground font-medium text-lg">Every mat is hand-inspected and printed using industrial-grade 8-color sublimation.</p>
                            </div>

                            <div className="grid gap-4">
                                {[
                                    { label: "Material", value: "Premium fabric top / Natural rubber base" },
                                    { label: "Printing", value: "8-Color Thermal Dye-sublimation" },
                                    { label: "Dimensions", value: "24.5\" x 14.5\" (Full Bleed Area)" },
                                    { label: "Resolution", value: "3675 x 2175 @ 300 DPI Recommended" },
                                    { label: "Format", value: "JPG or PNG (RGB Color Mode)" },
                                ].map((spec) => (
                                    <div key={spec.label} className="flex justify-between items-center py-4 border-b border-white/5 group hover:px-2 transition-all">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">{spec.label}</span>
                                        <span className="text-sm font-bold text-foreground/90">{spec.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="relative group">
                            <div className="absolute -inset-4 bg-gradient-to-br from-primary/20 to-blue-500/20 rounded-[4rem] blur-2xl opacity-50 group-hover:opacity-75 transition duration-1000" />
                            <div className="relative p-12 rounded-[3.5rem] bg-gradient-to-br from-white/[0.05] to-white/[0.01] border border-white/10 backdrop-blur-3xl overflow-hidden">
                                <div className="relative z-10 space-y-8">
                                    <div className="h-16 w-16 bg-primary shadow-2xl shadow-primary/40 rounded-3xl flex items-center justify-center border border-white/20">
                                        <MousePointerClick className="h-8 w-8 text-primary-foreground" />
                                    </div>
                                    <div className="space-y-4">
                                        <h3 className="text-3xl font-black uppercase tracking-tight">Need the Blueprint?</h3>
                                        <p className="text-muted-foreground font-medium leading-relaxed">
                                            Guarantee a perfect print. Download our high-fidelity PSD/AI template which includes bleed safe-zones and resolution guides.
                                        </p>
                                    </div>
                                    <Button asChild variant="secondary" className="h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs group-hover:scale-105 transition-transform">
                                        <a href="https://cdn.shopify.com/s/files/1/0084/2412/files/StandardPlaymat_Template.psd?v=1624039527" className="flex items-center gap-3">
                                            Get Template (.PSD)
                                            <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                        </a>
                                    </Button>
                                </div>
                                <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-primary/10 rounded-full blur-[100px]" />
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <PublicFooter />
        </div>
    );
};

export default CustomPlaymat;
