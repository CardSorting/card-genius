import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext, Game } from "@/hooks/useGameContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ThumbsUp, ChevronDown, ChevronUp, Trophy, Flame, Clock, TrendingUp, Zap } from "lucide-react";
import { format } from "date-fns";

type CommunityDeck = {
  id: string;
  name: string;
  archetype: string;
  strategy_notes: string | null;
  created_at: string;
  format: string | null;
  game: string;
  vote_count: number;
  user_voted: boolean;
};

type DeckCard = {
  card_id: string;
  card_name: string;
  card_image_url: string | null;
  card_type: string | null;
  quantity: number;
};

type SortMode = "popular" | "newest" | "hot";

const GAME_TABS: { value: Game; label: string; emoji: string; accent: string }[] = [
  { value: "pokemon", label: "Pokémon", emoji: "⚡", accent: "data-[state=active]:bg-yellow-500/15 data-[state=active]:text-yellow-400 data-[state=active]:border-yellow-500/40" },
  { value: "mtg", label: "Magic", emoji: "🔮", accent: "data-[state=active]:bg-purple-500/15 data-[state=active]:text-purple-400 data-[state=active]:border-purple-500/40" },
  { value: "yugioh", label: "Yu-Gi-Oh!", emoji: "🌀", accent: "data-[state=active]:bg-blue-500/15 data-[state=active]:text-blue-400 data-[state=active]:border-blue-500/40" },
];

const SORT_OPTIONS: { value: SortMode; label: string; icon: typeof Flame }[] = [
  { value: "popular", label: "Top", icon: TrendingUp },
  { value: "hot", label: "Hot", icon: Flame },
  { value: "newest", label: "New", icon: Clock },
];

