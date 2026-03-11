import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext } from "@/hooks/useGameContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, Layers, Plus } from "lucide-react";
import { format } from "date-fns";

type DeckCard = {
  card_id: string;
  card_name: string;
  card_image_url: string | null;
  card_type: string | null;
  quantity: number;
};

type Deck = {
  id: string;
  name: string;
  archetype: string;
  strategy_notes: string | null;
  created_at: string;
  format: string | null;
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

const DeckCompare = () => {
  const { user } = useAuth();
  const { game } = useGameContext();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const preselectedA = searchParams.get("a");
  const preselectedB = searchParams.get("b");

  const [selectedA, setSelectedA] = useState<string | null>(preselectedA);
  const [selectedB, setSelectedB] = useState<string | null>(preselectedB);

  const { data: decks, isLoading: decksLoading } = useQuery({
    queryKey: ["decks", user?.id, game],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("decks")
        .select("*")
        .eq("game", game)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Deck[];
    },
    enabled: !!user,
  });

  const { data: cardsA } = useQuery({
    queryKey: ["deck-cards", selectedA],
    queryFn: async () => {
      const { data, error } = await supabase.from("deck_cards").select("*").eq("deck_id", selectedA!);
      if (error) throw error;
      return data as DeckCard[];
    },
    enabled: !!selectedA,
  });

  const { data: cardsB } = useQuery({
    queryKey: ["deck-cards", selectedB],
    queryFn: async () => {
      const { data, error } = await supabase.from("deck_cards").select("*").eq("deck_id", selectedB!);
      if (error) throw error;
      return data as DeckCard[];
    },
    enabled: !!selectedB,
  });

  const deckA = decks?.find((d) => d.id === selectedA);
  const deckB = decks?.find((d) => d.id === selectedB);

  // Find shared / unique cards
  const getCardMap = (cards: DeckCard[] | undefined) => {
    const map = new Map<string, DeckCard>();
    cards?.forEach((c) => map.set(c.card_name, c));
    return map;
  };

  const mapA = getCardMap(cardsA);
  const mapB = getCardMap(cardsB);

  const allCardNames = new Set([...mapA.keys(), ...mapB.keys()]);
  const shared = [...allCardNames].filter((n) => mapA.has(n) && mapB.has(n));
  const onlyA = [...allCardNames].filter((n) => mapA.has(n) && !mapB.has(n));
  const onlyB = [...allCardNames].filter((n) => !mapA.has(n) && mapB.has(n));

  if (decksLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const DeckSlot = ({
    label,
    selected,
    deck,
    cards,
    onSelect,
    onClear,
  }: {
    label: string;
    selected: string | null;
    deck: Deck | undefined;
    cards: DeckCard[] | undefined;
    onSelect: (id: string) => void;
    onClear: () => void;
  }) => {
    if (!selected || !deck) {
      return (
        <Card className="flex-1 min-w-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {decks?.map((d) => (
              <button
                key={d.id}
                onClick={() => onSelect(d.id)}
                className="w-full flex items-center gap-2 rounded-lg border p-2.5 text-left text-sm hover:bg-muted/50 transition-colors"
              >
                <Plus className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium truncate">{d.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {d.archetype} · {format(new Date(d.created_at), "MMM d")}
                  </p>
                </div>
              </button>
            ))}
            {!decks?.length && <p className="text-sm text-muted-foreground text-center py-4">No decks yet</p>}
          </CardContent>
        </Card>
      );
    }

    // Group cards by type
    const groups: Record<string, DeckCard[]> = {};
    cards?.forEach((c) => {
      const g = getTypeGroup(c.card_type || "");
      if (!groups[g]) groups[g] = [];
      groups[g].push(c);
    });

    const totalCards = cards?.reduce((s, c) => s + c.quantity, 0) || 0;

    return (
      <Card className="flex-1 min-w-0">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <CardTitle className="text-sm truncate">{deck.name}</CardTitle>
              <CardDescription className="flex items-center gap-1.5 mt-0.5">
                <Badge variant="secondary" className="text-[10px]">{deck.archetype}</Badge>
                <span className="text-xs">{totalCards} cards</span>
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-xs h-7" onClick={onClear}>
              Change
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {deck.strategy_notes && (
            <p className="text-xs text-muted-foreground line-clamp-3">{deck.strategy_notes}</p>
          )}
          {Object.entries(groups).map(([group, groupCards]) => (
            <div key={group}>
              <p className="text-xs font-semibold text-muted-foreground mb-1">
                {group} ({groupCards.reduce((s, c) => s + c.quantity, 0)})
              </p>
              <div className="space-y-0.5">
                {groupCards.sort((a, b) => a.card_name.localeCompare(b.card_name)).map((c, i) => {
                  const inOther = label === "Deck A" ? mapB.has(c.card_name) : mapA.has(c.card_name);
                  return (
                    <div
                      key={i}
                      className={`flex items-center gap-2 rounded px-1.5 py-0.5 text-xs ${
                        inOther ? "bg-primary/5" : "bg-accent/50"
                      }`}
                    >
                      {c.card_image_url ? (
                        <img src={c.card_image_url} alt="" className="h-6 w-4 rounded-sm object-cover flex-shrink-0" />
                      ) : (
                        <div className="h-6 w-4 rounded-sm bg-muted flex-shrink-0" />
                      )}
                      <span className="truncate flex-1">{c.card_name}</span>
                      <span className="text-muted-foreground flex-shrink-0">×{c.quantity}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  };

  const bothSelected = selectedA && selectedB && cardsA && cardsB;

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard/decks/auto-builder")} className="gap-1">
        <ArrowLeft className="h-4 w-4" /> Back to Builder
      </Button>

      <div>
        <h1 className="text-xl font-bold tracking-tight">Compare Decks</h1>
        <p className="text-sm text-muted-foreground">Select two decks to compare side by side</p>
      </div>

      {/* Comparison stats */}
      {bothSelected && (
        <div className="grid grid-cols-3 gap-2">
          <Card className="p-3 text-center">
            <p className="text-2xl font-bold text-primary">{shared.length}</p>
            <p className="text-xs text-muted-foreground">Shared Cards</p>
          </Card>
          <Card className="p-3 text-center">
            <p className="text-2xl font-bold text-accent-foreground">{onlyA.length}</p>
            <p className="text-xs text-muted-foreground">Only in A</p>
          </Card>
          <Card className="p-3 text-center">
            <p className="text-2xl font-bold text-accent-foreground">{onlyB.length}</p>
            <p className="text-xs text-muted-foreground">Only in B</p>
          </Card>
        </div>
      )}

      {/* Side by side */}
      <div className="grid gap-4 md:grid-cols-2">
        <DeckSlot
          label="Deck A"
          selected={selectedA}
          deck={deckA}
          cards={cardsA}
          onSelect={(id) => setSelectedA(id)}
          onClear={() => setSelectedA(null)}
        />
        <DeckSlot
          label="Deck B"
          selected={selectedB}
          deck={deckB}
          cards={cardsB}
          onSelect={(id) => setSelectedB(id)}
          onClear={() => setSelectedB(null)}
        />
      </div>

      {/* Shared cards detail */}
      {bothSelected && shared.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Layers className="h-4 w-4" /> Shared Cards ({shared.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-1 sm:grid-cols-2">
              {shared.sort().map((name) => {
                const a = mapA.get(name)!;
                const b = mapB.get(name)!;
                return (
                  <div key={name} className="flex items-center gap-2 rounded px-2 py-1 text-xs bg-primary/5">
                    <span className="truncate flex-1">{name}</span>
                    <span className="text-muted-foreground">A: ×{a.quantity}</span>
                    <span className="text-muted-foreground">B: ×{b.quantity}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DeckCompare;
