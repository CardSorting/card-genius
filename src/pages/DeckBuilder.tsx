import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCollection } from "@/hooks/useCollection";
import { useGameContext } from "@/hooks/useGameContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Flame, Droplets, Zap, Leaf, Brain, Circle, Sword, Shield, Scale, Sparkles, Mountain, Skull, Sun, Wind, Eye, Gem, Target, Users, Layers, BookOpen, Orbit, Hexagon } from "lucide-react";

const pokemonArchetypes = [
  { id: "fire-aggro", name: "Fire Aggro", desc: "Fast damage with Fire-type attackers", icon: Flame, color: "text-red-500" },
  { id: "water-control", name: "Water Control", desc: "Defensive Water-type strategy", icon: Droplets, color: "text-blue-500" },
  { id: "electric-rush", name: "Electric Rush", desc: "Speed-based Electric-type deck", icon: Zap, color: "text-yellow-500" },
  { id: "grass-stall", name: "Grass Stall", desc: "Healing and tanking with Grass types", icon: Leaf, color: "text-green-500" },
  { id: "psychic-combo", name: "Psychic Combo", desc: "Ability-based Psychic-type synergy", icon: Brain, color: "text-purple-500" },
  { id: "colorless-balanced", name: "Colorless Balanced", desc: "Flexible multi-type build", icon: Circle, color: "text-muted-foreground" },
  { id: "dragon-power", name: "Dragon Power", desc: "Heavy hitters with multi-energy acceleration", icon: Flame, color: "text-orange-500" },
  { id: "dark-disruption", name: "Dark Disruption", desc: "Hand disruption and prize denial", icon: Skull, color: "text-zinc-400" },
  { id: "metal-tank", name: "Metal Tank", desc: "Damage reduction and inevitable pressure", icon: Shield, color: "text-slate-400" },
];

const mtgArchetypes = [
  { id: "aggro", name: "Aggro", desc: "Low-curve creatures, burn spells, fast wins", icon: Sword, color: "text-red-500" },
  { id: "control", name: "Control", desc: "Counterspells, board wipes, card advantage", icon: Shield, color: "text-blue-500" },
  { id: "midrange", name: "Midrange", desc: "Value creatures, removal, flexible curve", icon: Scale, color: "text-green-500" },
  { id: "combo", name: "Combo", desc: "Key card synergies, tutors, win conditions", icon: Sparkles, color: "text-purple-500" },
  { id: "ramp", name: "Ramp", desc: "Mana acceleration into big threats", icon: Mountain, color: "text-emerald-500" },
  { id: "tempo", name: "Tempo", desc: "Cheap threats with counterspell backup", icon: Wind, color: "text-cyan-500" },
  { id: "mill", name: "Mill", desc: "Deck opponent out with library destruction", icon: BookOpen, color: "text-indigo-500" },
  { id: "tokens", name: "Tokens", desc: "Go wide with token generators and anthems", icon: Users, color: "text-amber-500" },
];

const ygoArchetypes = [
  { id: "beatdown", name: "Beatdown", desc: "High-ATK monsters, aggressive summoning", icon: Sword, color: "text-red-500" },
  { id: "control", name: "Control", desc: "Floodgates, traps, and disruption", icon: Shield, color: "text-blue-500" },
  { id: "combo", name: "Combo", desc: "Chain summons and multi-card combos", icon: Sparkles, color: "text-purple-500" },
  { id: "stall-burn", name: "Stall / Burn", desc: "Defensive play with effect damage", icon: Flame, color: "text-orange-500" },
  { id: "dark", name: "DARK Focus", desc: "DARK-attribute synergy and graveyard recursion", icon: Skull, color: "text-zinc-400" },
  { id: "light", name: "LIGHT Focus", desc: "LIGHT-attribute synergy and protection", icon: Sun, color: "text-yellow-500" },
  { id: "tribal", name: "Tribal", desc: "Same Race/type monsters with tribal support", icon: Users, color: "text-teal-500" },
  { id: "exodia", name: "Exodia", desc: "Draw and stall to assemble all 5 pieces", icon: Target, color: "text-amber-500" },
  { id: "mill", name: "Mill / Deck-out", desc: "Force opponent to deck out", icon: BookOpen, color: "text-indigo-500" },
];

const mtgFormats = [
  { id: "standard", label: "Standard (60 cards)" },
  { id: "modern", label: "Modern (60 cards)" },
  { id: "commander", label: "Commander (100 cards)" },
];

type DeckCard = {
  card_id: string;
  card_name: string;
  card_image_url: string;
  card_type: string;
  quantity: number;
};

type DeckResult = {
  name: string;
  archetype: string;
  strategy_notes: string;
  cards: DeckCard[];
  total_cards: number;
};

