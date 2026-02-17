import { ComponentProps } from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";

export type SortOption = "name" | "quantity" | "rarity" | "newest";

interface SortDrawerProps {
    value: SortOption;
    onValueChange: (v: SortOption) => void;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export const SortDrawer = ({
    value,
    onValueChange,
    open,
    onOpenChange
}: SortDrawerProps) => {
    const options: { value: SortOption; label: string }[] = [
        { value: "newest", label: "Newest First" },
        { value: "name", label: "Name (A-Z)" },
        { value: "quantity", label: "Quantity (High)" },
        { value: "rarity", label: "Rarity (High)" },
    ];

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="bottom" className="rounded-t-[20px] px-0 pb-safe">
                <SheetHeader className="px-6 pb-2 pt-4">
                    <SheetTitle className="text-left text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Sort By</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col">
                    {options.map((opt) => (
                        <button
                            key={opt.value}
                            onClick={() => {
                                onValueChange(opt.value);
                                onOpenChange(false);
                            }}
                            className={cn(
                                "flex items-center justify-between px-6 py-4 text-left transition-all active:bg-muted/50",
                                value === opt.value ? "bg-primary/5 text-primary font-bold" : "text-foreground font-medium"
                            )}
                        >
                            <span className="text-[13px]">{opt.label}</span>
                            {value === opt.value && <CheckCircle2 className="h-4 w-4" />}
                        </button>
                    ))}
                </div>
            </SheetContent>
        </Sheet>
    );
};
