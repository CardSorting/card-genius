import React from "react";
import { cn } from "@/lib/utils";
import { DollarSign, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface PriceMetricProps {
    value: number | null;
    label?: string;
    trend?: "up" | "down" | "stable";
    className?: string;
    size?: "sm" | "md" | "lg";
    isInteractive?: boolean;
    onClick?: (e?: React.MouseEvent) => void;
}

const PriceMetric = ({
    value,
    label = "Asset Value",
    trend,
    className,
    size = "md",
    isInteractive,
    onClick
}: PriceMetricProps) => {
    const isZero = value === 0 || value === null;

    return (
        <div
            onClick={onClick}
            className={cn(
                "flex flex-col group",
                isInteractive && "cursor-pointer",
                className
            )}
        >
            <div className="flex items-center gap-1.5 mb-1">
                <span className={cn(
                    "font-black uppercase tracking-widest text-muted-foreground/60 transition-colors group-hover:text-red-600/60",
                    size === "sm" ? "text-[8px]" : "text-[10px]"
                )}>
                    {label}
                </span>
                {trend === "up" && <TrendingUp className="h-2.5 w-2.5 text-emerald-500 animate-pulse" />}
                {trend === "down" && <TrendingDown className="h-2.5 w-2.5 text-red-500 animate-pulse" />}
                {trend === "stable" && <Minus className="h-2.5 w-2.5 text-blue-500" />}
            </div>

            <div className={cn(
                "flex items-baseline font-black tracking-tight tabular-nums transition-all",
                size === "sm" ? "text-sm" : size === "md" ? "text-xl" : "text-3xl",
                isZero ? "text-muted-foreground/40" : "text-foreground group-hover:text-red-600"
            )}>
                <DollarSign className={cn(
                    "shrink-0 mr-0.5 opacity-50",
                    size === "sm" ? "h-2.5 w-2.5" : size === "md" ? "h-4 w-4" : "h-6 w-6"
                )} />
                {value != null ? value.toFixed(2) : "?.??"}
            </div>

            {isInteractive && (
                <div className="mt-1 h-0.5 w-0 bg-red-600 transition-all group-hover:w-full" />
            )}
        </div>
    );
};

export default PriceMetric;
