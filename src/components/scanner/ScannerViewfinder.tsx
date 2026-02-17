import { Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ScannerViewfinderProps {
  cameraActive: boolean;
  candidatesCount: number;
  cooldownRemaining: number;
  AUTO_SCAN_COOLDOWN_MS: number;
  scanning: boolean;
  stableFrameCount: number;
  hasMoved: boolean;
  proximityWarning: boolean;
  glareWarning: boolean;
}

export const ScannerViewfinder = ({
  cameraActive,
  candidatesCount,
  cooldownRemaining,
  AUTO_SCAN_COOLDOWN_MS,
  scanning,
  stableFrameCount,
  hasMoved,
  proximityWarning,
  glareWarning
}: ScannerViewfinderProps) => {
  if (!cameraActive || candidatesCount > 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center z-20">
      {/* Ambient State Aura */}
      <div
        className={cn(
          "absolute inset-0 transition-all duration-1000",
          cooldownRemaining > 0 ? "bg-black/40 animate-aura" :
            stableFrameCount > 0 ? "bg-primary/20 animate-aura" :
              hasMoved ? "bg-blue-500/10 animate-metronome" : "bg-white/5 animate-metronome"
        )}
      />

      {/* Viewfinder Brackets */}
      <div className="relative h-[65%] w-[80%] max-w-[300px] transition-all duration-500">
        {/* Corner brackets */}
        {[
          "left-0 top-0 rounded-tl-2xl border-l-4 border-t-4",
          "right-0 top-0 rounded-tr-2xl border-r-4 border-t-4",
          "left-0 bottom-0 rounded-bl-2xl border-l-4 border-b-4",
          "right-0 bottom-0 rounded-br-2xl border-r-4 border-b-4",
        ].map((style, i) => (
          <div
            key={i}
            className={cn(
              "absolute h-10 w-10 transition-all duration-300",
              style,
              cooldownRemaining > 0
                ? "border-white/10"
                : stableFrameCount > 0
                  ? "border-primary scale-95 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                  : "border-white/40 animate-breathe"
            )}
          />
        ))}

        {/* Central Action Portal */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {cooldownRemaining > 0 ? (
            <div className="flex flex-col items-center gap-3 animate-in fade-in zoom-in duration-300">
              <div className="relative h-20 w-20 flex items-center justify-center">
                <svg className="h-full w-full rotate-[-90deg]">
                  <circle
                    cx="40"
                    cy="40"
                    r="36"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="text-white/5"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="36"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeDasharray={226}
                    strokeDashoffset={226 * (cooldownRemaining / AUTO_SCAN_COOLDOWN_MS)}
                    className="text-primary/40 transition-all duration-100 ease-linear"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-black tabular-nums text-white/90">
                    {Math.ceil(cooldownRemaining / 1000)}s
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Badge variant="outline" className="bg-black/60 border-white/10 text-[8px] uppercase tracking-[0.3em] px-3 py-0.5 text-white/60">
                  Cooldown
                </Badge>
                <span className="text-[10px] font-black text-primary animate-pulse uppercase tracking-widest">
                  Swap Card
                </span>
              </div>
            </div>
          ) : scanning ? (
            <div className="flex flex-col items-center gap-3 animate-portal">
              <div className="h-14 w-14 rounded-full border-4 border-primary border-t-transparent animate-spin shadow-[0_0_20px_rgba(59,130,246,0.5)]" />
              <span className="text-xs font-black text-primary uppercase tracking-[0.4em] drop-shadow-md">
                Indexing
              </span>
            </div>
          ) : stableFrameCount > 0 ? (
            <div className="flex flex-col items-center gap-4 scale-110 transition-transform duration-300">
              <div className="relative h-20 w-20 flex items-center justify-center">
                <svg className="h-full w-full rotate-[-90deg]">
                  {[0, 1, 2].map(i => (
                    <circle
                      key={i}
                      cx="40"
                      cy="40"
                      r="34"
                      fill="transparent"
                      stroke="currentColor"
                      strokeWidth="6"
                      strokeDasharray="68 3"
                      strokeDashoffset={-(71 * i)}
                      className={cn(
                        "transition-all duration-500",
                        stableFrameCount > i ? "text-primary opacity-100" : "text-white/10 opacity-30"
                      )}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className={cn("h-4 w-4 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.3)] transition-all duration-300", stableFrameCount >= 3 ? "bg-primary scale-150" : "bg-white/40")} />
                </div>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-black text-white uppercase tracking-[0.3em] bg-primary/90 px-5 py-1 rounded-full shadow-2xl">
                  Stay Still
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 opacity-100">
              {!hasMoved && cooldownRemaining === 0 ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="relative h-16 w-16">
                    <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-metronome" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-8 w-8 rounded-full bg-white/5 animate-pulse" />
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.5em]">
                    Ready for next
                  </span>
                </div>
              ) : (
                <>
                  <div className="relative h-16 w-16 group">
                    <div className="absolute inset-0 rounded-full border-2 border-white/5 animate-spin-slow" />
                    <div className="absolute inset-2 rounded-full border border-white/10 border-dashed animate-spin-slow reverse" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Camera className="h-6 w-6 text-white/20" />
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] translate-y-1">
                    Ready
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Warnings Overlay */}
        <div className="absolute -top-16 left-0 right-0 flex flex-col items-center gap-2">
          {proximityWarning && (
            <div className="px-4 py-2 rounded-xl bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest animate-bounce shadow-2xl border-2 border-amber-400">
              Move Closer
            </div>
          )}
          {glareWarning && (
            <div className="px-4 py-2 rounded-xl bg-red-600 text-white text-[10px] font-black uppercase tracking-widest animate-pulse shadow-2xl border-2 border-red-500">
              Avoid Glare
            </div>
          )}
        </div>
      </div>

      {/* Hint text at the bottom of viewfinder */}
      {!cooldownRemaining && !scanning && !stableFrameCount && (
        <p className="mt-8 text-[11px] font-medium text-white/40 uppercase tracking-[0.2em] animate-pulse">
          Align card within brackets
        </p>
      )}
    </div>
  );
};
