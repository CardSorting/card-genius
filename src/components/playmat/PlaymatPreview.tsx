import { useState, useCallback, useRef, useMemo } from "react";
import { PlaymatOptions } from "@/hooks/usePlaymatCustomizer";
import { cn } from "@/lib/utils";
import {
    ImageIcon,
    Maximize2,
    Rotate3d,
    Layout,
    Shield
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import {
    Dialog,
    DialogContent,
    DialogTrigger,
} from "@/components/ui/dialog";

interface PlaymatPreviewProps {
    options: PlaymatOptions;
    viewMode: "flat" | "perspective";
    setViewMode: (mode: "flat" | "perspective") => void;
}

const PlaymatPreview = ({ options, viewMode, setViewMode }: PlaymatPreviewProps) => {
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const [lightPos, setLightPos] = useState({ x: 50, y: 50 });
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (viewMode !== "perspective" || !containerRef.current) return;

        const rect = containerRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        const tiltX = (y - 0.5) * 12;
        const tiltY = (x - 0.5) * -12;

        setTilt({ x: tiltX, y: tiltY });
        setLightPos({ x: x * 100, y: y * 100 });
    }, [viewMode]);

    const handleMouseLeave = useCallback(() => {
        setTilt({ x: 0, y: 0 });
        setLightPos({ x: 50, y: 50 });
    }, []);

    const sceneStyles = useMemo(() => {
        switch (options.scene) {
            case "desk":
                return "bg-[#0a0a0a] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/5 to-transparent";
            case "tournament":
                return "bg-[#050505] bg-[conic-gradient(from_0deg_at_50%_50%,_rgba(var(--primary),0.05)_0deg,_transparent_90deg)]";
            default:
                return "bg-transparent";
        }
    }, [options.scene]);

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={cn(
                "relative group perspective-[2000px] transition-all duration-1000 p-12 rounded-[3.5rem] overflow-hidden",
                sceneStyles
            )}
        >
            {/* Environmental Lighting Elements */}
            {options.scene === "desk" && (
                <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-blue-500/5 via-transparent to-primary/5 pointer-events-none" />
            )}
            {options.scene === "tournament" && (
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')] opacity-10 pointer-events-none" />
            )}

            {/* Animated Ambient Glow */}
            <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-purple-500/10 to-blue-500/20 rounded-[3rem] blur-3xl opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-500" />

            <div
                className={cn(
                    "relative aspect-[24/14] w-full bg-card rounded-[1.5rem] border border-white/10 shadow-2xl overflow-hidden ring-1 ring-white/5 transition-all duration-700 ease-out",
                    viewMode === "perspective" && "shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] translate-y-8"
                )}
                style={viewMode === "perspective" ? {
                    transform: `rotateX(${25 + tilt.x}deg) rotateZ(${-5 + tilt.y}deg) scale(0.85)`,
                } : undefined}
            >
                {/* Dynamic Light Sheen */}
                <div
                    className="absolute inset-0 pointer-events-none z-20 opacity-0 mix-blend-overlay transition-opacity duration-500 group-hover:opacity-40"
                    style={{
                        background: `radial-gradient(circle at ${lightPos.x}% ${lightPos.y}%, rgba(255,255,255,0.8) 0%, transparent 60%)`,
                    }}
                />

                {/* Thermal Map Effect */}
                {options.thermalMap && (
                    <div className="absolute inset-0 bg-blue-500/20 mix-blend-difference z-20 pointer-events-none backdrop-invert-[0.2] contrast-200 saturate-200" />
                )}

                {/* Texture Overlay */}
                <div className={cn(
                    "absolute inset-0 pointer-events-none z-10 opacity-20 contrast-125 mix-blend-overlay transition-opacity duration-1000",
                    options.texture === "rough" ? "bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" : "bg-[url('https://www.transparenttextures.com/patterns/canvas-orange.png')]"
                )} />

                {options.image ? (
                    <div className="w-full h-full relative">
                        <img
                            src={options.image}
                            alt="Playmat Preview"
                            className={cn(
                                "w-full h-full object-cover transition-all duration-300",
                                options.thermalMap && "brightness-50 contrast-150 grayscale"
                            )}
                            style={{
                                filter: `brightness(${options.brightness}%) contrast(${options.contrast}%)`
                            }}
                        />
                        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />

                        {/* Safe Zone Overlay */}
                        {options.showSafeZone && (
                            <>
                                <div className="absolute inset-[12px] border-2 border-dashed border-red-500/40 z-30 pointer-events-none" />
                                <div className="absolute top-[16px] left-[16px] text-[8px] font-black text-red-500 uppercase z-40 bg-black/80 px-1 rounded">Safe Area</div>
                                <div className="absolute inset-0 border-[12px] border-black/40 z-20 pointer-events-none" />
                                <div className="absolute top-1 right-3 text-[8px] font-black text-white/40 uppercase z-40">Bleed Zone (1/8")</div>
                            </>
                        )}
                    </div>
                ) : (
                    <div className="w-full h-full flex items-center justify-center p-8 bg-muted/10">
                        <div className="text-center group-hover:scale-110 transition-transform duration-500">
                            <div className="h-24 w-24 bg-muted/50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-inner">
                                <ImageIcon className="h-10 w-10 text-muted-foreground/30" />
                            </div>
                            <p className="text-sm font-black text-muted-foreground/50 uppercase tracking-[0.2em]">Awaiting Masterpiece</p>
                        </div>
                    </div>
                )}

                {/* Spec Markers - pulsing corners */}
                <div className="absolute inset-0 border-[1px] border-white/5 pointer-events-none z-20" />
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary/40 z-30 opacity-50 animate-pulse-subtle" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary/40 z-30 opacity-50 animate-pulse-subtle" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary/40 z-30 opacity-50 animate-pulse-subtle" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary/40 z-30 opacity-50 animate-pulse-subtle" />

                {/* UI Overlays */}
                <div className="absolute top-6 left-6 flex flex-col gap-2 z-30">
                    <div className="flex items-center gap-2 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-black text-white/70 uppercase tracking-widest border border-white/10 shadow-xl">
                        <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                        Standard 24" x 14"
                    </div>
                    {options.quality && (
                        <Badge className={cn(
                            "w-fit font-black uppercase tracking-widest text-[9px] px-3 py-1 border-2 transition-all duration-500",
                            options.quality === "excellent" ? "bg-green-500/20 text-green-500 border-green-500/30 scale-105" :
                                options.quality === "good" ? "bg-yellow-500/20 text-yellow-500 border-yellow-500/30" :
                                    "bg-red-500/20 text-red-500 border-red-500/30 animate-pulse"
                        )}>
                            {options.quality === "excellent" ? "High Res Ready" :
                                options.quality === "good" ? "Medium Res" : "Low Res Warning"}
                        </Badge>
                    )}
                </div>

                {/* Preview Controls Overlay */}
                <div className="absolute bottom-6 right-6 flex gap-2 z-30">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setViewMode(viewMode === "flat" ? "perspective" : "flat");
                                    }}
                                    className="h-10 w-10 bg-black/40 backdrop-blur-md hover:bg-black/60 text-white rounded-xl border border-white/10 transition-all hover:scale-110 active:scale-95 shadow-2xl"
                                >
                                    {viewMode === "flat" ? <Rotate3d className="h-4 w-4" /> : <Layout className="h-4 w-4" />}
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="text-xs font-bold">{viewMode === "flat" ? "3D Perspective" : "Flat View"}</p>
                            </TooltipContent>
                        </Tooltip>

                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-10 w-10 bg-black/40 backdrop-blur-md hover:bg-black/60 text-white rounded-xl border border-white/10 transition-all hover:scale-110 shadow-2xl">
                                    <Maximize2 className="h-4 w-4" />
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 overflow-hidden bg-black border-none ring-0 focus:ring-0">
                                <div className="relative aspect-[24/14] w-full flex items-center justify-center">
                                    {options.image ? (
                                        <img
                                            src={options.image}
                                            className="max-w-full max-h-full object-contain"
                                            alt="Preview Large"
                                            style={{
                                                filter: `brightness(${options.brightness}%) contrast(${options.contrast}%)`
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-white/20 uppercase font-black tracking-widest text-4xl italic">Preview Empty</div>
                                    )}
                                </div>
                            </DialogContent>
                        </Dialog>
                    </TooltipProvider>
                </div>
            </div>
        </div>
    );
};

export default PlaymatPreview;
