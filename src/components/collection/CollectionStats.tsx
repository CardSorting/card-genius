import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

const ygoAttrColors: Record<string, string> = {
    DARK: "bg-purple-700 text-white", LIGHT: "bg-yellow-300 text-yellow-900",
    WATER: "bg-blue-500 text-white", FIRE: "bg-red-500 text-white",
    EARTH: "bg-amber-700 text-white", WIND: "bg-green-500 text-white",
    DIVINE: "bg-yellow-500 text-yellow-900",
};

interface StatDistribution {
    name: string;
    count: number;
    percentage: number;
}

interface CollectionStatsProps {
    typeDistribution: StatDistribution[];
    game: string;
    recentCardName?: string;
    recentCardSet?: string;
    totalValue: number;
    pricedCount: number;
    uniqueCount: number;
}

export const CollectionStats = ({
    typeDistribution,
    game,
    recentCardName,
    recentCardSet,
    totalValue,
    pricedCount,
    uniqueCount,
}: CollectionStatsProps) => {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="group rounded-2xl border bg-card p-4 shadow-sm transition-all hover:shadow-md overflow-hidden relative">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Distribution</p>
                <div className="flex h-6 w-full gap-0.5 rounded-sm overflow-hidden mt-1">
                    {typeDistribution.slice(0, 5).map((type) => (
                        <TooltipProvider key={type.name}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div
                                        className={cn(
                                            "h-full transition-all hover:brightness-110",
                                            game === "yugioh" ? ygoAttrColors[type.name] : "bg-primary"
                                        )}
                                        style={{ width: `${type.percentage}%` }}
                                    />
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p className="font-bold">{type.name}: {type.count}</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    ))}
                </div>
                <p className="text-[10px] font-medium text-muted-foreground mt-2 truncate">
                    {typeDistribution[0]?.name || "None"} is dominant
                </p>
            </div>

            <div className="group rounded-2xl border bg-card p-4 shadow-sm transition-all hover:shadow-md">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Recent Add</p>
                <p className="text-lg font-black truncate leading-tight">{recentCardName || "---"}</p>
                <p className="text-[10px] font-medium text-muted-foreground mt-1">{recentCardSet || "Library entry"}</p>
            </div>

            <div className="group rounded-2xl border bg-card p-4 shadow-sm transition-all hover:shadow-md">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
                    <DollarSign className="h-3 w-3" /> Collection Value
                </p>
                <p className="text-xl font-black tracking-tight leading-tight">
                    ${totalValue.toFixed(2)}
                </p>
                <p className="text-[10px] font-medium text-muted-foreground mt-1">{pricedCount} of {uniqueCount} priced</p>
            </div>
        </div>
    );
};
