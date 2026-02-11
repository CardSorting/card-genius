import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext } from "@/hooks/useGameContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ThumbsUp, ChevronDown, ChevronUp, Trophy } from "lucide-react";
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

const CommunityDecks = () => {
  const { user } = useAuth();
  const { game } = useGameContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: decks, isLoading } = useQuery({
    queryKey: ["community-decks", game, user?.id],
    queryFn: async () => {
      // Get published decks
      const { data: publishedDecks, error } = await supabase
        .from("decks")
        .select("*")
        .eq("game", game)
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      if (error) throw error;

      // Get vote counts
      const { data: votes, error: votesError } = await supabase
        .from("deck_votes")
        .select("deck_id");
      if (votesError) throw votesError;

      // Get user's votes
      const { data: userVotes, error: userVotesError } = await supabase
        .from("deck_votes")
        .select("deck_id")
        .eq("user_id", user?.id ?? "");
      if (userVotesError) throw userVotesError;

      const voteCounts: Record<string, number> = {};
      votes?.forEach((v) => {
        voteCounts[v.deck_id] = (voteCounts[v.deck_id] || 0) + 1;
      });

      const userVoteSet = new Set(userVotes?.map((v) => v.deck_id));

      const enriched: CommunityDeck[] = (publishedDecks ?? []).map((d) => ({
        ...d,
        vote_count: voteCounts[d.id] || 0,
        user_voted: userVoteSet.has(d.id),
      }));

      // Sort by votes descending
      enriched.sort((a, b) => b.vote_count - a.vote_count);
      return enriched;
    },
    enabled: !!user,
  });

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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-2">
        <Trophy className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">Community Decks</h1>
      </div>
      <p className="text-sm text-muted-foreground">
        Browse and vote on decks published by the community. The most popular decks rise to the top.
      </p>

      {!decks?.length ? (
        <p className="py-12 text-center text-muted-foreground">
          No published decks yet. Be the first to publish one!
        </p>
      ) : (
        <div className="space-y-3">
          {decks.map((deck, index) => {
            const isExpanded = expandedId === deck.id;
            return (
              <Card key={deck.id} className={index === 0 && deck.vote_count > 0 ? "border-primary/50 shadow-sm shadow-primary/10" : ""}>
                <CardHeader className="cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : deck.id)}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {index === 0 && deck.vote_count > 0 && (
                          <span className="text-lg">🏆</span>
                        )}
                        <CardTitle className="truncate text-base">{deck.name}</CardTitle>
                      </div>
                      <CardDescription className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className="text-[10px]">{deck.archetype}</Badge>
                        {deck.format && <Badge variant="outline" className="text-[10px]">{deck.format}</Badge>}
                        {format(new Date(deck.created_at), "MMM d, yyyy")}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        size="sm"
                        variant={deck.user_voted ? "default" : "outline"}
                        className="gap-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          voteMutation.mutate({ deckId: deck.id, hasVoted: deck.user_voted });
                        }}
                        disabled={voteMutation.isPending}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        {deck.vote_count}
                      </Button>
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>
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
