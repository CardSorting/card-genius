import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Sword, Shield, Zap, Scale, Wand2, Target } from "lucide-react";

interface RefineOptionsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onRefine: (feedback: string) => void;
    isLoading: boolean;
}

const refineOptions = [
    { id: "more-aggro", label: "More Aggressive", desc: "Lower curve, faster threats", icon: Sword, color: "text-red-500" },
    { id: "more-control", label: "More Control", desc: "Add interaction & comprehensive answers", icon: Shield, color: "text-blue-500" },
    { id: "fix-consistency", label: "Fix Consistency", desc: "improve engine & searchers", icon: Scale, color: "text-green-500" },
    { id: "fix-mana", label: "Fix Mana/Energy", desc: "Optimize lands & acceleration", icon: Zap, color: "text-yellow-500" },
    { id: "find-tech", label: "Find Tech Cards", desc: "Add spicy 1-of answers", icon: Sparkles, color: "text-purple-500" },
    { id: "custom", label: "Custom Request", desc: "Specific instructions", icon: Wand2, color: "text-foreground" },
];

export function RefineOptionsDialog({ open, onOpenChange, onRefine, isLoading }: RefineOptionsDialogProps) {
    const [selectedOption, setSelectedOption] = useState("fix-consistency");
    const [customFeedback, setCustomFeedback] = useState("");

    const handleRefine = () => {
        if (selectedOption === "custom") {
            onRefine(customFeedback);
        } else {
            const option = refineOptions.find(o => o.id === selectedOption);
            onRefine(option ? `${option.label}: ${option.desc}` : customFeedback);
        }
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Target className="h-5 w-5 text-primary" />
                        Refine Strategy
                    </DialogTitle>
                    <DialogDescription>
                        How should the AI polishes this deck? Choose a focus area.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <RadioGroup value={selectedOption} onValueChange={setSelectedOption} className="grid grid-cols-2 gap-4">
                        {refineOptions.map((option) => (
                            <div key={option.id}>
                                <RadioGroupItem value={option.id} id={option.id} className="peer sr-only" />
                                <Label
                                    htmlFor={option.id}
                                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all h-full"
                                >
                                    <option.icon className={`mb-3 h-6 w-6 ${option.color}`} />
                                    <span className="font-semibold text-sm">{option.label}</span>
                                    <span className="text-[10px] text-muted-foreground text-center mt-1">{option.desc}</span>
                                </Label>
                            </div>
                        ))}
                    </RadioGroup>

                    {selectedOption === "custom" && (
                        <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                            <Label htmlFor="feedback">Your Instructions</Label>
                            <Textarea
                                id="feedback"
                                placeholder="e.g., 'Add more removal', 'Make it budget friendly', 'Focus on the VMAX combo'..."
                                value={customFeedback}
                                onChange={(e) => setCustomFeedback(e.target.value)}
                                className="resize-none"
                            />
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button onClick={handleRefine} disabled={isLoading || (selectedOption === "custom" && !customFeedback.trim())}>
                        {isLoading ? "Refining..." : "Apply Refinement"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
