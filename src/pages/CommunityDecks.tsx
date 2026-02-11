import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext } from "@/hooks/useGameContext";
import { useToast } from "@/hooks/use-toast";
import CommunityHero from "@/components/community/CommunityHero";
import CommunityToolbar, { type SortMode } from "@/components/community/CommunityToolbar";
import CommunityDeckCard from "@/components/community/CommunityDeckCard";
import CommunityEmptyState from "@/components/community/CommunityEmptyState";
import CommunityLoadingSkeleton from "@/components/community/CommunityLoadingSkeleton";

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

const CommunityDecks = () => {
  const { user } = useAuth();
  const { game, setGame } = useGameContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("popular");
  const [search, setSearch] = useState("");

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

  const totalDecks = decks?.length ?? 0;
  const totalVotes = decks?.reduce((sum, d) => sum + d.vote_count, 0) ?? 0;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <CommunityHero
        game={game}
        setGame={setGame}
        totalDecks={totalDecks}
        totalVotes={totalVotes}
        onGameChange={() => { setExpandedId(null); setSearch(""); }}
      />

      <CommunityToolbar
        search={search}
        setSearch={setSearch}
        sortMode={sortMode}
        setSortMode={setSortMode}
      />

      {isLoading ? (
        <CommunityLoadingSkeleton />
      ) : !filteredDecks.length ? (
        <CommunityEmptyState game={game} search={search} />
      ) : (
        <div className="space-y-3">
          {filteredDecks.map((deck, index) => (
            <CommunityDeckCard
              key={deck.id}
              deck={deck}
              index={index}
              game={game}
              sortMode={sortMode}
              isExpanded={expandedId === deck.id}
              onToggleExpand={() => setExpandedId(expandedId === deck.id ? null : deck.id)}
              onVote={(deckId, hasVoted) => voteMutation.mutate({ deckId, hasVoted })}
              isVoting={voteMutation.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommunityDecks;
