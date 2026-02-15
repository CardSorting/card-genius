import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { mtgFormats } from "./types";

interface MtgOptionsProps {
    mtgFormat: string;
    setMtgFormat: (val: string) => void;
}

export function MtgOptions({ mtgFormat, setMtgFormat }: MtgOptionsProps) {
    return (
        <div className="space-y-4 p-4 rounded-xl border border-primary/10 bg-primary/5">
            <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">MTG Format</Label>
                <Select value={mtgFormat} onValueChange={setMtgFormat}>
                    <SelectTrigger className="w-full bg-background">
                        <SelectValue placeholder="Select Format" />
                    </SelectTrigger>
                    <SelectContent>
                        {mtgFormats.map((f) => (
                            <SelectItem key={f.id} value={f.id}>{f.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}

interface PokemonOptionsProps {
    energyRatio: number;
    setEnergyRatio: (val: number) => void;
}

export function PokemonOptions({ energyRatio, setEnergyRatio }: PokemonOptionsProps) {
    return (
        <div className="space-y-4 p-4 rounded-xl border border-primary/10 bg-primary/5">
            <div className="space-y-3">
                <div className="flex justify-between items-center">
                    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Energy Balance</Label>
                    <span className="text-xs font-mono font-bold text-primary">{energyRatio}% Energy</span>
                </div>
                <Slider
                    value={[energyRatio]}
                    onValueChange={(vals) => setEnergyRatio(vals[0])}
                    min={10}
                    max={40}
                    step={1}
                    className="py-2"
                />
                <p className="text-[10px] text-muted-foreground leading-tight italic">
                    Higher ratio adds more Basic Energy and searchers to prevent bricking.
                </p>
            </div>
        </div>
    );
}

interface YgoOptionsProps {
    focusExtraDeck: boolean;
    setFocusExtraDeck: (val: boolean) => void;
}

export function YgoOptions({ focusExtraDeck, setFocusExtraDeck }: YgoOptionsProps) {
    return (
        <div className="space-y-4 p-4 rounded-xl border border-primary/10 bg-primary/5">
            <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Extra Deck Priority</Label>
                    <p className="text-[10px] text-muted-foreground leading-tight">
                        Optimize ratios for Synchro, Xyz, and Link plays.
                    </p>
                </div>
                <Switch
                    checked={focusExtraDeck}
                    onCheckedChange={setFocusExtraDeck}
                />
            </div>
        </div>
    );
}
