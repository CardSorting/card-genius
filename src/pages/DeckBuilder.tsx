import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCollection } from "@/hooks/useCollection";
import { useGameContext } from "@/hooks/useGameContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Flame, Droplets, Zap, Leaf, Brain, Circle, Sword, Shield, Scale, Sparkles, Mountain, Skull, Sun, Wind, Eye, Gem } from "lucide-react";

const pokemonArchetypes = [
  { id: "fire-aggro", name: "Fire Aggro", desc: "Fast damage with Fire-type attackers", icon: Flame, color: "text-energy-fire" },
  { id: "water-control", name: "Water Control", desc: "Defensive Water-type strategy", icon: Droplets, color: "text-energy-water" },
  { id: "electric-rush", name: "Electric Rush", desc: "Speed-based Electric-type deck", icon: Zap, color: "text-energy-electric" },
  { id: "grass-stall", name: "Grass Stall", desc: "Healing and tanking with Grass types", icon: Leaf, color: "text-energy-grass" },
  { id: "psychic-combo", name: "Psychic Combo", desc: "Ability-based Psychic-type synergy", icon: Brain, color: "text-energy-psychic" },
  { id: "colorless-balanced", name: "Colorless Balanced", desc: "Flexible multi-type build", icon: Circle, color: "text-energy-colorless" },
];

const mtgArchetypes = [
  { id: "aggro", name: "Aggro", desc: "Low-curve creatures, burn spells, fast wins", icon: Sword, color: "text-red-500" },
  { id: "control", name: "Control", desc: "Counterspells, board wipes, card advantage", icon: Shield, color: "text-blue-500" },
  { id: "midrange", name: "Midrange", desc: "Value creatures, removal, flexible curve", icon: Scale, color: "text-green-500" },
  { id: "combo", name: "Combo", desc: "Specific card synergies, tutors, win conditions", icon: Sparkles, color: "text-purple-500" },
  { id: "ramp", name: "Ramp", desc: "Mana acceleration into big threats", icon: Mountain, color: "text-emerald-500" },
];

const ygoArchetypes = [
  { id: "beatdown", name: "Beatdown", desc: "High-ATK monsters, aggressive summoning", icon: Sword, color: "text-red-500" },
  { id: "control", name: "Control", desc: "Floodgates, traps, and disruption", icon: Shield, color: "text-blue-500" },
  { id: "combo", name: "Combo", desc: "Chain summons and multi-card combos", icon: Sparkles, color: "text-purple-500" },
  { id: "stall-burn", name: "Stall / Burn", desc: "Defensive play with effect damage", icon: Flame, color: "text-orange-500" },
  { id: "dark", name: "DARK Focus", desc: "DARK-attribute synergy and removal", icon: Skull, color: "text-zinc-400" },
  { id: "light", name: "LIGHT Focus", desc: "LIGHT-attribute synergy and protection", icon: Sun, color: "text-yellow-500" },
];

