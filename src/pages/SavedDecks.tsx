import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext } from "@/hooks/useGameContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Copy, ChevronDown, ChevronUp, Trash2, Globe, Lock, GitCompare, Layers, Sparkles, PackageOpen } from "lucide-react";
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
  is_published: boolean;
};

const SavedDecks = () => {
  const { user } = useAuth();
  const { game } = useGameContext();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: decks, isLoading, refetch } = useQuery({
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

  const { data: deckCards } = useQuery({
    queryKey: ["deck-cards", expandedId],
    queryFn: async () => {
      if (!expandedId) return [];
      const { data, error } = await supabase
        .from("deck_cards")
        .select("*")
        .eq("deck_id", expandedId);
      if (error) throw error;
      return data as DeckCard[];
    },
    enabled: !!expandedId,
  });

  const exportDeck = (deck: Deck, cards: DeckCard[]) => {
    const lines = [`${deck.name} (${deck.archetype}${deck.format ? ` · ${deck.format}` : ""})`, ""];
    if (deck.strategy_notes) lines.push(deck.strategy_notes, "");
    cards.forEach((c) => lines.push(`${c.quantity}x ${c.card_name}`));
    navigator.clipboard.writeText(lines.join("\n"));
    toast({ title: "Deck copied to clipboard" });
  };

  const togglePublish = async (deck: Deck) => {
    const { error } = await supabase
      .from("decks")
      .update({ is_published: !deck.is_published })
      .eq("id", deck.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      refetch();
      toast({ title: deck.is_published ? "Deck unpublished" : "Deck published to community!" });
    }
  };

  const deleteDeck = async (id: string) => {
    const { error } = await supabase.from("decks").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      refetch();
      if (expandedId === id) setExpandedId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-5 w-2/3" />
                  <div className="flex gap-2">
                    <Skeleton className="h-4 w-16 rounded-full" />
                    <Skeleton className="h-4 w-20 rounded-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <Skeleton className="h-4 w-4 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">My Decks</h1>
        {decks && decks.length >= 2 && (
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => navigate("/dashboard/decks/compare")}>
            <GitCompare className="h-3.5 w-3.5" /> Compare
          </Button>
        )}
      </div>

      {!decks?.length ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center space-y-6">
          <div className="p-5 rounded-full bg-muted/30">
            <PackageOpen className="h-12 w-12 text-muted-foreground" />
          </div>
          <div className="space-y-2 max-w-xs">
            <h2 className="text-lg font-bold">No decks yet</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Build your first deck using our auto-builder or create one manually card by card.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full max-w-xs">
            <Button className="flex-1 gap-2 font-bold" onClick={() => navigate("/dashboard/decks/auto-builder")}>
              <Sparkles className="h-4 w-4" />
              Auto-Builder
            </Button>
            <Button variant="outline" className="flex-1 gap-2 font-bold" onClick={() => navigate("/dashboard/decks/manual-builder")}>
              <Layers className="h-4 w-4" />
              Manual Builder
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {decks.map((deck) => {
            const isExpanded = expandedId === deck.id;
            return (
              <Card key={deck.id}>
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : deck.id)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">{deck.name}</CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-[10px]">{deck.archetype}</Badge>
                        {deck.format && <Badge variant="outline" className="text-[10px]">{deck.format}</Badge>}
                        {format(new Date(deck.created_at), "MMM d, yyyy")}
                      </CardDescription>
                    </div>
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </CardHeader>
                {isExpanded && (
                  <CardContent className="space-y-3">
                    {deck.strategy_notes && (
                      <p className="text-sm text-muted-foreground">{deck.strategy_notes}</p>
                    )}
                    {deckCards && (
                      <div className="space-y-1">
                        {deckCards.map((c, i) => (
                          <div key={i} className="flex items-center justify-between text-sm">
                            <span>{c.card_name}</span>
                            <span className="text-muted-foreground">×{c.quantity}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Button size="sm" variant={deck.is_published ? "default" : "secondary"} onClick={() => togglePublish(deck)}>
                        {deck.is_published ? <><Globe className="mr-1 h-3 w-3" /> Published</> : <><Lock className="mr-1 h-3 w-3" /> Publish</>}
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => deckCards && exportDeck(deck, deckCards)}>
                        <Copy className="mr-1 h-3 w-3" /> Export
                      </Button>
                      <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => deleteDeck(deck.id)}>
                        <Trash2 className="mr-1 h-3 w-3" /> Delete
                      </Button>
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SavedDecks;