const CommunityDecks = () => {
  const { user } = useAuth();
  const { game, setGame } = useGameContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("popular");

  const { data: decks, isLoading } = useQuery({
    queryKey: ["community-decks", game, user?.id],
    queryFn: async () => {
      const { data: publishedDecks, error } = await supabase
        .from("decks")
        .select("*")
        .eq("game", game)
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      if (error) throw error;

      const deckIds = (publishedDecks ?? []).map((d) => d.id);
      if (!deckIds.length) return [];

      const { data: votes } = await supabase
        .from("deck_votes")
        .select("deck_id")
        .in("deck_id", deckIds);

      const { data: userVotes } = await supabase
        .from("deck_votes")
        .select("deck_id")
        .eq("user_id", user?.id ?? "")
        .in("deck_id", deckIds);

      const voteCounts: Record<string, number> = {};
      votes?.forEach((v) => {
        voteCounts[v.deck_id] = (voteCounts[v.deck_id] || 0) + 1;
      });
      const userVoteSet = new Set(userVotes?.map((v) => v.deck_id));

      return (publishedDecks ?? []).map((d) => ({
        ...d,
        vote_count: voteCounts[d.id] || 0,
        user_voted: userVoteSet.has(d.id),
      })) as CommunityDeck[];
    },
    enabled: !!user,
  });

  const sortedDecks = (() => {
    if (!decks) return [];
    const copy = [...decks];
    switch (sortMode) {
      case "popular":
        return copy.sort((a, b) => b.vote_count - a.vote_count);
      case "newest":
        return copy.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      case "hot": {
        // Hot = votes weighted by recency (last 7 days get a boost)
        const now = Date.now();
        const DAY = 86400000;
        return copy.sort((a, b) => {
          const ageA = (now - new Date(a.created_at).getTime()) / DAY;
          const ageB = (now - new Date(b.created_at).getTime()) / DAY;
          const scoreA = a.vote_count / Math.max(1, ageA * 0.5);
          const scoreB = b.vote_count / Math.max(1, ageB * 0.5);
          return scoreB - scoreA;
        });
      }
      default:
        return copy;
    }
  })();

  const { data: deckCards } = useQuery({
    queryKey: ["community-deck-cards", expandedId],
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

  const voteMutation = useMutation({
    mutationFn: async ({ deckId, hasVoted }: { deckId: string; hasVoted: boolean }) => {
      if (hasVoted) {
        const { error } = await supabase
          .from("deck_votes")
          .delete()
          .eq("deck_id", deckId)
          .eq("user_id", user!.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("deck_votes")
          .insert({ deck_id: deckId, user_id: user!.id });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community-decks"] });
    },
    onError: (err: Error) => {
      toast({ title: "Vote failed", description: err.message, variant: "destructive" });
    },
  });

  const currentGameTab = GAME_TABS.find((t) => t.value === game)!;
  const totalDecks = decks?.length ?? 0;
  const totalVotes = decks?.reduce((sum, d) => sum + d.vote_count, 0) ?? 0;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Trophy className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight">Community Decks</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Browse, vote, and discover the best decks built by the community.
        </p>
      </div>

      {/* Game Tabs */}
      <Tabs
        value={game}
        onValueChange={(v) => {
          setGame(v as Game);
          setExpandedId(null);
        }}
      >
        <TabsList className="grid w-full grid-cols-3 bg-muted/50">
          {GAME_TABS.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className={`gap-1.5 border border-transparent text-xs font-semibold transition-all ${tab.accent}`}
            >
              <span>{tab.emoji}</span>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Stats bar + Sort */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Zap className="h-3 w-3" />
            {totalDecks} {totalDecks === 1 ? "deck" : "decks"}
          </span>
          <span className="flex items-center gap-1">
            <ThumbsUp className="h-3 w-3" />
            {totalVotes} {totalVotes === 1 ? "vote" : "votes"}
          </span>
        </div>
        <div className="flex gap-1">
          {SORT_OPTIONS.map(({ value, label, icon: Icon }) => (
            <Button
              key={value}
              size="sm"
              variant={sortMode === value ? "secondary" : "ghost"}
              className="h-7 gap-1 px-2 text-xs"
              onClick={() => setSortMode(value)}
            >
              <Icon className="h-3 w-3" />
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Deck List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : !sortedDecks.length ? (
        <div className="rounded-lg border border-dashed py-16 text-center">
          <p className="text-lg font-medium text-muted-foreground">
            No {currentGameTab.label} decks published yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground/70">
            Be the first — publish a deck from your Saved Decks!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedDecks.map((deck, index) => {
            const isExpanded = expandedId === deck.id;
            const isTop = index === 0 && deck.vote_count > 0 && sortMode === "popular";
            return (
              <Card
                key={deck.id}
                className={isTop ? "border-primary/50 shadow-sm shadow-primary/10" : ""}
              >
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : deck.id)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {isTop && <span className="text-lg">🏆</span>}
                        {index === 1 && deck.vote_count > 0 && sortMode === "popular" && <span className="text-lg">🥈</span>}
                        {index === 2 && deck.vote_count > 0 && sortMode === "popular" && <span className="text-lg">🥉</span>}
                        <CardTitle className="truncate text-base">{deck.name}</CardTitle>
                      </div>
                      <CardDescription className="flex flex-wrap items-center gap-2 pt-0.5">
                        <Badge variant="secondary" className="text-[10px]">
                          {deck.archetype}
                        </Badge>
                        {deck.format && (
                          <Badge variant="outline" className="text-[10px]">
                            {deck.format}
                          </Badge>
                        )}
                        <span className="text-[10px]">
                          {format(new Date(deck.created_at), "MMM d, yyyy")}
                        </span>
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        size="sm"
                        variant={deck.user_voted ? "default" : "outline"}
                        className="gap-1 tabular-nums"
                        onClick={(e) => {
                          e.stopPropagation();
                          voteMutation.mutate({ deckId: deck.id, hasVoted: deck.user_voted });
                        }}
                        disabled={voteMutation.isPending}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        {deck.vote_count}
                      </Button>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </CardHeader>
                {isExpanded && (
                  <CardContent className="space-y-3">
                    {deck.strategy_notes && (
                      <p className="rounded-md bg-muted/50 p-3 text-sm text-muted-foreground italic">
                        {deck.strategy_notes}
                      </p>
                    )}
                    {deckCards && deckCards.length > 0 && (
                      <div className="space-y-1">
                        {deckCards.map((c, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between rounded px-2 py-1 text-sm odd:bg-muted/30"
                          >
                            <span>{c.card_name}</span>
                            <span className="tabular-nums text-muted-foreground">×{c.quantity}</span>
                          </div>
                        ))}
                        <p className="pt-1 text-right text-xs text-muted-foreground">
                          {deckCards.reduce((s, c) => s + c.quantity, 0)} cards total
                        </p>
                      </div>
                    )}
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

export default CommunityDecks;