const mtgFormats = [
  { id: "standard", label: "Standard (60 cards)" },
  { id: "modern", label: "Modern (60 cards)" },
  { id: "commander", label: "Commander (100 cards)" },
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
  const { game } = useGameContext();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [building, setBuilding] = useState(false);
  const [result, setResult] = useState<DeckResult | null>(null);
  const [selectedArchetype, setSelectedArchetype] = useState<string | null>(null);
  const [mtgFormat, setMtgFormat] = useState("standard");

  const archetypes = game === "pokemon" ? pokemonArchetypes : game === "mtg" ? mtgArchetypes : ygoArchetypes;
  const targetSize = game === "mtg" && mtgFormat === "commander" ? 100 : game === "yugioh" ? 40 : 60;

  const buildDeck = async (archetypeId: string) => {
    if (!collection || collection.length === 0) {
      toast({ title: "Empty collection", description: "Add some cards first!", variant: "destructive" });
      return;
    }
    setSelectedArchetype(archetypeId);
    setBuilding(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("build-deck", {
        body: {
          archetype: archetypeId,
          game,
          format: game === "mtg" ? mtgFormat : undefined,
          collection: collection.map((c) => ({
            card_id: c.card_id, card_name: c.card_name, card_image_url: c.card_image_url,
            card_type: c.card_type, energy_type: c.energy_type, quantity: c.quantity,
            ...(game === "mtg" ? { mana_cost: c.mana_cost, color_identity: c.color_identity, cmc: c.cmc, rarity: c.rarity, oracle_text: c.oracle_text } : {}),
            ...(game === "yugioh" ? { atk: c.atk, def: c.def, level: c.level, attribute: c.attribute, card_race: c.card_race } : {}),
          })),
        },
      });
      if (error) throw error;
      setResult(data);
    } catch (error: any) {
      toast({ title: "Build failed", description: error.message, variant: "destructive" });
    } finally { setBuilding(false); }
  };

  const saveDeck = async () => {
    if (!result || !user) return;
    try {
      const { data: deck, error: deckError } = await supabase
        .from("decks")
        .insert({ user_id: user.id, name: result.name, archetype: result.archetype, strategy_notes: result.strategy_notes, game, format: game === "mtg" ? mtgFormat : null })
        .select().single();
      if (deckError) throw deckError;

      const deckCards = result.cards.map((c) => ({
        deck_id: deck.id, card_id: c.card_id, card_name: c.card_name,
        card_image_url: c.card_image_url, card_type: c.card_type, quantity: c.quantity, game,
      }));
      const { error: cardsError } = await supabase.from("deck_cards").insert(deckCards);
      if (cardsError) throw cardsError;

      toast({ title: "Deck saved!" });
      navigate("/decks");
    } catch (error: any) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Deck Builder</h1>
      <p className="text-sm text-muted-foreground">
        Choose an archetype. AI will compose a legal {targetSize}-card deck from your collection.
        {game === "yugioh" && " (40–60 main deck)"}
      </p>

      {!result && !building && (
        <div className="space-y-4">
          {game === "mtg" && (
            <Select value={mtgFormat} onValueChange={setMtgFormat}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {mtgFormats.map((f) => (<SelectItem key={f.id} value={f.id}>{f.label}</SelectItem>))}
              </SelectContent>
            </Select>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {archetypes.map((a) => (
              <Card key={a.id} className="cursor-pointer transition-all hover:border-primary/50 hover:shadow-sm" onClick={() => buildDeck(a.id)}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <a.icon className={`h-5 w-5 ${a.color}`} />{a.name}
                  </CardTitle>
                </CardHeader>
                <CardContent><CardDescription>{a.desc}</CardDescription></CardContent>
              </Card>
            ))}
          </div>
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
              <CardDescription>{result.archetype} · {result.total_cards}/{targetSize} cards</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.strategy_notes && <p className="text-sm text-muted-foreground">{result.strategy_notes}</p>}
              <div className="space-y-2">
                {result.cards.map((c, i) => (
                  <div key={i} className="flex items-center justify-between rounded border p-2 text-sm">
                    <div className="flex items-center gap-2">
                      {c.card_image_url && <img src={c.card_image_url} alt="" className="h-8 w-6 rounded object-cover" />}
                      <span>{c.card_name}</span>
                    </div>
                    <span className="text-muted-foreground">×{c.quantity}</span>
                  </div>
                ))}
              </div>
              {result.total_cards < targetSize && (
                <p className="text-xs text-destructive">{targetSize - result.total_cards} empty slots — your collection lacks enough cards.</p>
              )}
            </CardContent>
          </Card>
          <div className="flex gap-2">
            <Button onClick={saveDeck}>Save Deck</Button>
            <Button variant="secondary" onClick={() => { setResult(null); setSelectedArchetype(null); }}>Try Another</Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeckBuilder;
