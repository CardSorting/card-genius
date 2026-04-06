import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useCollection } from "@/hooks/useCollection";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import {
  ChevronLeft,
  Search,
  Loader2,
  CheckCircle2,
  Edit3,
  Save,
  X,
  AlertCircle
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useGameContext } from "@/hooks/useGameContext";
import { useReferenceSearch, type ReferenceCard } from "@/hooks/useReferenceSearch";

export default function ManualIdentify() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { game } = useGameContext();
  const { data: collection } = useCollection();

  const [card, setCard] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState(location.state?.ocrHint || "");
  const { data: candidates = [], isLoading: isSearching } = useReferenceSearch(searchQuery);
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [isManualEdit, setIsManualEdit] = useState(false);

  // Draft state for manual editing or candidate review
  const [draft, setDraft] = useState({
    card_name: "",
    card_set: "",
    card_number: "",
    rarity: "",
    market_price: 0,
    card_image_url: "",
    atk: 0,
    def: 0,
    level: 0,
    attribute: "",
  });

  useEffect(() => {
    if (collection && id) {
      const found = collection.find(c => c.id === id);
      if (found) {
        setCard(found);
      }
    }
  }, [collection, id]);

  const handleSelectCandidate = (candidate: ReferenceCard) => {
    setDraft({
      card_name: candidate.name || "",
      card_set: candidate.set_name || "",
      card_number: candidate.collector_number || "",
      rarity: candidate.rarity || "",
      market_price: candidate.market_price || 0,
      card_image_url: candidate.image_url || "",
      atk: candidate.atk || 0,
      def: candidate.def || 0,
      level: candidate.level || 0,
      attribute: candidate.attribute || "",
    });
    setIsManualEdit(true);
  };

  const identifyCard = async () => {
    if (!draft.card_name.trim()) {
      toast({ title: "Missing Name", description: "Card name is required.", variant: "destructive" });
      return;
    }

    setIsIdentifying(true);
    try {
      const { error } = await supabase
        .from("collections")
        .update({
          card_name: draft.card_name,
          card_set: draft.card_set,
          card_number: draft.card_number,
          card_image_url: draft.card_image_url,
          rarity: draft.rarity,
          market_price: draft.market_price,
          atk: draft.atk,
          def: draft.def,
          level: draft.level,
          attribute: draft.attribute,
          needs_identification: false,
          updated_at: new Date().toISOString()
        })
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Card Saved",
        description: `${draft.card_name} has been updated in your collection.`,
      });

      // Find next unidentified card
      const nextCard = collection?.find(c => c.needs_identification && c.id !== id);
      
      if (nextCard) {
        navigate(`/manual-identify/${nextCard.id}`, { replace: true });
        // Reset local state for next card
        setIsManualEdit(false);
        setSearchQuery("");
        setDraft({
          card_name: "",
          card_set: "",
          card_number: "",
          rarity: "",
          market_price: 0,
          card_image_url: "",
          atk: 0,
          def: 0,
          level: 0,
          attribute: "",
        });
      } else {
        navigate("/collection");
      }
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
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
      <div className="p-4 flex items-center justify-between border-b border-white/10 sticky top-0 bg-black/80 backdrop-blur-xl z-20">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full hover:bg-white/10">
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <h1 className="text-xl font-black uppercase tracking-widest">Identify Card</h1>
        </div>
        <div className="flex items-center gap-2">
          {!isManualEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsManualEdit(true)}
              className="text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/10"
            >
              Manual Entry
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/dashboard/scanner")}
            className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white/60"
          >
            Scan Again
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Comparison Section (Photo vs Draft) */}
        <div className="flex gap-4 items-start">
          <div className="flex-1 space-y-2">
            <Label className="text-[9px] font-black uppercase tracking-widest opacity-40 ml-1">Your Photo</Label>
            <div className="relative aspect-[3/4] rounded-xl overflow-hidden glass-panel shadow-xl">
              <img
                src={card.user_photo_url}
                alt="Your scan"
                className="w-full h-full object-cover"
              />
              <Badge className="absolute top-2 right-2 bg-amber-500/20 text-amber-400 border-amber-500/40 text-[8px] font-black uppercase">
                Original
              </Badge>
            </div>
          </div>

          {isManualEdit && (
            <div className="flex-1 space-y-2 animate-in fade-in slide-in-from-right-4 duration-300">
              <Label className="text-[9px] font-black uppercase tracking-widest opacity-40 ml-1">Database Match</Label>
              <div className="relative aspect-[3/4] rounded-xl overflow-hidden glass-panel shadow-xl bg-white/5 border-dashed border-white/20">
                {draft.card_image_url ? (
                  <img
                    src={draft.card_image_url}
                    alt="Match"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center opacity-20 p-4 text-center">
                    <Search className="h-8 w-8 mb-2" />
                    <span className="text-[8px] font-black uppercase">No Preview</span>
                  </div>
                )}
                <Badge className="absolute top-2 right-2 bg-primary/20 text-primary border-primary/40 text-[8px] font-black uppercase">
                  Match
                </Badge>
              </div>
            </div>
          )}
        </div>

        {isManualEdit ? (
          <Card className="bg-white/5 border-white/10 animate-in zoom-in-95 duration-200">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Edit3 className="h-4 w-4 text-primary" />
                  <h3 className="text-xs font-black uppercase tracking-widest">Card Details</h3>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsManualEdit(false)} className="h-6 w-6 rounded-full">
                  <X className="h-4 w-4 opacity-40" />
                </Button>
              </div>

              <div className="grid gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Card Name</Label>
                  <Input
                    value={draft.card_name}
                    onChange={(e) => setDraft({ ...draft, card_name: e.target.value })}
                    className="bg-white/5 border-white/10 h-10 font-bold"
                    placeholder="e.g. Blue-Eyes White Dragon"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Set / Expansion</Label>
                    <Input
                      value={draft.card_set}
                      onChange={(e) => setDraft({ ...draft, card_set: e.target.value })}
                      className="bg-white/5 border-white/10 h-10 font-bold"
                      placeholder="e.g. LOB"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Card Number</Label>
                    <Input
                      value={draft.card_number}
                      onChange={(e) => setDraft({ ...draft, card_number: e.target.value })}
                      className="bg-white/5 border-white/10 h-10 font-bold"
                      placeholder="e.g. 001"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Rarity</Label>
                    <Input
                      value={draft.rarity}
                      onChange={(e) => setDraft({ ...draft, rarity: e.target.value })}
                      className="bg-white/5 border-white/10 h-10 font-bold"
                      placeholder="e.g. Ultra Rare"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Market Price ($)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={draft.market_price}
                      onChange={(e) => setDraft({ ...draft, market_price: parseFloat(e.target.value) || 0 })}
                      className="bg-white/5 border-white/10 h-10 font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">ATK</Label>
                    <Input
                      type="number"
                      value={draft.atk}
                      onChange={(e) => setDraft({ ...draft, atk: parseInt(e.target.value) || 0 })}
                      className="bg-white/5 border-white/10 h-10 font-bold text-amber-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">DEF</Label>
                    <Input
                      type="number"
                      value={draft.def}
                      onChange={(e) => setDraft({ ...draft, def: parseInt(e.target.value) || 0 })}
                      className="bg-white/5 border-white/10 h-10 font-bold text-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Level / Rank</Label>
                    <Input
                      type="number"
                      value={draft.level}
                      onChange={(e) => setDraft({ ...draft, level: parseInt(e.target.value) || 0 })}
                      className="bg-white/5 border-white/10 h-10 font-bold text-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Attribute</Label>
                    <Input
                      value={draft.attribute}
                      onChange={(e) => setDraft({ ...draft, attribute: e.target.value })}
                      className="bg-white/5 border-white/10 h-10 font-bold uppercase tracking-wider"
                      placeholder="LIGHT, DARK, etc."
                    />
                  </div>
                </div>
              </div>

              <Button
                onClick={identifyCard}
                disabled={isIdentifying}
                className="w-full h-12 mt-4 bg-primary hover:bg-primary/90 text-black font-black uppercase tracking-widest rounded-xl"
              >
                {isIdentifying ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5 mr-2" />}
                Save to Collection
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4 animate-in fade-in duration-300">
            {/* Search Interface */}
            <div className="space-y-4">
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <Input
                    placeholder="Search card name or set..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-12 bg-white/5 border-white/10 rounded-xl pl-10 text-sm font-bold focus:ring-primary/20"
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                </div>
                <Button
                  className="h-12 w-12 rounded-xl"
                  disabled={isSearching}
                >
                  {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                </Button>
              </div>

              {/* Candidates List */}
              <ScrollArea className="h-[45vh] rounded-2xl border border-white/5 bg-white/5 p-2">
                <div className="space-y-2">
                  {candidates.length > 0 ? (
                    candidates.map((candidate, idx) => (
                      <Card
                        key={candidate.id || idx}
                        className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors cursor-pointer group"
                        onClick={() => handleSelectCandidate(candidate)}
                      >
                        <CardContent className="p-3 flex gap-3">
                          <div className="h-16 w-12 rounded-lg overflow-hidden bg-black/40 flex-shrink-0">
                            <img
                              src={candidate.image_url || ""}
                              alt={candidate.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0 py-1">
                            <p className="text-sm font-black text-white truncate uppercase tracking-tight">
                              {candidate.name}
                            </p>
                            <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">
                              {candidate.set_name} • {candidate.collector_number}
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
                      <AlertCircle className="h-8 w-8 mb-2 opacity-20" />
                      <p className="text-[10px] font-black uppercase tracking-widest">
                        {isSearching ? "Searching..." : "No candidates found"}
                      </p>
                      {!isSearching && (
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => setIsManualEdit(true)}
                          className="text-[9px] font-black uppercase text-primary"
                        >
                          Enter details manually
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
