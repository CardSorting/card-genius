import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useCollection } from "@/hooks/useCollection";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronLeft, Search, Loader2, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useGameContext } from "@/hooks/useGameContext";

export default function ManualIdentify() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { game } = useGameContext();
  const { data: collection, updateQuantity } = useCollection();
  
  const [card, setCard] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState(location.state?.ocrHint || "");
  const [candidates, setCandidates] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isIdentifying, setIsIdentifying] = useState(false);

  useEffect(() => {
    if (collection && id) {
      const found = collection.find(c => c.id === id);
      if (found) {
        setCard(found);
      }
    }
  }, [collection, id]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const { data, error } = await supabase.functions.invoke("scan-card", {
        body: { 
          game, 
          ocrResult: { name: searchQuery },
          isManualSearch: true 
        }
      });
      if (error) throw error;
      setCandidates(data.candidates || []);
    } catch (err: any) {
      toast({ title: "Search failed", description: err.message, variant: "destructive" });
    } finally {
      setIsSearching(false);
    }
  };

  const identifyCard = async (candidate: any) => {
    setIsIdentifying(true);
    try {
      // We update the existing record with the new metadata
      const { error } = await supabase
        .from("collections")
        .update({
          card_id: candidate.card_id,
          card_name: candidate.card_name,
          card_set: candidate.card_set,
          card_number: candidate.card_number,
          card_image_url: candidate.card_image_url,
          card_type: candidate.card_type,
          rarity: candidate.rarity,
          market_price: candidate.market_price,
          price_source: candidate.price_source,
          needs_identification: false,
          updated_at: new Date().toISOString()
        })
        .eq("id", id);

      if (error) throw error;

      toast({ 
        title: "Card Identified", 
        description: `${candidate.card_name} has been added to your collection.`,
      });
      navigate("/collection");
    } catch (err: any) {
      toast({ title: "Identification failed", description: err.message, variant: "destructive" });
    } finally {
      setIsIdentifying(false);
    }
  };

  if (!card) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col max-w-lg mx-auto pb-8">
      {/* Header */}
      <div className="p-4 flex items-center gap-4 border-b border-white/10 sticky top-0 bg-black/80 backdrop-blur-xl z-20">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full hover:bg-white/10">
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <h1 className="text-xl font-black uppercase tracking-widest">Identify Card</h1>
      </div>

      {/* Captured Photo */}
      <div className="p-4 space-y-4">
        <div className="relative aspect-[3/4] w-full max-w-[280px] mx-auto rounded-2xl overflow-hidden glass-panel shadow-2xl group">
          <img 
            src={card.user_photo_url} 
            alt="Scan result" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
          <Badge className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-amber-500/20 text-amber-400 border-amber-500/40 uppercase text-[9px] tracking-widest font-black py-1 px-3 backdrop-blur-md">
            Unidentified
          </Badge>
        </div>

        {/* Search Interface */}
        <div className="space-y-4">
          <div className="relative flex gap-2">
            <div className="relative flex-1">
              <Input
                placeholder="Search card name or set..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="h-12 bg-white/5 border-white/10 rounded-xl pl-10 text-sm font-bold focus:ring-primary/20"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
            </div>
            <Button 
              onClick={handleSearch} 
              className="h-12 w-12 rounded-xl"
              disabled={isSearching}
            >
              {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </div>

          {/* Candidates List */}
          <ScrollArea className="h-[40vh] rounded-2xl border border-white/5 bg-white/5 p-2">
            <div className="space-y-2">
              {candidates.length > 0 ? (
                candidates.map((candidate, idx) => (
                  <Card 
                    key={candidate.card_id || idx} 
                    className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors cursor-pointer group"
                    onClick={() => identifyCard(candidate)}
                  >
                    <CardContent className="p-3 flex gap-3">
                      <div className="h-16 w-12 rounded-lg overflow-hidden bg-black/40 flex-shrink-0">
                        <img 
                          src={candidate.card_image_url} 
                          alt={candidate.card_name} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 py-1">
                        <p className="text-sm font-black text-white truncate uppercase tracking-tight">
                          {candidate.card_name}
                        </p>
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">
                          {candidate.card_set} • {candidate.card_number}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-[8px] font-black uppercase py-0 px-1.5 border-white/10 text-primary/80">
                            {candidate.rarity}
                          </Badge>
                          <span className="text-[10px] font-black text-emerald-400">
                            ${candidate.market_price || '0.00'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center pr-2">
                        <CheckCircle2 className="h-5 w-5 text-white/10 group-hover:text-primary transition-colors" />
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-40 opacity-40">
                  <p className="text-[10px] font-black uppercase tracking-widest">
                    {isSearching ? "Searching..." : "No candidates found"}
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
