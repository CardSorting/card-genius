import { Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ScannerViewfinderProps {
  cameraActive: boolean;
  candidatesCount: number;
  scanning: boolean;
  stability?: number;
  proximityWarning?: boolean;
  glareWarning?: boolean;
  tiltWarning?: boolean;
  brightnessWarning?: boolean;
  cornerHints?: {x:number, y:number}[] | null;
}

export const ScannerViewfinder = ({
  cameraActive,
  candidatesCount,
  scanning,
  stability = 1,
  proximityWarning = false,
  glareWarning = false,
  tiltWarning = false,
  brightnessWarning = false,
  cornerHints = null,
}: ScannerViewfinderProps) => {
  if (!cameraActive || candidatesCount > 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center z-20">
      {/* Ambient State Aura */}
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-1000 bg-primary/5 animate-pulse overflow-hidden",
          scanning ? "opacity-100" : "opacity-0"
        )}
      >
        {scanning && <div className="absolute inset-0 shimmer-effect opacity-30" />}
      </div>

      {/* Viewfinder Brackets */}
      <div className="relative h-[65%] w-[80%] max-w-[300px] transition-all duration-500">
        {/* Scanning Line Animation */}
        {scanning && <div className="scan-animation" />}

        {/* Corner brackets */}
        {[
          "left-0 top-0 rounded-tl-3xl border-l-[3px] border-t-[3px]",
          "right-0 top-0 rounded-tr-3xl border-r-[3px] border-t-[3px]",
          "left-0 bottom-0 rounded-bl-3xl border-l-[3px] border-b-[3px]",
          "right-0 bottom-0 rounded-br-3xl border-r-[3px] border-b-[3px]",
        ].map((style, i) => (
          <div
            key={i}
            className={cn(
              "absolute h-12 w-12 transition-all duration-500",
              style,
              scanning
                ? "border-primary scale-105 shadow-[0_0_25px_rgba(59,130,246,0.6)]"
                : "border-white/30"
            )}
          />
        ))}

        {/* Central Action Portal */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {scanning ? (
            <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-500">
              <div className="relative h-24 w-24 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-[3px] border-primary/20 animate-ping" />
                <div className="absolute inset-2 rounded-full border-[3px] border-primary/40 animate-pulse" />
                <div className="h-12 w-12 rounded-full border-[3px] border-primary border-t-transparent animate-spin shadow-[0_0_20px_rgba(59,130,246,0.5)]" />
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[11px] font-black text-primary uppercase tracking-[0.4em] drop-shadow-[0_0_10px_rgba(59,130,246,1)]">
                  Analyzing
                </span>
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="h-1 w-1 rounded-full bg-primary animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-6 opacity-60">
              <div className="relative h-20 w-20 group">
                <div className="absolute inset-0 rounded-full border-2 border-white/10 animate-spin-slow" />
                <div className="absolute inset-2 rounded-full border border-white/5 border-dashed animate-spin-slow reverse" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Camera className="h-8 w-8 text-white/40 group-hover:text-white/60 transition-colors" />
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em]">
                  Ready to Capture
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hint text at the bottom */}
      {!scanning && (
        <div className="mt-12 flex flex-col items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-700">
          {glareWarning && (
            <Badge variant="destructive" className="bg-red-500/20 text-red-400 border-red-500/50 animate-pulse uppercase text-[9px] tracking-widest font-black py-0.5 px-2">
              Glare Detected
            </Badge>
          )}
          {proximityWarning && (
            <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/30 uppercase text-[9px] tracking-widest font-black py-0.5 px-2">
              Move Closer
            </Badge>
          )}
          {stability === 0 && (
            <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/30 uppercase text-[9px] tracking-widest font-black py-0.5 px-2">
              Hold Steady
            </Badge>
          )}
          {tiltWarning && (
            <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500/30 uppercase text-[9px] tracking-widest font-black py-0.5 px-2 animate-bounce">
              Hold Phone Flat
            </Badge>
          )}
          {brightnessWarning && (
            <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/30 uppercase text-[9px] tracking-widest font-black py-0.5 px-2">
              Low Light
            </Badge>
          )}
          <p className="text-[11px] font-medium text-white/30 uppercase tracking-[0.3em]">
            Align card & tap button
          </p>
          <button 
            onClick={() => {
              (window as any).dispatchEvent(new CustomEvent('triggerManualSearch'));
            }}
            className="mt-2 pointer-events-auto px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 active:scale-95 transition-all text-[10px] font-black uppercase tracking-widest text-primary/80"
          >
            Manual Search
          </button>
        </div>
      )}

      {/* Phase 7: Dynamic Corner Hints */}
      {cameraActive && cornerHints && (
        <svg className="absolute inset-0 pointer-events-none z-30 h-full w-full overflow-visible">
          <polygon
            points={cornerHints.map(c => `${c.x * 100}%,${c.y * 100}%`).join(' ')}
            fill="rgba(59, 130, 246, 0.1)"
            stroke="rgba(59, 130, 246, 0.6)"
            strokeWidth="2"
            strokeDasharray="4 4"
            className="animate-pulse"
          />
          {cornerHints.map((c, i) => (
            <circle
              key={i}
              cx={`${c.x * 100}%`}
              cy={`${c.y * 100}%`}
              r="4"
              fill="#3b82f6"
              className="animate-bounce"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </svg>
      )}
    </div>
  );
};
