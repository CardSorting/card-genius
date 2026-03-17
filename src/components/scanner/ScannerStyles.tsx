export const ScannerStyles = () => {
  return (
    <style>{`
      @keyframes scan-line {
        0% { top: 10%; opacity: 0; }
        10% { opacity: 1; }
        90% { opacity: 1; }
        100% { top: 90%; opacity: 0; }
      }
      .scan-animation {
        position: absolute;
        left: 5%;
        right: 5%;
        height: 2px;
        background: linear-gradient(to right, transparent, #3b82f6, transparent);
        box-shadow: 0 0 15px 2px #3b82f6;
        z-index: 25;
        animation: scan-line 2s ease-in-out infinite;
      }
      @keyframes spin-slow {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      .animate-spin-slow {
        animation: spin-slow 3s linear infinite;
      }
      @keyframes breathe {
        0%, 100% { transform: scale(1); opacity: 0.8; }
        50% { transform: scale(1.05); opacity: 1; }
      }
      .animate-breathe {
        animation: breathe 2s ease-in-out infinite;
      }
      @keyframes portal-pulse {
        0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
        70% { transform: scale(1.05); box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
        100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
      }
      .animate-portal {
        animation: portal-pulse 1.5s infinite;
      }
      @keyframes aura-pulse {
        0%, 100% { opacity: 0.05; }
        50% { opacity: 0.15; }
      }
      .animate-aura {
        animation: aura-pulse 4s ease-in-out infinite;
      }
      @keyframes fly-to-tray {
        0% { transform: scale(1) translate(0, 0); opacity: 1; border-radius: 12px; }
        100% { transform: scale(0.1) translate(-150px, 400px); opacity: 0; border-radius: 50%; }
      }
      .animate-fly-off {
        animation: fly-to-tray 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
      }
      @keyframes metronome {
        0%, 100% { opacity: 0.05; transform: scale(1); }
        50% { opacity: 0.2; transform: scale(1.02); }
      }
      .animate-metronome {
        animation: metronome 8s ease-in-out infinite;
      }
      .glass-panel {
        background: rgba(0, 0, 0, 0.4);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
      }
      @keyframes fade-in-scale {
        from { opacity: 0; transform: scale(0.95); }
        to { opacity: 1; transform: scale(1); }
      }
      .animate-fade-scale {
        animation: fade-in-scale 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes shimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
      .shimmer-effect {
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
        background-size: 200% 100%;
        animation: shimmer 2s infinite;
      }
    `}</style>
  );
};
