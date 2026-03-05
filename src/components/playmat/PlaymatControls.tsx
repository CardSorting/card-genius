import { useRef } from "react";
import { PlaymatOptions } from "@/hooks/usePlaymatCustomizer";
import { cn } from "@/lib/utils";
import {
    Upload,
    Check,
    AlertCircle,
    Info,
    ChevronRight,
    ShieldCheck,
    Rotate3d
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface PlaymatControlsProps {
    options: PlaymatOptions;
    updateOptions: (updates: Partial<PlaymatOptions>) => void;
    totalPrice: number;
    handleAddToCart: () => void;
    dragActive: boolean;
    handleDrag: (e: React.DragEvent) => void;
    handleDrop: (e: React.DragEvent) => void;
    handleFileInput: (e: React.ChangeEvent<HTMLInputElement>) => void;
    isProcessing: boolean;
    uploadProgress: number;
}

const PlaymatControls = ({
    options,
    updateOptions,
    totalPrice,
    handleAddToCart,
    dragActive,
    handleDrag,
    handleDrop,
    handleFileInput,
    isProcessing,
    uploadProgress
}: PlaymatControlsProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <div className="space-y-8">
            {/* Step 1: Upload */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-black">1</div>
                        <h3 className="text-xl font-black tracking-tight uppercase">Upload Artwork</h3>
                    </div>
                    {options.image && !isProcessing && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-[10px] font-black uppercase tracking-widest h-7 px-3 bg-white/5 hover:bg-white/10 border border-white/5"
                        >
                            Change File
                        </Button>
                    )}
                </div>

                <div
                    className={cn(
                        "relative h-56 rounded-[2.5rem] border-2 border-dashed transition-all flex flex-col items-center justify-center gap-4 group overflow-hidden bg-muted/10",
                        dragActive ? "border-primary bg-primary/5" : "border-white/10 hover:border-white/20 hover:bg-muted/20",
                        options.image && "border-primary/40 bg-primary/5"
                    )}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        id="playmat-upload"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        accept="image/jpeg,image/png"
                        onChange={handleFileInput}
                        disabled={isProcessing}
                    />

                    {isProcessing ? (
                        <div className="w-full px-12 space-y-6 text-center animate-in fade-in zoom-in duration-300">
                            <div className="space-y-2">
                                <p className="text-xs font-black uppercase tracking-[0.2em] text-primary">Processing Artwork</p>
                                <p className="text-[10px] text-muted-foreground font-medium italic">Optimizing for 8-color dye sublimation...</p>
                            </div>
                            <div className="space-y-2">
                                <Progress value={uploadProgress} className="h-1.5" />
                                <p className="text-[10px] font-black text-muted-foreground/50">{uploadProgress}% COMPLETE</p>
                            </div>
                        </div>
                    ) : options.image ? (
                        <div className="flex flex-col items-center gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                            <div className="h-14 w-14 bg-primary/20 rounded-2xl flex items-center justify-center ring-4 ring-primary/5">
                                <Check className="h-6 w-6 text-primary" />
                            </div>
                            <div className="text-center">
                                <p className="text-sm font-bold">Image Optimized</p>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mt-1">
                                    {options.resolution ? `${options.resolution.width} x ${options.resolution.height}` : "Resolution Detected"}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center text-center group-hover:scale-[1.02] transition-transform duration-500">
                            <div className="h-16 w-16 bg-white/5 rounded-3xl flex items-center justify-center mb-6 group-hover:bg-primary/10 group-hover:text-primary transition-all shadow-inner">
                                <Upload className="h-7 w-7" />
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-bold">Drag & drop or <span className="text-primary hover:underline underline-offset-4 decoration-2">browse files</span></p>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">JPG or PNG • Min 150 DPI Recommended</p>
                            </div>
                        </div>
                    )}
                </div>

                {options.quality === "low" && !isProcessing && (
                    <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 animate-in slide-in-from-top-2">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                            <p className="text-xs font-black uppercase tracking-tight">Low Resolution Detected</p>
                            <p className="text-[10px] font-medium leading-relaxed opacity-80">This image is below our recommended print specs (24.5" x 14.5"). It may appear blurry or pixelated when printed.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Step 2: Premium Options */}
            <div className="space-y-4 pt-4">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-black">2</div>
                    <h3 className="text-xl font-black tracking-tight uppercase">Premium Enhancements</h3>
                </div>

                <Card className="bg-white/5 border-white/10 overflow-hidden shadow-xl">
                    <CardContent className="p-0 divide-y divide-white/5">
                        <div className="p-5 flex items-center justify-between group hover:bg-white/[0.02] transition-colors">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Label className="text-sm font-bold cursor-pointer">Stitched Edges</Label>
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p className="text-[10px] w-48 font-medium">Extra durable colored stitching around the perimeter to prevent peeling/fraying.</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </div>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">+$5.00 • Professional Finish</p>
                            </div>
                            <Switch
                                checked={options.stitching}
                                onCheckedChange={(val) => updateOptions({ stitching: val })}
                            />
                        </div>
                        <div className="p-5 flex items-center justify-between group hover:bg-white/[0.02] transition-colors">
                            <div className="space-y-1">
                                <Label className="text-sm font-bold">Premium 4mm Base</Label>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">+$4.00 • Heavy Non-Slip Rubber</p>
                            </div>
                            <Switch
                                checked={options.premiumRubber}
                                onCheckedChange={(val) => updateOptions({ premiumRubber: val })}
                            />
                        </div>
                        <div className="p-5 flex items-center justify-between group hover:bg-white/[0.02] transition-colors">
                            <div className="space-y-1">
                                <Label className="text-sm font-bold">Surface Texture</Label>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Satin Speed is +$3.00</p>
                            </div>
                            <Select
                                value={options.texture}
                                onValueChange={(val: any) => updateOptions({ texture: val })}
                            >
                                <SelectTrigger className="w-40 bg-background/50 border-white/10 h-10 text-[10px] font-black uppercase tracking-[0.1em] rounded-xl">
                                    <SelectValue placeholder="Texture" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="standard" className="text-xs font-bold">Standard Cloth</SelectItem>
                                    <SelectItem value="satin" className="text-xs font-bold">Satin (Speed)</SelectItem>
                                    <SelectItem value="rough" className="text-xs font-bold">Control Matte</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Summary & CTA */}
            <div className="pt-8 border-t border-white/10 space-y-6">
                <div className="flex items-end justify-between">
                    <div className="space-y-1">
                        <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Build Summary</h4>
                        <p className="text-xs font-bold text-foreground">Standard 24" x 14" Custom Playmat</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {options.stitching && <Badge variant="outline" className="text-[8px] font-black uppercase text-primary border-primary/20">Stitched</Badge>}
                            {options.premiumRubber && <Badge variant="outline" className="text-[8px] font-black uppercase text-primary border-primary/20">4mm Base</Badge>}
                            {options.texture !== 'standard' && <Badge variant="outline" className="text-[8px] font-black uppercase text-primary border-primary/20">{options.texture}</Badge>}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-4xl font-black text-foreground tracking-tighter">${totalPrice.toFixed(2)}</div>
                        <p className="text-[10px] font-black text-green-500 uppercase tracking-widest mt-1">Priority Fulfillment</p>
                    </div>
                </div>

                <Button
                    onClick={handleAddToCart}
                    disabled={!options.image || isProcessing}
                    className="w-full h-16 rounded-[2rem] text-lg font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/40 bg-primary hover:bg-primary/90 transition-all hover:scale-[1.02] active:scale-95 group relative overflow-hidden"
                >
                    <span className="relative z-10 flex items-center">
                        Add to Collection
                        <ChevronRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </span>
                    {!options.image && <div className="absolute inset-0 bg-black/20" />}
                </Button>

                <div className="flex items-center justify-center gap-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground/30">
                    <div className="flex items-center gap-2 group cursor-help">
                        <ShieldCheck className="h-4 w-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                        Secure Checkout
                    </div>
                    <div className="flex items-center gap-2 group cursor-help">
                        <Rotate3d className="h-4 w-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                        30-Day Quality Gaurantee
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PlaymatControls;
