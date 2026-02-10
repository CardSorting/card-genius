import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCollection } from "@/hooks/useCollection";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Flame, Droplets, Zap, Leaf, Brain, Circle } from "lucide-react";

const archetypes = [
  { id: "fire-aggro", name: "Fire Aggro", desc: "Fast damage with Fire-type attackers", icon: Flame, color: "text-energy-fire" },
  { id: "water-control", name: "Water Control", desc: "Defensive Water-type strategy", icon: Droplets, color: "text-energy-water" },
  { id: "electric-rush", name: "Electric Rush", desc: "Speed-based Electric-type deck", icon: Zap, color: "text-energy-electric" },
  { id: "grass-stall", name: "Grass Stall", desc: "Healing and tanking with Grass types", icon: Leaf, color: "text-energy-grass" },
  { id: "psychic-combo", name: "Psychic Combo", desc: "Ability-based Psychic-type synergy", icon: Brain, color: "text-energy-psychic" },
  { id: "colorless-balanced", name: "Colorless Balanced", desc: "Flexible multi-type build", icon: Circle, color: "text-energy-colorless" },
];

type DeckResult = {
  name: string;
  archetype: string;
  strategy_notes: string;
  cards: { card_id: string; card_name: string; card_image_url: string; card_type: string; quantity: number }[];
  total_cards: number;
};

const DeckBuilder = () => {
  const { data: collection } = useCollection();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [building, setBuilding] = useState(false);
  const [result, setResult] = useState<DeckResult | null>(null);
  const [selectedArchetype, setSelectedArchetype] = useState<string | null>(null);

  const buildDeck = async (archetypeId: string) => {
    if (!collection || collection.length === 0) {
      toast({ title: "Empty collection", description: "Scan some cards first!", variant: "destructive" });
      return;
    }
    setSelectedArchetype(archetypeId);
    setBuilding(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("build-deck", {
        body: {
          archetype: archetypeId,
          collection: collection.map((c) => ({
            card_id: c.card_id,
            card_name: c.card_name,
            card_image_url: c.card_image_url,
            card_type: c.card_type,
            energy_type: c.energy_type,
            quantity: c.quantity,
          })),
        },
      });
      if (error) throw error;
      setResult(data);
    } catch (error: any) {
      toast({ title: "Build failed", description: error.message, variant: "destructive" });
    } finally {
      setBuilding(false);
    }
  };

  const saveDeck = async () => {
    if (!result || !user) return;
    try {
      const { data: deck, error: deckError } = await supabase
        .from("decks")
        .insert({ user_id: user.id, name: result.name, archetype: result.archetype, strategy_notes: result.strategy_notes })
        .select()
        .single();
      if (deckError) throw deckError;

      const deckCards = result.cards.map((c) => ({
        deck_id: deck.id,
        card_id: c.card_id,
        card_name: c.card_name,
        card_image_url: c.card_image_url,
        card_type: c.card_type,
        quantity: c.quantity,
      }));
      const { error: cardsError } = await supabase.from("deck_cards").insert(deckCards);
      if (cardsError) throw cardsError;

      toast({ title: "Deck saved!" });
      navigate("/decks");
    } catch (error: any) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Deck Builder</h1>
      <p className="text-sm text-muted-foreground">Choose an archetype. AI will compose a legal 60-card deck from your collection.</p>

      {!result && !building && (
        <div className="grid gap-3 sm:grid-cols-2">
          {archetypes.map((a) => (
            <Card
              key={a.id}
              className="cursor-pointer transition-all hover:border-primary/50 hover:shadow-sm"
              onClick={() => buildDeck(a.id)}
            >
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <a.icon className={`h-5 w-5 ${a.color}`} />
                  {a.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{a.desc}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {building && (
        <div className="flex flex-col items-center gap-3 py-16">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Building your deck…</p>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{result.name}</CardTitle>
              <CardDescription>{result.archetype} · {result.total_cards}/60 cards</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.strategy_notes && (
                <p className="text-sm text-muted-foreground">{result.strategy_notes}</p>
              )}
              <div className="space-y-2">
                {result.cards.map((c, i) => (
                  <div key={i} className="flex items-center justify-between rounded border p-2 text-sm">
                    <div className="flex items-center gap-2">
                      {c.card_image_url && (
                        <img src={c.card_image_url} alt="" className="h-8 w-6 rounded object-cover" />
                      )}
                      <span>{c.card_name}</span>
                    </div>
                    <span className="text-muted-foreground">×{c.quantity}</span>
                  </div>
                ))}
              </div>
              {result.total_cards < 60 && (
                <p className="text-xs text-destructive">
                  {60 - result.total_cards} empty slots — your collection lacks enough cards for a full deck.
                </p>
              )}
            </CardContent>
          </Card>
          <div className="flex gap-2">
            <Button onClick={saveDeck}>Save Deck</Button>
            <Button variant="secondary" onClick={() => { setResult(null); setSelectedArchetype(null); }}>
              Try Another
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeckBuilder;
