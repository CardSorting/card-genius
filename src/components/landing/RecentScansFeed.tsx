import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";

interface RecentScan {
  player: string;
  brand?: string | null;
  year?: string | null;
  sport: string | null;
  estimated_usd: number;
  created_at: string;
  variant?: string | null;
  is_graded?: boolean | null;
  grade?: string | null;
  is_autograph?: boolean | null;
  is_memorabilia?: boolean | null;
  image_url?: string | null;
}

const RecentScansFeed = () => {
  const [scans, setScans] = useState<RecentScan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const { data, error } = await supabase
          .from("sports_card_prices")
          .select("player, brand, year, sport, estimated_usd, created_at, variant, is_graded, grade, is_autograph, is_memorabilia, image_url")
          .order("created_at", { ascending: false })
          .limit(15);

        if (error) throw error;
        setScans((data as RecentScan[]) || []);
      } catch (err) {
        console.error("Failed to fetch recent scans:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecent();
    const interval = setInterval(fetchRecent, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading && scans.length === 0) return null;

  return (
    <div className="w-full bg-zinc-950/50 border-y border-white/5 py-4 overflow-hidden relative">
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-zinc-950 to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-zinc-950 to-transparent z-10" />

      <div className="flex animate-marquee whitespace-nowrap gap-6 items-center">
        {[...scans, ...scans].map((scan, i) => (
          <div
            key={`${scan.player}-${i}`}
            className="flex items-center gap-3 bg-zinc-900/80 border border-white/5 px-4 py-2 rounded-2xl shrink-0"
          >
            {scan.image_url && (
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/10 shrink-0 bg-black/20">
                <img src={scan.image_url} alt={scan.player} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-sm font-black text-white">{scan.player}</span>
                <span className="text-[10px] font-bold text-emerald-400 tabular-nums">${scan.estimated_usd}</span>
              </div>
              <div className="flex items-center gap-1.5 opacity-50">
                <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">
                  {scan.year} {scan.brand}
                </span>
                {scan.is_graded && (
                  <Badge variant="outline" className="text-[7px] h-3 px-1 border-blue-500/30 text-blue-400 font-black uppercase bg-blue-500/5">
                    {scan.grade || "Graded"}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 40s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};

export default RecentScansFeed;
