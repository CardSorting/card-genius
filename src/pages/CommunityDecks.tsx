import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext, Game } from "@/hooks/useGameContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2, ThumbsUp, ChevronDown, ChevronUp, Trophy, Flame, Clock,
  TrendingUp, Zap, Search, Sparkles, Users, Copy, Share2,
} from "lucide-react";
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

const GAME_CONFIG: Record<Game, { label: string; emoji: string; bg: string; border: string; text: string; glow: string }> = {
  pokemon: {
    label: "Pokémon",
    emoji: "⚡",
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/30",
    text: "text-yellow-400",
    glow: "shadow-yellow-500/10",
  },
  mtg: {
    label: "Magic",
    emoji: "🔮",
    bg: "bg-purple-500/10",
    border: "border-purple-500/30",
    text: "text-purple-400",
    glow: "shadow-purple-500/10",
  },
  yugioh: {
    label: "Yu-Gi-Oh!",
    emoji: "🌀",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    text: "text-blue-400",
    glow: "shadow-blue-500/10",
  },
};

const SORT_OPTIONS: { value: SortMode; label: string; icon: typeof Flame }[] = [
  { value: "popular", label: "Top Rated", icon: TrendingUp },
  { value: "hot", label: "Trending", icon: Flame },
  { value: "newest", label: "Latest", icon: Clock },
];

const MEDALS = ["🏆", "🥈", "🥉"];

