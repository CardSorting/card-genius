import React from "react";
import { cn } from "@/lib/utils";

interface BillingToggleProps {
    isYearly: boolean;
    onChange: (isYearly: boolean) => void;
}

const BillingToggle = ({ isYearly, onChange }: BillingToggleProps) => {
    return (
        <div className="flex items-center justify-center gap-4">
            <span className={cn("text-sm font-medium transition-colors", !isYearly ? "text-foreground" : "text-muted-foreground")}>
                Monthly
            </span>
            <button
                onClick={() => onChange(!isYearly)}
                className="relative h-7 w-12 rounded-full bg-muted p-1 transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ring-offset-background"
                aria-label="Toggle billing cycle"
            >
                <div
                    className={cn(
                        "h-5 w-5 rounded-full bg-primary shadow-sm transition-transform duration-200 ease-in-out",
                        isYearly ? "translate-x-5" : "translate-x-0"
                    )}
                />
            </button>
            <div className="flex items-center gap-2">
                <span className={cn("text-sm font-medium transition-colors", isYearly ? "text-foreground" : "text-muted-foreground")}>
                    Yearly
                </span>
                <span className="inline-flex items-center rounded-full bg-red-600/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-red-600 ring-1 ring-inset ring-red-600/20">
                    Save 20%
                </span>
            </div>
        </div>
    );
};

export default BillingToggle;
