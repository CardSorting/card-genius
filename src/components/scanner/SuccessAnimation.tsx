interface SuccessAnimationProps {
  flyOffCard: string | null;
}

export const SuccessAnimation = ({ flyOffCard }: SuccessAnimationProps) => {
  if (!flyOffCard) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
      <div className="w-32 h-44 rounded-xl border-2 border-primary overflow-hidden shadow-2xl animate-fly-off">
        <img src={flyOffCard} alt="Scanned card" className="w-full h-full object-cover" />
      </div>
    </div>
  );
};
