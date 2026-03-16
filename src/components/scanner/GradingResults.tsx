import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, AlertCircle, ScanText, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GradingResult {
  centering: { score: number; notes: string };
  corners: { score: number; notes: string };
  edges: { score: number; notes: string };
  surface: { score: number; notes: string };
  overall: { grade: string; score: number; label: string };
}

interface GradingResultsProps {
  result: GradingResult;
  onReset: () => void;
}

export const GradingResults = ({ result, onReset }: GradingResultsProps) => {
  const categories = [
    { label: "Centering", value: result.centering.score, notes: result.centering.notes, icon: ScanText },
    { label: "Corners", value: result.corners.score, notes: result.corners.notes, icon: CheckCircle2 },
    { label: "Edges", value: result.edges.score, notes: result.edges.notes, icon: AlertCircle },
    { label: "Surface", value: result.surface.score, notes: result.surface.notes, icon: Info },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 9.5) return "text-emerald-400";
    if (score >= 8.5) return "text-blue-400";
    if (score >= 7.0) return "text-amber-400";
    return "text-rose-400";
  };

  const getProgressColor = (score: number) => {
    if (score >= 9.5) return "bg-emerald-500";
    if (score >= 8.5) return "bg-blue-500";
    if (score >= 7.0) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-10">
      {/* Overall Score Hero */}
      <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-zinc-900 to-black border border-white/5 p-8 shadow-2xl">
        <div className="absolute top-0 right-0 p-4">
          <Badge className="bg-primary/20 text-primary border-primary/20 uppercase tracking-widest text-[10px] font-black">AI Assessment</Badge>
        </div>
        
        <div className="flex flex-col items-center text-center gap-2">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/60">Estimated Grade</p>
          <h2 className="text-7xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40 leading-none py-2">
            {result.overall.grade}
          </h2>
          <div className="h-1 w-20 bg-primary/40 rounded-full mb-2" />
          <p className="text-xs font-bold text-muted-foreground">{result.overall.label}</p>
        </div>

        {/* Animated Background Decorative Elements */}
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none" />
      </div>

      {/* Sub-grades Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => (
          <Card key={cat.label} className="bg-zinc-900/40 border-white/5 rounded-3xl p-5 hover:bg-zinc-900/60 transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-white/5 border border-white/5">
                  <cat.icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <h3 className="font-black uppercase tracking-wider text-xs">{cat.label}</h3>
              </div>
              <span className={cn("text-2xl font-black italic tracking-tighter", getScoreColor(cat.value))}>
                {cat.value.toFixed(1)}
              </span>
            </div>
            
            <Progress 
                value={cat.value * 10} 
                className="h-1.5 bg-white/5 shadow-inner rounded-full overflow-hidden" 
                // Using a custom class for indicator color if possible, or mapping via style
            />
            
            <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground italic font-medium">
              "{cat.notes}"
            </p>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-3 mt-4">
        <button
          onClick={onReset}
          className="w-full py-4 rounded-2xl bg-white text-black font-black uppercase tracking-widest text-xs hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl"
        >
          Scan Another Card
        </button>
        <p className="text-[9px] text-center text-muted-foreground/40 uppercase tracking-[0.2em] font-bold">
          Estimates are for entertainment purposes only and do not guarantee final grades from third-party services.
        </p>
      </div>
    </div>
  );
};
