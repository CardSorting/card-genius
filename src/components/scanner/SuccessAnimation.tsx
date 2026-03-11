interface SuccessAnimationProps {
  flyOffCard: string | null;
  tip?: string | null;
}

export const SuccessAnimation = ({ flyOffCard, tip }: SuccessAnimationProps) => {
  if (!flyOffCard) return null;

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center z-50 pointer-events-none">
      <div className="w-32 h-44 rounded-xl border-2 border-primary overflow-hidden shadow-2xl animate-fly-off">
        <img src={flyOffCard} alt="Scanned card" className="w-full h-full object-cover" />
      </div>
      {tip && (
        <div className="mt-8 px-6 py-3 rounded-2xl bg-black/60 backdrop-blur-xl border border-white/10 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <p className="text-[11px] font-bold text-primary/90 uppercase tracking-[0.2em] mb-1">Expert Insight</p>
          <p className="text-xs text-white/90 font-medium max-w-[200px] text-center leading-relaxed">
            {tip}
          </p>
        </div>
      )}
    </div>
  );
};
