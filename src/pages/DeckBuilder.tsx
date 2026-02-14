import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useCollection } from "@/hooks/useCollection";
import { useGameContext } from "@/hooks/useGameContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Flame, Droplets, Zap, Leaf, Brain, Circle, Sword, Shield, Scale, Sparkles, Mountain, Skull, Sun, Wind, BookOpen, Users, Layers, Target, Wand2, ArrowLeft, CheckCircle2, AlertCircle, Star, Trophy, Lightbulb, GitCompare, Clock } from "lucide-react";
import { format } from "date-fns";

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

type DeckCard = { card_id: string; card_name: string; card_image_url: string; card_type: string; quantity: number };
type DeckResult = { name: string; archetype: string; strategy_notes: string; cards: DeckCard[]; total_cards: number };
type AISuggestion = { id: string; name: string; strategy: string; confidence: string; key_cards: string[] };

function getTypeGroup(cardType: string): string {
  const t = cardType?.toLowerCase() || "";
  if (t.includes("monster") || t.includes("creature") || t.includes("pokémon") || t.includes("pokemon")) return "Monsters / Creatures";
  if (t.includes("spell") || t.includes("sorcery") || t.includes("instant") || t.includes("trainer")) return "Spells / Trainers";
  if (t.includes("trap")) return "Traps";
  if (t.includes("enchantment") || t.includes("artifact") || t.includes("planeswalker")) return "Other Permanents";
  if (t.includes("energy") || t.includes("land")) return "Energy / Lands";
  return "Other";
}

const groupOrder = ["Monsters / Creatures", "Spells / Trainers", "Traps", "Other Permanents", "Energy / Lands", "Other"];
const barColors = ["bg-red-500", "bg-blue-500", "bg-amber-500", "bg-purple-500", "bg-green-500", "bg-muted"];