const cardTypeOrder: Record<string, number> = {
  "Pokémon": 0, "Pokemon": 0, "Creature": 0, "Monster": 0,
  "Effect Monster": 0, "Normal Monster": 0, "Fusion Monster": 0,
  "Synchro Monster": 0, "Xyz Monster": 0, "Link Monster": 0,
  "Trainer": 1, "Sorcery": 1, "Spell Card": 1, "Spell": 1,
  "Instant": 2, "Trap Card": 2, "Trap": 2,
  "Enchantment": 3, "Artifact": 3, "Planeswalker": 4,
  "Energy": 5, "Land": 5,
};

function getTypeGroup(cardType: string): string {
  const t = cardType?.toLowerCase() || "";
  if (t.includes("monster") || t.includes("creature") || t.includes("pokémon") || t.includes("pokemon")) return "Monsters / Creatures";
  if (t.includes("spell") || t.includes("sorcery") || t.includes("instant") || t.includes("trainer")) return "Spells / Trainers";
  if (t.includes("trap")) return "Traps";
  if (t.includes("enchantment") || t.includes("artifact") || t.includes("planeswalker")) return "Other Permanents";
  if (t.includes("energy") || t.includes("land")) return "Energy / Lands";
  return "Other";
}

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

  const groupedCards = useMemo(() => {
    if (!result) return {};
    const groups: Record<string, DeckCard[]> = {};
    for (const card of result.cards) {
      const group = getTypeGroup(card.card_type);
      if (!groups[group]) groups[group] = [];
      groups[group].push(card);
    }
    // Sort within groups
    for (const g of Object.keys(groups)) {
      groups[g].sort((a, b) => a.card_name.localeCompare(b.card_name));
    }
    return groups;
  }, [result]);

  const groupOrder = ["Monsters / Creatures", "Spells / Trainers", "Traps", "Other Permanents", "Energy / Lands", "Other"];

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
    <div className="mx-auto max-w-3xl space-y-6">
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
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {archetypes.map((a) => (
              <Card key={a.id} className="cursor-pointer transition-all hover:border-primary/50 hover:shadow-md group" onClick={() => buildDeck(a.id)}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <a.icon className={`h-5 w-5 ${a.color} transition-transform group-hover:scale-110`} />{a.name}
                  </CardTitle>
                </CardHeader>
                <CardContent><CardDescription className="text-xs">{a.desc}</CardDescription></CardContent>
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
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">{result.name}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary">{result.archetype}</Badge>
                    <span>{result.total_cards}/{targetSize} cards</span>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {result.strategy_notes && (
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Strategy</p>
                  <p className="text-sm whitespace-pre-line">{result.strategy_notes}</p>
                </div>
              )}

              {/* Type distribution bar */}
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Type Distribution</p>
                <div className="flex h-3 rounded-full overflow-hidden border">
                  {groupOrder.filter(g => groupedCards[g]).map((g, i) => {
                    const count = groupedCards[g].reduce((s, c) => s + c.quantity, 0);
                    const pct = (count / result.total_cards) * 100;
                    const colors = ["bg-red-500", "bg-blue-500", "bg-amber-500", "bg-purple-500", "bg-green-500", "bg-muted"];
                    return <div key={g} className={`${colors[i % colors.length]}`} style={{ width: `${pct}%` }} title={`${g}: ${count}`} />;
                  })}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                  {groupOrder.filter(g => groupedCards[g]).map((g, i) => {
                    const count = groupedCards[g].reduce((s, c) => s + c.quantity, 0);
                    const dots = ["bg-red-500", "bg-blue-500", "bg-amber-500", "bg-purple-500", "bg-green-500", "bg-muted"];
                    return <span key={g} className="flex items-center gap-1"><span className={`inline-block h-2 w-2 rounded-full ${dots[i % dots.length]}`} />{g} ({count})</span>;
                  })}
                </div>
              </div>

              {/* Grouped card list */}
              {groupOrder.filter(g => groupedCards[g]).map((group) => (
                <div key={group} className="space-y-2">
                  <h3 className="text-sm font-semibold border-b pb-1">{group} ({groupedCards[group].reduce((s, c) => s + c.quantity, 0)})</h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {groupedCards[group].map((c, i) => (
                      <div key={i} className="flex items-center gap-3 rounded-lg border p-2 hover:bg-muted/30 transition-colors">
                        {c.card_image_url ? (
                          <img src={c.card_image_url} alt={c.card_name} className="h-14 w-10 rounded object-cover shadow-sm flex-shrink-0" />
                        ) : (
                          <div className="h-14 w-10 rounded bg-muted flex items-center justify-center flex-shrink-0">
                            <Layers className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{c.card_name}</p>
                          <p className="text-xs text-muted-foreground truncate">{c.card_type}</p>
                        </div>
                        <Badge variant="outline" className="text-xs flex-shrink-0">×{c.quantity}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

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
