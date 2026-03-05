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
    Rotate3d,
    Sparkles,
    ScanLine,
    Sun,
    Contrast,
    Eye,
    Monitor,
    Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
    buttonText?: string;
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
    uploadProgress,
    buttonText = "Commit Build"
}: PlaymatControlsProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
            {/* Step 1: Upload */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-black ring-4 ring-primary/10">1</div>
                        <h3 className="text-xl font-black tracking-tight uppercase italic scale-y-95">Upload Artwork</h3>
                    </div>
                    {options.image && !isProcessing && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-[10px] font-black uppercase tracking-widest h-7 px-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg"
                        >
                            Change File
                        </Button>
                    )}
                </div>

                <div
                    className={cn(
                        "relative h-64 rounded-[2.5rem] border-2 border-dashed transition-all flex flex-col items-center justify-center gap-4 group overflow-hidden",
                        dragActive ? "border-primary bg-primary/5" : "border-white/10 hover:border-white/20 hover:bg-muted/20",
                        options.image && !isProcessing ? "border-primary/40 bg-primary/5 shadow-inner" : "bg-muted/10 shadow-2xl"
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
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                        accept="image/jpeg,image/png"
                        onChange={handleFileInput}
                        disabled={isProcessing}
                    />

                    {isProcessing ? (
                        <div className="w-full h-full p-12 flex flex-col items-center justify-center space-y-8 bg-black/60 backdrop-blur-sm z-30 animate-in fade-in duration-500">
                            <div className="relative w-full max-w-[200px] aspect-[24/14] bg-white/5 border border-white/10 rounded-xl overflow-hidden shadow-2xl">
                                {options.image && <img src={options.image} className="w-full h-full object-cover opacity-50 contrast-125 scale-110" alt="Scanning" />}
                                <div className="absolute inset-x-0 h-1 bg-primary shadow-[0_0_20px_2px_rgba(var(--primary),0.8)] animate-scan-y z-40" />
                                <div className="absolute inset-0 bg-primary/10 animate-pulse" />
                            </div>

                            <div className="w-full space-y-4 text-center">
                                <div className="space-y-1">
                                    <p className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center justify-center gap-2">
                                        <ScanLine className="h-4 w-4 animate-spin-slow" />
                                        Analyzing Pixels
                                    </p>
                                    <p className="text-[10px] text-muted-foreground font-medium italic">Generating thermal print profile...</p>
                                </div>
                                <div className="space-y-2 max-w-[240px] mx-auto">
                                    <Progress value={uploadProgress} className="h-1 bg-white/5" />
                                    <p className="text-[10px] font-black text-muted-foreground/50 tracking-[0.2em]">{uploadProgress}% COMPLETE</p>
                                </div>
                            </div>
                        </div>
                    ) : options.image ? (
                        <div className="flex flex-col items-center gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                            <div className="relative">
                                <div className="h-20 w-20 bg-primary/20 rounded-[2rem] flex items-center justify-center ring-4 ring-primary/5 shadow-2xl">
                                    <Check className="h-10 w-10 text-primary" />
                                </div>
                                <div className="absolute -top-1 -right-1 h-6 w-6 bg-primary rounded-full flex items-center justify-center border-4 border-background animate-bounce-subtle">
                                    <Sparkles className="h-3 w-3 text-white" />
                                </div>
                            </div>
                            <div className="text-center space-y-3">
                                <div>
                                    <p className="text-sm font-black uppercase tracking-tighter italic">Artwork Scaled</p>
                                    <div className="flex items-center justify-center gap-3 mt-1">
                                        <Badge variant="outline" className="text-[9px] font-black tracking-widest bg-white/5 border-white/10 px-2 py-0.5">
                                            {options.resolution ? `${options.resolution.width} x ${options.resolution.height}` : "Detected"}
                                        </Badge>
                                        <div className="h-1 w-1 rounded-full bg-white/20" />
                                        <Badge variant="outline" className={cn(
                                            "text-[9px] font-black tracking-widest border-2 px-2 py-0.5 transition-all duration-500",
                                            options.dpi && options.dpi >= 300 ? "text-green-500 border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.1)]" : "text-yellow-500 border-yellow-500/30"
                                        )}>
                                            {options.dpi} DPI
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center text-center group-hover:scale-[1.02] transition-transform duration-500 px-6">
                            <div className="h-20 w-20 bg-white/5 rounded-[2.5rem] flex items-center justify-center mb-6 group-hover:bg-primary/10 group-hover:text-primary transition-all shadow-2xl border border-white/5 group-hover:rotate-12">
                                <Upload className="h-8 w-8" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm font-black tracking-tight uppercase italic">Drop Your Masterpiece</p>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.1em] opacity-60 leading-relaxed">
                                    Industrial 300 DPI Thermal Standard<br />
                                    <span className="text-primary/70">Support: JPG, PNG, PSD-Export</span>
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {options.quality === "low" && !isProcessing && (
                    <div className="flex items-start gap-4 p-5 rounded-[2rem] bg-red-500/5 border border-red-500/20 text-red-500 animate-in slide-in-from-top-2">
                        <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                            <p className="text-xs font-black uppercase tracking-widest italic">Low Fidelity Signal</p>
                            <p className="text-[10px] font-medium leading-relaxed opacity-80">
                                This image will print at <span className="font-black underline underline-offset-2 decoration-1">{options.dpi} DPI</span>.
                                Detail loss is likely. For tournament crispness, upscale to <span className="font-black text-red-400">3675 x 2175</span>.
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Step 2: Professional Tools */}
            {options.image && (
                <div className="space-y-4 pt-2 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-black ring-4 ring-primary/10">2</div>
                        <h3 className="text-xl font-black tracking-tight uppercase italic">Print Adjustment</h3>
                    </div>

                    <Card className="bg-white/5 border-white/10 rounded-[2rem] overflow-hidden shadow-2xl backdrop-blur-md">
                        <CardContent className="p-6 space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">Brightness</Label>
                                        <span className="text-[9px] font-black text-primary">{options.brightness}%</span>
                                    </div>
                                    <Slider
                                        value={[options.brightness]}
                                        min={50}
                                        max={150}
                                        step={1}
                                        onValueChange={([val]) => updateOptions({ brightness: val })}
                                    />
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">Contrast</Label>
                                        <span className="text-[9px] font-black text-primary">{options.contrast}%</span>
                                    </div>
                                    <Slider
                                        value={[options.contrast]}
                                        min={50}
                                        max={150}
                                        step={1}
                                        onValueChange={([val]) => updateOptions({ contrast: val })}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-4 items-center justify-between border-t border-white/5 pt-6">
                                <div className="flex items-center gap-6">
                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            id="safe-zone"
                                            checked={options.showSafeZone}
                                            onCheckedChange={(val) => updateOptions({ showSafeZone: val })}
                                        />
                                        <Label htmlFor="safe-zone" className="text-[10px] font-bold uppercase tracking-widest cursor-pointer flex items-center gap-2">
                                            <Shield className="h-3 w-3 text-red-500/50" />
                                            Safe Zone
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            id="thermal"
                                            checked={options.thermalMap}
                                            onCheckedChange={(val) => updateOptions({ thermalMap: val })}
                                        />
                                        <Label htmlFor="thermal" className="text-[10px] font-bold uppercase tracking-widest cursor-pointer flex items-center gap-2">
                                            <Eye className="h-3 w-3 text-blue-500/50" />
                                            Print Density
                                        </Label>
                                    </div>
                                </div>

                                <Tabs value={options.scene} onValueChange={(val: any) => updateOptions({ scene: val })} className="scale-75 origin-right">
                                    <TabsList className="bg-white/5 border border-white/10 rounded-lg p-0.5">
                                        <TabsTrigger value="minimal" className="text-[10px] font-black text-white/50 data-[state=active]:bg-primary data-[state=active]:text-white">MIN</TabsTrigger>
                                        <TabsTrigger value="desk" className="text-[10px] font-black text-white/50 data-[state=active]:bg-primary data-[state=active]:text-white italic">DESK</TabsTrigger>
                                        <TabsTrigger value="tournament" className="text-[10px] font-black text-white/50 data-[state=active]:bg-primary data-[state=active]:text-white italic">STAGE</TabsTrigger>
                                    </TabsList>
                                </Tabs>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Step 3: Premium Options */}
            <div className="space-y-4 pt-4">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-black ring-4 ring-primary/10">
                        {options.image ? 3 : 2}
                    </div>
                    <h3 className="text-xl font-black tracking-tight uppercase italic">Custom Specs</h3>
                </div>

                <Card className="bg-white/5 border-white/10 overflow-hidden shadow-2xl rounded-[2.5rem] backdrop-blur-sm">
                    <CardContent className="p-0 divide-y divide-white/5">
                        <div className="p-6 flex items-center justify-between group hover:bg-white/[0.04] transition-all">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Label className="text-sm font-black uppercase tracking-tight cursor-pointer">Lock-Stitched Edge</Label>
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Info className="h-3 w-3 text-muted-foreground/30 cursor-help group-hover:text-primary/70 transition-colors" />
                                            </TooltipTrigger>
                                            <TooltipContent className="bg-popover/90 backdrop-blur-xl border-white/10 p-3">
                                                <p className="text-[10px] w-52 font-medium leading-relaxed italic">Double-threaded perimeter stitching. Indestructible bond between fabric and rubber.</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </div>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">+$5.00 • Lifetime Structural Bond</p>
                            </div>
                            <Switch
                                checked={options.stitching}
                                onCheckedChange={(val) => updateOptions({ stitching: val })}
                                className="data-[state=checked]:bg-primary scale-110"
                            />
                        </div>
                        <div className="p-6 flex items-center justify-between group hover:bg-white/[0.04] transition-all">
                            <div className="space-y-1">
                                <Label className="text-sm font-black uppercase tracking-tight italic">4mm Apex Heavy Base</Label>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">+$4.00 • Non-Slip High Density</p>
                            </div>
                            <Switch
                                checked={options.premiumRubber}
                                onCheckedChange={(val) => updateOptions({ premiumRubber: val })}
                                className="data-[state=checked]:bg-primary scale-110"
                            />
                        </div>
                        <div className="p-6 flex items-center justify-between group hover:bg-white/[0.04] transition-all">
                            <div className="space-y-1">
                                <Label className="text-sm font-black uppercase tracking-tight">Texture Weave</Label>
                                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Satin Speed is +$3.00</p>
                            </div>
                            <Select
                                value={options.texture}
                                onValueChange={(val: any) => updateOptions({ texture: val })}
                            >
                                <SelectTrigger className="w-40 bg-black/40 border-white/10 h-10 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl shadow-2xl hover:border-primary/50 transition-colors">
                                    <SelectValue placeholder="Texture" />
                                </SelectTrigger>
                                <SelectContent className="bg-popover/95 backdrop-blur-2xl border-white/10 rounded-2xl">
                                    <SelectItem value="standard" className="text-[10px] font-black uppercase tracking-widest py-3 hover:text-primary">Standard Mesh</SelectItem>
                                    <SelectItem value="satin" className="text-[10px] font-black uppercase tracking-widest py-3 text-primary">Satin Speed</SelectItem>
                                    <SelectItem value="rough" className="text-[10px] font-black uppercase tracking-widest py-3">Control Grit</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Summary & CTA */}
            <div className="pt-8 border-t border-white/10 space-y-8 animate-in fade-in duration-1000 delay-500">
                <div className="flex items-end justify-between px-4">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                            <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.4em] italic">Print Status: Ready</h4>
                        </div>
                        <div className="space-y-1">
                            <p className="text-xs font-black uppercase tracking-widest text-foreground/90">Forge Edition 24x14 Custom</p>
                            <p className="text-[9px] font-medium text-muted-foreground tracking-wide italic">Verified Industrial Grade Printing</p>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-4">
                            {options.stitching && <Badge className="text-[8px] font-black uppercase tracking-[0.2em] bg-primary/10 text-primary border-primary/20 rounded-md">Stitched</Badge>}
                            {options.premiumRubber && <Badge className="text-[8px] font-black uppercase tracking-[0.2em] bg-primary/10 text-primary border-primary/20 rounded-md">Pro-Base</Badge>}
                            {options.texture !== 'standard' && <Badge className="text-[8px] font-black uppercase tracking-[0.2em] bg-primary/10 text-primary border-primary/20 rounded-md italic">{options.texture}</Badge>}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-5xl font-black text-foreground tracking-tighter italic scale-y-95 origin-bottom-right leading-none drop-shadow-2xl">
                            ${totalPrice.toFixed(2)}
                        </div>
                        <p className="text-[9px] font-black text-green-500 uppercase tracking-[0.3em] mt-3 animate-pulse italic">Priority Fulfillment Live</p>
                    </div>
                </div>

                <div className="space-y-5 px-2">
                    <Button
                        onClick={handleAddToCart}
                        disabled={!options.image || isProcessing}
                        className="w-full h-20 rounded-[2.5rem] text-xl font-black uppercase tracking-[0.4em] shadow-[0_25px_50px_-12px_rgba(var(--primary),0.6)] bg-primary hover:bg-primary/90 transition-all hover:scale-[1.02] active:scale-95 group relative overflow-hidden ring-8 ring-primary/5 hover:ring-primary/10"
                    >
                        <span className="relative z-10 flex items-center italic">
                            {buttonText}
                            <ChevronRight className="h-6 w-6 ml-4 group-hover:translate-x-2 transition-transform" />
                        </span>
                        {!options.image && <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center text-[10px] tracking-[0.6em] italic font-black text-white/40">Artwork Required for Commitment</div>}
                    </Button>

                    <div className="flex items-center justify-center gap-12 text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground/30">
                        <div className="flex items-center gap-2 group cursor-help hover:text-foreground/60 transition-colors">
                            <ShieldCheck className="h-4 w-4 group-hover:text-primary transition-colors" />
                            Secure Layer
                        </div>
                        <div className="flex items-center gap-2 group cursor-help hover:text-foreground/60 transition-colors">
                            <Monitor className="h-4 w-4 group-hover:text-primary transition-colors" />
                            WYSIWYG Accuracy
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PlaymatControls;
