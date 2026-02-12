import { useState, useRef } from "react";

type Props = {
  imageUrl: string | null;
  cardName: string;
  children: React.ReactNode;
};

const CardHoverPreview = ({ imageUrl, cardName, children }: Props) => {
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const timeout = useRef<ReturnType<typeof setTimeout>>();

  if (!imageUrl) return <>{children}</>;

  const handleEnter = (e: React.MouseEvent) => {
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => {
      setPos({ x: e.clientX, y: e.clientY });
      setShow(true);
    }, 300);
  };

  const handleMove = (e: React.MouseEvent) => {
    if (show) setPos({ x: e.clientX, y: e.clientY });
  };

  const handleLeave = () => {
    clearTimeout(timeout.current);
    setShow(false);
  };

  const previewX = pos.x + 20;
  const previewY = Math.min(pos.y - 100, window.innerHeight - 420);

  return (
    <div
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="contents"
    >
      {children}
      {show && (
        <div
          className="pointer-events-none fixed z-[100] animate-in fade-in-0 zoom-in-95 duration-150"
          style={{ left: previewX, top: Math.max(8, previewY) }}
        >
          <div className="overflow-hidden rounded-xl border border-border/50 bg-card/95 shadow-2xl backdrop-blur-xl">
            <img
              src={imageUrl}
              alt={cardName}
              className="h-[320px] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CardHoverPreview;
