import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ThumbsUp, ChevronDown, ChevronUp, Copy, Share2, Loader2, LayoutGrid, List } from "lucide-react";
import { format } from "date-fns";
import { GAME_CONFIG } from "./CommunityHero";
import type { Game } from "@/hooks/useGameContext";
import CardHoverPreview from "@/components/CardHoverPreview";
import CardPreviewDialog from "@/components/CardPreviewDialog";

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

type Props = {
  deck: CommunityDeck;
  index: number;
  game: Game;
  sortMode: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onVote: (deckId: string, hasVoted: boolean) => void;
  isVoting: boolean;
};

const MEDALS = ["🏆", "🥈", "🥉"];

const CommunityDeckCard = ({ deck, index, game, sortMode, isExpanded, onToggleExpand, onVote, isVoting }: Props) => {
  const { toast } = useToast();
  const cfg = GAME_CONFIG[game];
  const medal = sortMode === "popular" && deck.vote_count > 0 && index < 3 ? MEDALS[index] : null;
  const isTop = medal === MEDALS[0];
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [previewCard, setPreviewCard] = useState<DeckCard | null>(null);

  const { data: deckCards, isLoading: cardsLoading } = useQuery({
    queryKey: ["community-deck-cards", deck.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("deck_cards")
        .select("*")
        .eq("deck_id", deck.id);
      if (error) throw error;
      return data as DeckCard[];
    },
    enabled: isExpanded,
  });

  const copyDeckList = () => {
    if (!deckCards) return;
    const lines = [`${deck.name} (${deck.archetype}${deck.format ? ` · ${deck.format}` : ""})`, ""];
    if (deck.strategy_notes) lines.push(deck.strategy_notes, "");
    deckCards.forEach((c) => lines.push(`${c.quantity}x ${c.card_name}`));
    navigator.clipboard.writeText(lines.join("\n"));
    toast({ title: "Deck list copied to clipboard" });
  };

  return (
    <>
      <Card
        className={`group transition-all duration-200 hover:shadow-md ${
          isTop
            ? `border-primary/40 shadow-sm shadow-primary/10 ${cfg.bg}`
            : "hover:border-border/80"
        }`}
      >
        <CardHeader
          className="cursor-pointer select-none p-4 sm:p-6"
          onClick={onToggleExpand}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {sortMode === "popular" && (
                <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-transform group-hover:scale-105 ${
                  medal ? `${cfg.bg} ${cfg.border} border shadow-sm` : "bg-muted/50 text-muted-foreground"
                }`}>
                  {medal || <span className="text-xs">#{index + 1}</span>}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <CardTitle className="truncate text-sm font-semibold sm:text-base">
                  {deck.name}
                </CardTitle>
                <CardDescription className="flex flex-wrap items-center gap-1.5 pt-1">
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

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={deck.user_voted ? "default" : "outline"}
                className={`gap-1.5 tabular-nums transition-all ${
                  deck.user_voted ? "shadow-sm" : "hover:border-primary/50"
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  onVote(deck.id, deck.user_voted);
                }}
                disabled={isVoting}
              >
                <ThumbsUp className={`h-3.5 w-3.5 transition-transform ${deck.user_voted ? "scale-110" : "group-hover:scale-105"}`} />
                {deck.vote_count}
              </Button>
              <div className="rounded-lg p-1.5 text-muted-foreground transition-colors group-hover:bg-muted/50">
                {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </div>
          </div>
        </CardHeader>

        {isExpanded && (
          <CardContent className="space-y-4 px-4 pb-4 pt-0 sm:px-6 sm:pb-6">
            {deck.strategy_notes && (
              <div className={`rounded-xl border ${cfg.border} ${cfg.bg} p-3.5`}>
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">Strategy</p>
                <p className="text-sm leading-relaxed text-foreground/80">{deck.strategy_notes}</p>
              </div>
            )}

            {cardsLoading ? (
              <div className="flex justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : deckCards && deckCards.length > 0 ? (
              <div className="rounded-xl border bg-card/50 overflow-hidden">
                <div className="flex items-center justify-between border-b px-3.5 py-2.5">
                  <span className="text-xs font-medium text-muted-foreground">Card List</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {deckCards.reduce((s, c) => s + c.quantity, 0)} cards
                    </span>
                    <div className="flex gap-0.5 rounded-lg bg-muted/50 p-0.5">
                      <button
                        onClick={() => setViewMode("list")}
                        className={`rounded-md p-1 transition-all ${viewMode === "list" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                      >
                        <List className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => setViewMode("grid")}
                        className={`rounded-md p-1 transition-all ${viewMode === "grid" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                      >
                        <LayoutGrid className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>

                {viewMode === "list" ? (
                  <div className="divide-y divide-border/50">
                    {deckCards.map((c, i) => (
                      <CardHoverPreview key={i} imageUrl={c.card_image_url} cardName={c.card_name}>
                        <div
                          className="flex cursor-pointer items-center gap-3 px-3.5 py-2 transition-colors hover:bg-muted/30"
                          onClick={() => setPreviewCard(c)}
                        >
                          {c.card_image_url && (
                            <img src={c.card_image_url} alt={c.card_name} className="h-9 w-7 rounded-sm object-cover shadow-sm" />
                          )}
                          <span className="flex-1 truncate text-sm">{c.card_name}</span>
                          {c.card_type && (
                            <span className="hidden text-[10px] text-muted-foreground/60 sm:inline">{c.card_type}</span>
                          )}
                          <Badge variant="secondary" className="h-5 min-w-[24px] justify-center px-1.5 text-[10px] tabular-nums font-bold">
                            ×{c.quantity}
                          </Badge>
                        </div>
                      </CardHoverPreview>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2 p-3 sm:grid-cols-5 md:grid-cols-6">
                    {deckCards.map((c, i) => (
                      <div
                        key={i}
                        className="group/card relative cursor-pointer"
                        onClick={() => setPreviewCard(c)}
                      >
                        {c.card_image_url ? (
                          <img
                            src={c.card_image_url}
                            alt={c.card_name}
                            className="w-full rounded-lg object-cover shadow-sm transition-all duration-200 hover:scale-105 hover:shadow-md"
                          />
                        ) : (
                          <div className="flex aspect-[2.5/3.5] items-center justify-center rounded-lg bg-muted text-[10px] text-muted-foreground">
                            {c.card_name.slice(0, 8)}
                          </div>
                        )}
                        <Badge variant="secondary" className="absolute -right-1 -top-1 h-4 min-w-[18px] justify-center px-1 text-[9px] font-bold shadow-sm">
                          {c.quantity}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            <div className="flex gap-2 border-t pt-3">
              <Button size="sm" variant="secondary" className="gap-1.5 rounded-lg text-xs" onClick={copyDeckList} disabled={!deckCards?.length}>
                <Copy className="h-3 w-3" /> Copy List
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="gap-1.5 rounded-lg text-xs"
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

      <CardPreviewDialog
        card={previewCard ? { ...previewCard, quantity: previewCard.quantity } : null}
        open={!!previewCard}
        onOpenChange={(open) => !open && setPreviewCard(null)}
        game={game}
      />
    </>
  );
};

export default CommunityDeckCard;
