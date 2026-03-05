import { PlaymatOptions } from "@/hooks/usePlaymatCustomizer";
import { cn } from "@/lib/utils";
import {
    ImageIcon,
    Maximize2,
    Rotate3d,
    Layout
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
    return (
        <div className="relative group perspective-[2000px]">
            <div className="absolute -inset-2 bg-gradient-to-r from-primary/30 to-blue-500/30 rounded-[2.5rem] blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />

            <div
                className={cn(
                    "relative aspect-[24/14] w-full bg-card rounded-[1.5rem] border border-white/10 shadow-2xl overflow-hidden ring-1 ring-white/5 transition-all duration-700 ease-out",
                    viewMode === "perspective" && "rotate-x-[25deg] rotate-z-[-5deg] scale-[0.85] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] translate-y-8"
                )}
            >
                {/* Texture Overlay */}
                <div className={cn(
                    "absolute inset-0 pointer-events-none z-10 opacity-20 contrast-125 mix-blend-overlay",
                    options.texture === "rough" ? "bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" : "bg-[url('https://www.transparenttextures.com/patterns/canvas-orange.png')]"
                )} />

                {options.image ? (
                    <div className="w-full h-full relative">
                        <img
                            src={options.image}
                            alt="Playmat Preview"
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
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

                {/* Specs Markers */}
                <div className="absolute inset-0 border-[12px] border-black/10 pointer-events-none z-20" />

                {/* UI Overlays */}
                <div className="absolute top-6 left-6 flex flex-col gap-2 z-30">
                    <div className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-black text-white/70 uppercase tracking-widest border border-white/10">
                        Standard 24" x 14"
                    </div>
                    {options.quality && (
                        <Badge className={cn(
                            "w-fit font-black uppercase tracking-widest text-[9px] px-3 py-1",
                            options.quality === "excellent" ? "bg-green-500/20 text-green-500 border-green-500/30" :
                                options.quality === "good" ? "bg-yellow-500/20 text-yellow-500 border-yellow-500/30" :
                                    "bg-red-500/20 text-red-500 border-red-500/30"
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
                                    onClick={() => setViewMode(viewMode === "flat" ? "perspective" : "flat")}
                                    className="h-10 w-10 bg-black/40 backdrop-blur-md hover:bg-black/60 text-white rounded-xl border border-white/10"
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
                                <Button variant="ghost" size="icon" className="h-10 w-10 bg-black/40 backdrop-blur-md hover:bg-black/60 text-white rounded-xl border border-white/10">
                                    <Maximize2 className="h-4 w-4" />
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 overflow-hidden bg-black border-none">
                                <div className="relative aspect-[24/14] w-full flex items-center justify-center">
                                    {options.image ? (
                                        <img src={options.image} className="max-w-full max-h-full object-contain" alt="Preview Large" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-white/20 uppercase font-black tracking-widest text-4xl">Preview Empty</div>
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
