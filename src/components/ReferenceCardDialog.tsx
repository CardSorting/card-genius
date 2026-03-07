import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Loader2, Plus, Info } from "lucide-react";
import { type Game } from "@/hooks/useGameContext";

type ReferenceCard = {
  id: string;
  name: string;
  type: string;
  text: string;
  image: string;
  game: Game;
};

interface ReferenceCardDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (card: ReferenceCard) => void;
  currentGame: Game | "all";
}

export const ReferenceCardDialog = ({ isOpen, onClose, onSelect, currentGame }: ReferenceCardDialogProps) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ReferenceCard[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const search = async () => {
    if (!query.trim()) return;
    setIsSearching(true);
    
    // Default to MTG if 'all' is selected, or use the current game
    const gameToSearch = currentGame === "all" ? "mtg" : currentGame;
    
    try {
      if (gameToSearch === "mtg") {
        const res = await fetch(`https://api.scryfall.com/cards/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.data?.slice(0, 10).map((c: any) => ({
            id: c.id,
            name: c.name,
            type: c.type_line,
            text: c.oracle_text || c.card_faces?.[0]?.oracle_text || "",
            image: c.image_uris?.small || c.card_faces?.[0]?.image_uris?.small || "",
            game: "mtg"
          })) || []);
        }
      } else if (gameToSearch === "yugioh") {
        const res = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.data?.slice(0, 10).map((c: any) => ({
            id: String(c.id),
            name: c.name,
            type: c.type,
            text: c.desc,
            image: c.card_images?.[0]?.image_url_small || "",
            game: "yugioh"
          })) || []);
        }
      } else if (gameToSearch === "pokemon") {
        const res = await fetch(`https://api.pokemontcg.io/v2/cards?q=name:"${encodeURIComponent(query)}*"`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.data?.slice(0, 10).map((c: any) => ({
            id: c.id,
            name: c.name,
            type: c.supertype + " - " + (c.subtypes?.join(", ") || ""),
            text: c.abilities?.map((a: any) => `${a.name}: ${a.text}`).join("\n") || "" + "\n" + c.attacks?.map((a: any) => `${a.name}: ${a.text}`).join("\n") || "",
            image: c.images?.small || "",
            game: "pokemon"
          })) || []);
        }
      }
    } catch (e) {
      console.error("Search failed", e);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Info className="h-4 w-4 text-primary" />
            Attach Card Context
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="flex gap-2">
            <Input
              placeholder={`Search for a ${currentGame === 'all' ? 'card' : currentGame.toUpperCase() + ' card'}...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && search()}
            />
            <Button size="sm" onClick={search} disabled={isSearching}>
              {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </div>

          <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1">
            {results.map((card) => (
              <Card 
                key={card.id} 
                className="cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => {
                  onSelect(card);
                  onClose();
                }}
              >
                <CardContent className="p-3 flex items-center gap-3">
                  <img src={card.image} alt={card.name} className="h-12 w-9 rounded object-cover shadow-sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{card.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{card.type}</p>
                  </div>
                  <Plus className="h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Card>
            ))}
            {!isSearching && results.length === 0 && query && (
              <p className="text-center text-sm text-muted-foreground py-8">No cards found matching your query.</p>
            )}
            {!query && (
              <div className="text-center py-8 space-y-2">
                <p className="text-xs text-muted-foreground">Search for a card to give the Judge specific context.</p>
                <p className="text-[10px] text-muted-foreground/60">This helps the AI accurately cite rulings for these specific cards.</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