const CommunityDecks = () => {
  const { user } = useAuth();
  const { game, setGame } = useGameContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("popular");
  const [search, setSearch] = useState("");

  const cfg = GAME_CONFIG[game];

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

  // Filter + sort
  const filteredDecks = (() => {
    if (!decks) return [];
    let result = [...decks];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.archetype.toLowerCase().includes(q) ||
          (d.format && d.format.toLowerCase().includes(q))
      );
    }

    switch (sortMode) {
      case "popular":
        return result.sort((a, b) => b.vote_count - a.vote_count);
      case "newest":
        return result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      case "hot": {
        const now = Date.now();
        const DAY = 86400000;
        return result.sort((a, b) => {
          const scoreA = a.vote_count / Math.max(1, ((now - new Date(a.created_at).getTime()) / DAY) * 0.5);
          const scoreB = b.vote_count / Math.max(1, ((now - new Date(b.created_at).getTime()) / DAY) * 0.5);
          return scoreB - scoreA;
        });
      }
      default:
        return result;
    }
  })();

  const { data: deckCards, isLoading: cardsLoading } = useQuery({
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
        const { error } = await supabase.from("deck_votes").delete().eq("deck_id", deckId).eq("user_id", user!.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("deck_votes").insert({ deck_id: deckId, user_id: user!.id });
        if (error) throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["community-decks"] }),
    onError: (err: Error) => toast({ title: "Vote failed", description: err.message, variant: "destructive" }),
  });

  const copyDeckList = (deck: CommunityDeck, cards: DeckCard[]) => {
    const lines = [`${deck.name} (${deck.archetype}${deck.format ? ` · ${deck.format}` : ""})`, ""];
    if (deck.strategy_notes) lines.push(deck.strategy_notes, "");
    cards.forEach((c) => lines.push(`${c.quantity}x ${c.card_name}`));
    navigator.clipboard.writeText(lines.join("\n"));
    toast({ title: "Deck list copied to clipboard" });
  };

  const totalDecks = decks?.length ?? 0;
  const totalVotes = decks?.reduce((sum, d) => sum + d.vote_count, 0) ?? 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Hero Banner */}
      <div className={`relative overflow-hidden rounded-xl border ${cfg.border} ${cfg.bg} p-6`}>
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/5 blur-2xl" />
        <div className="absolute -bottom-4 -left-4 h-24 w-24 rounded-full bg-primary/5 blur-2xl" />
        <div className="relative space-y-3">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${cfg.bg} border ${cfg.border}`}>
              <Trophy className={`h-5 w-5 ${cfg.text}`} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Community Decks</h1>
              <p className="text-xs text-muted-foreground">
                Discover top-rated decks built by players like you
              </p>
            </div>
          </div>

          {/* Game Switcher Pills */}
          <div className="flex gap-2">
            {(Object.keys(GAME_CONFIG) as Game[]).map((g) => {
              const c = GAME_CONFIG[g];
              const active = game === g;
              return (
                <button
                  key={g}
                  onClick={() => { setGame(g); setExpandedId(null); setSearch(""); }}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? `${c.bg} ${c.border} ${c.text} shadow-sm ${c.glow}`
                      : "border-border/50 bg-card/50 text-muted-foreground hover:border-border hover:text-foreground"
                  }`}
                >
                  <span>{c.emoji}</span>
                  {c.label}
                  {active && totalDecks > 0 && (
                    <Badge variant="secondary" className="ml-1 h-4 px-1.5 text-[9px]">{totalDecks}</Badge>
                  )}
                </button>
              );
            })}
          </div>

          {/* Stats Row */}
          <div className="flex items-center gap-5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Zap className="h-3 w-3" />
              <strong className="text-foreground">{totalDecks}</strong> {totalDecks === 1 ? "deck" : "decks"}
            </span>
            <span className="flex items-center gap-1.5">
              <ThumbsUp className="h-3 w-3" />
              <strong className="text-foreground">{totalVotes}</strong> {totalVotes === 1 ? "vote" : "votes"}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-3 w-3" />
              Community
            </span>
          </div>
        </div>
      </div>

      {/* Search + Sort Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, archetype, format…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 pl-9 text-sm"
          />
        </div>
        <div className="flex gap-1 rounded-lg bg-muted/50 p-1">
          {SORT_OPTIONS.map(({ value, label, icon: Icon }) => (
            <Button
              key={value}
              size="sm"
              variant="ghost"
              className={`h-7 gap-1.5 px-3 text-xs transition-all ${
                sortMode === value
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setSortMode(value)}
            >
              <Icon className="h-3 w-3" />
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : !filteredDecks.length ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16">
          <div className={`flex h-12 w-12 items-center justify-center rounded-full ${cfg.bg}`}>
            <Sparkles className={`h-6 w-6 ${cfg.text}`} />
          </div>
          <div className="text-center">
            <p className="text-base font-medium text-muted-foreground">
              {search ? `No decks matching "${search}"` : `No ${cfg.label} decks published yet`}
            </p>
            <p className="mt-1 text-sm text-muted-foreground/60">
              {search ? "Try adjusting your search" : "Be the first — publish a deck from your Saved Decks!"}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDecks.map((deck, index) => {
            const isExpanded = expandedId === deck.id;
            const medal = sortMode === "popular" && deck.vote_count > 0 && index < 3 ? MEDALS[index] : null;
            const isTop = medal === MEDALS[0];

            return (
              <Card
                key={deck.id}
                className={`group transition-all hover:shadow-md ${
                  isTop
                    ? `border-primary/40 shadow-sm shadow-primary/10 ${cfg.bg}`
                    : "hover:border-border"
                }`}
              >
                <CardHeader
                  className="cursor-pointer select-none"
                  onClick={() => setExpandedId(isExpanded ? null : deck.id)}
                >
                  <div className="flex items-center justify-between gap-3">
                    {/* Rank + Info */}
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      {/* Rank indicator */}
                      {sortMode === "popular" && (
                        <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                          medal ? `${cfg.bg} ${cfg.border} border` : "bg-muted/50 text-muted-foreground"
                        }`}>
                          {medal || `#${index + 1}`}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <CardTitle className="truncate text-sm font-semibold sm:text-base">
                          {deck.name}
                        </CardTitle>
                        <CardDescription className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <Badge variant="secondary" className="text-[10px] font-medium">
                            {deck.archetype}
                          </Badge>
                          {deck.format && (
                            <Badge variant="outline" className="text-[10px]">
                              {deck.format}
                            </Badge>
                          )}
                          <span className="text-[10px] text-muted-foreground/60">
                            {format(new Date(deck.created_at), "MMM d, yyyy")}
                          </span>
                        </CardDescription>
                      </div>
                    </div>

                    {/* Vote + Expand */}
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant={deck.user_voted ? "default" : "outline"}
                        className={`gap-1 tabular-nums transition-all ${
                          deck.user_voted ? "shadow-sm" : "hover:border-primary/50"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          voteMutation.mutate({ deckId: deck.id, hasVoted: deck.user_voted });
                        }}
                        disabled={voteMutation.isPending}
                      >
                        <ThumbsUp className={`h-3.5 w-3.5 ${deck.user_voted ? "" : "group-hover:text-primary"}`} />
                        {deck.vote_count}
                      </Button>
                      <div className="rounded-md p-1 text-muted-foreground transition-colors group-hover:bg-muted/50">
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </div>
                    </div>
                  </div>
                </CardHeader>

                {isExpanded && (
                  <CardContent className="space-y-4 pt-0">
                    {/* Strategy Notes */}
                    {deck.strategy_notes && (
                      <div className={`rounded-lg border ${cfg.border} ${cfg.bg} p-3`}>
                        <p className="text-xs font-medium text-muted-foreground/80 mb-1">Strategy</p>
                        <p className="text-sm leading-relaxed text-foreground/80">{deck.strategy_notes}</p>
                      </div>
                    )}

                    {/* Card List */}
                    {cardsLoading ? (
                      <div className="flex justify-center py-4">
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                      </div>
                    ) : deckCards && deckCards.length > 0 ? (
                      <div className="rounded-lg border bg-card/50">
                        <div className="flex items-center justify-between border-b px-3 py-2">
                          <span className="text-xs font-medium text-muted-foreground">
                            Card List
                          </span>
                          <span className="text-xs tabular-nums text-muted-foreground">
                            {deckCards.reduce((s, c) => s + c.quantity, 0)} cards
                          </span>
                        </div>
                        <div className="divide-y divide-border/50">
                          {deckCards.map((c, i) => (
                            <div key={i} className="flex items-center gap-3 px-3 py-1.5">
                              {c.card_image_url && (
                                <img
                                  src={c.card_image_url}
                                  alt={c.card_name}
                                  className="h-8 w-6 rounded-sm object-cover shadow-sm"
                                />
                              )}
                              <span className="flex-1 truncate text-sm">{c.card_name}</span>
                              {c.card_type && (
                                <span className="hidden text-[10px] text-muted-foreground/60 sm:inline">{c.card_type}</span>
                              )}
                              <Badge variant="secondary" className="h-5 min-w-[24px] justify-center px-1.5 text-[10px] tabular-nums">
                                ×{c.quantity}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {/* Actions */}
                    <div className="flex gap-2 border-t pt-3">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="gap-1.5 text-xs"
                        onClick={() => deckCards && copyDeckList(deck, deckCards)}
                        disabled={!deckCards?.length}
                      >
                        <Copy className="h-3 w-3" /> Copy List
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="gap-1.5 text-xs"
                        onClick={() => {
                          navigator.clipboard.writeText(window.location.href);
                          toast({ title: "Link copied!" });
                        }}
                      >
                        <Share2 className="h-3 w-3" /> Share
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

export default CommunityDecks;