const DeckBuilder = () => {
  const { data: collection } = useCollection();
  const { game } = useGameContext();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [building, setBuilding] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DeckResult | null>(null);
  const [suggestions, setSuggestions] = useState<AISuggestion[] | null>(null);
  const [selectedArchetype, setSelectedArchetype] = useState<string | null>(null);
  const [mtgFormat, setMtgFormat] = useState("standard");
  const [customPrompt, setCustomPrompt] = useState("");
  const [buildTab, setBuildTab] = useState<string>("archetypes");
  const [competitiveMode, setCompetitiveMode] = useState<"creative" | "max">("creative");

  const { data: recentDecks } = useQuery({
    queryKey: ["recent-decks", user?.id, game],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("decks")
        .select("*")
        .eq("game", game)
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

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
    for (const g of Object.keys(groups)) groups[g].sort((a, b) => a.card_name.localeCompare(b.card_name));
    return groups;
  }, [result]);

  const collectionPayload = useMemo(() => {
    if (!collection) return [];
    return collection.map((c) => ({
      card_id: c.card_id, card_name: c.card_name, card_image_url: c.card_image_url,
      card_type: c.card_type, energy_type: c.energy_type, quantity: c.quantity,
      ...(game === "mtg" ? { mana_cost: c.mana_cost, color_identity: c.color_identity, cmc: c.cmc, rarity: c.rarity, oracle_text: c.oracle_text } : {}),
      ...(game === "yugioh" ? { atk: c.atk, def: c.def, level: c.level, attribute: c.attribute, card_race: c.card_race } : {}),
    }));
  }, [collection, game]);

  const analyzeCollection = async () => {
    if (!collection || collection.length === 0) {
      toast({ title: "Empty collection", description: "Add some cards first!", variant: "destructive" });
      return;
    }
    setAnalyzing(true);
    setSuggestions(null);
    try {
      const { data, error } = await supabase.functions.invoke("build-deck", {
        body: { mode: "analyze", game, format: game === "mtg" ? mtgFormat : undefined, collection: collectionPayload, competitiveMode },
      });
      if (error) throw error;
      setSuggestions(data.suggestions || []);
    } catch (error: any) {
      toast({ title: "Analysis failed", description: error.message, variant: "destructive" });
    } finally { setAnalyzing(false); }
  };

  const buildDeck = async (archetypeId?: string, prompt?: string) => {
    if (!collection || collection.length === 0) {
      toast({ title: "Empty collection", description: "Add some cards first!", variant: "destructive" });
      return;
    }
    setSelectedArchetype(archetypeId || "custom");
    setBuilding(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("build-deck", {
        body: {
          mode: "build",
          archetype: archetypeId || undefined,
          customPrompt: prompt || undefined,
          game,
          format: game === "mtg" ? mtgFormat : undefined,
          collection: collectionPayload,
          competitiveMode,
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
      navigate("/dashboard/decks");
    } catch (error: any) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); }
  };

  const resetAll = () => {
    setResult(null);
    setSelectedArchetype(null);
    setSuggestions(null);
    setCustomPrompt("");
  };

  const confidenceIcon = (c: string) => {
    if (c === "high") return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    if (c === "medium") return <AlertCircle className="h-4 w-4 text-yellow-500" />;
    return <AlertCircle className="h-4 w-4 text-muted-foreground" />;
  };

  // --- RESULT VIEW ---
  if (result) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Button variant="ghost" size="sm" onClick={resetAll} className="gap-1">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">{result.name}</CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              <Badge variant="secondary">{result.archetype}</Badge>
              <span>{result.total_cards}/{targetSize} cards</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {result.strategy_notes && (
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs font-medium text-muted-foreground mb-1">Strategy</p>
                <p className="text-sm whitespace-pre-line">{result.strategy_notes}</p>
              </div>
            )}
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Type Distribution</p>
              <div className="flex h-3 rounded-full overflow-hidden border">
                {groupOrder.filter(g => groupedCards[g]).map((g, i) => {
                  const count = groupedCards[g].reduce((s, c) => s + c.quantity, 0);
                  return <div key={g} className={barColors[i % barColors.length]} style={{ width: `${(count / result.total_cards) * 100}%` }} title={`${g}: ${count}`} />;
                })}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                {groupOrder.filter(g => groupedCards[g]).map((g, i) => {
                  const count = groupedCards[g].reduce((s, c) => s + c.quantity, 0);
                  return <span key={g} className="flex items-center gap-1"><span className={`inline-block h-2 w-2 rounded-full ${barColors[i % barColors.length]}`} />{g} ({count})</span>;
                })}
              </div>
            </div>
            {groupOrder.filter(g => groupedCards[g]).map((group) => (
              <div key={group} className="space-y-2">
                <h3 className="text-sm font-semibold border-b pb-1">{group} ({groupedCards[group].reduce((s, c) => s + c.quantity, 0)})</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {groupedCards[group].map((c, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-lg border p-2 hover:bg-muted/30 transition-colors">
                      {c.card_image_url ? (
                        <img src={c.card_image_url} alt={c.card_name} className="h-14 w-10 rounded object-cover shadow-sm flex-shrink-0" />
                      ) : (
                        <div className="h-14 w-10 rounded bg-muted flex items-center justify-center flex-shrink-0"><Layers className="h-4 w-4 text-muted-foreground" /></div>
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
          <Button variant="secondary" onClick={resetAll}>Try Another</Button>
        </div>
      </div>
    );
  }

  // --- BUILDING / ANALYZING ---
  if (building || analyzing) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center gap-3 py-16">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{analyzing ? "Analyzing your collection…" : "Building your deck…"}</p>
        </div>
      </div>
    );
  }

  // --- AI SUGGESTIONS VIEW ---
  if (suggestions) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Button variant="ghost" size="sm" onClick={resetAll} className="gap-1">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <h2 className="text-lg font-bold">AI-Recommended Builds</h2>
        <p className="text-sm text-muted-foreground">Based on analysis of your {collection?.length || 0} cards. Click to build.</p>
        <div className="space-y-3">
          {suggestions.map((s) => (
            <Card key={s.id} className="cursor-pointer transition-all hover:border-primary/50 hover:shadow-md" onClick={() => buildDeck(s.id, s.strategy)}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  {confidenceIcon(s.confidence)}
                  <span>{s.name}</span>
                  <Badge variant="outline" className="text-xs ml-auto capitalize">{s.confidence} fit</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">{s.strategy}</p>
                <div className="flex flex-wrap gap-1">
                  {s.key_cards.map((k) => (
                    <Badge key={k} variant="secondary" className="text-xs">{k}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // --- MAIN BUILD SELECTION ---
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Deck Builder</h1>
      <p className="text-sm text-muted-foreground">
        Build a legal {targetSize}-card deck from your collection.
        {game === "yugioh" && " (40–60 main deck)"}
      </p>

      {/* Competitive Mode Toggle */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setCompetitiveMode("creative")}
          className={`relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
            competitiveMode === "creative"
              ? "border-primary bg-primary/10 shadow-lg shadow-primary/10"
              : "border-border bg-card/50 hover:border-muted-foreground/30"
          }`}
        >
          <Lightbulb className={`h-6 w-6 ${competitiveMode === "creative" ? "text-primary" : "text-muted-foreground"}`} />
          <span className="text-sm font-semibold">Creative Wins</span>
          <span className="text-xs text-muted-foreground text-center leading-tight">
            Synergy-focused builds with unexpected tech choices & hidden gems
          </span>
          {competitiveMode === "creative" && (
            <Badge className="absolute -top-2 -right-2 text-[10px]">Active</Badge>
          )}
        </button>
        <button
          onClick={() => setCompetitiveMode("max")}
          className={`relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
            competitiveMode === "max"
              ? "border-primary bg-primary/10 shadow-lg shadow-primary/10"
              : "border-border bg-card/50 hover:border-muted-foreground/30"
          }`}
        >
          <Trophy className={`h-6 w-6 ${competitiveMode === "max" ? "text-primary" : "text-muted-foreground"}`} />
          <span className="text-sm font-semibold">Max Win Rate</span>
          <span className="text-xs text-muted-foreground text-center leading-tight">
            Pure meta-optimized ratios, staples & proven tournament strategies
          </span>
          {competitiveMode === "max" && (
            <Badge className="absolute -top-2 -right-2 text-[10px]">Active</Badge>
          )}
        </button>
      </div>

      {game === "mtg" && (
        <Select value={mtgFormat} onValueChange={setMtgFormat}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {mtgFormats.map((f) => (<SelectItem key={f.id} value={f.id}>{f.label}</SelectItem>))}
          </SelectContent>
        </Select>
      )}

      <Tabs value={buildTab} onValueChange={setBuildTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="smart" className="gap-1"><Star className="h-3.5 w-3.5" /> Smart Suggest</TabsTrigger>
          <TabsTrigger value="archetypes" className="gap-1"><Layers className="h-3.5 w-3.5" /> Archetypes</TabsTrigger>
          <TabsTrigger value="freestyle" className="gap-1"><Wand2 className="h-3.5 w-3.5" /> Freestyle</TabsTrigger>
        </TabsList>

        <TabsContent value="smart" className="space-y-3 pt-2">
          <p className="text-sm text-muted-foreground">Let AI analyze your collection and recommend the best deck strategies.</p>
          <Button onClick={analyzeCollection} className="w-full gap-2" size="lg">
            <Star className="h-4 w-4" /> Analyze My Collection
          </Button>
        </TabsContent>

        <TabsContent value="archetypes" className="pt-2">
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
        </TabsContent>

        <TabsContent value="freestyle" className="space-y-3 pt-2">
          <p className="text-sm text-muted-foreground">Describe your dream deck and AI will build it creatively from your collection.</p>
          <Input
            placeholder={game === "yugioh" ? 'e.g. "Dragon toolbox with rank 7 Xyz focus"' : game === "mtg" ? 'e.g. "Izzet spellslinger with Young Pyromancer"' : 'e.g. "Charizard VMAX turbo with Welder engine"'}
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && customPrompt.trim()) buildDeck(undefined, customPrompt.trim()); }}
          />
          <Button
            onClick={() => buildDeck(undefined, customPrompt.trim())}
            disabled={!customPrompt.trim()}
            className="w-full gap-2"
            size="lg"
          >
            <Wand2 className="h-4 w-4" /> Build Custom Deck
          </Button>
        </TabsContent>
      </Tabs>

      {/* Recent Builds */}
      {recentDecks && recentDecks.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Recent Builds
            </h2>
            <Button variant="ghost" size="sm" className="text-xs gap-1 h-7" onClick={() => navigate("/dashboard/compare")}>
              <GitCompare className="h-3.5 w-3.5" /> Compare
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {recentDecks.map((d) => (
              <button
                key={d.id}
                onClick={() => navigate(`/dashboard/compare?a=${d.id}`)}
                className="flex items-center gap-3 rounded-lg border p-3 text-left hover:bg-muted/30 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{d.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Badge variant="secondary" className="text-[10px]">{d.archetype}</Badge>
                    <span className="text-[10px] text-muted-foreground">
                      {format(new Date(d.created_at), "MMM d")}
                    </span>
                  </div>
                </div>
                <GitCompare className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DeckBuilder;
