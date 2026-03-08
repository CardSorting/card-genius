import { useState } from "react";
import { Upload, FileText, Loader2, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface ParsedLine {
  quantity: number;
  name: string;
}

interface ImportDeckDialogProps {
  game: string;
  onImport: (cards: any[]) => void;
}

/** Parse common deck list formats: "4 Lightning Bolt", "4x Lightning Bolt", "Lightning Bolt x4" */
function parseDeckList(raw: string): ParsedLine[] {
  const lines = raw.split("\n").map(l => l.trim()).filter(Boolean);
  const results: ParsedLine[] = [];

  for (const line of lines) {
    // Skip comment/section lines
    if (line.startsWith("//") || line.startsWith("#") || line.startsWith("---") || line.endsWith(":")) continue;

    // "4x Card Name" or "4 Card Name"
    let match = line.match(/^(\d+)\s*[xX]?\s+(.+)$/);
    if (match) {
      results.push({ quantity: parseInt(match[1], 10), name: match[2].trim() });
      continue;
    }
    // "Card Name x4"
    match = line.match(/^(.+?)\s*[xX]\s*(\d+)$/);
    if (match) {
      results.push({ quantity: parseInt(match[2], 10), name: match[1].trim() });
      continue;
    }
    // Just a card name (qty 1)
    if (line.length > 1 && !line.match(/^\d+$/)) {
      results.push({ quantity: 1, name: line });
    }
  }

  return results;
}

async function lookupCards(parsed: ParsedLine[], game: string): Promise<any[]> {
  const results: any[] = [];

  for (const entry of parsed) {
    try {
      let card: any = null;

      if (game === "mtg") {
        const res = await fetch(`https://api.scryfall.com/cards/named?fuzzy=${encodeURIComponent(entry.name)}`);
        if (res.ok) {
          const data = await res.json();
          card = {
            card_id: data.id,
            card_name: data.name,
            card_image_url: data.image_uris?.normal || data.card_faces?.[0]?.image_uris?.normal || "",
            card_type: data.type_line || "Unknown",
            mana_cost: data.mana_cost,
            cmc: data.cmc,
            color_identity: data.color_identity,
            oracle_text: data.oracle_text,
            power: data.power,
            toughness: data.toughness,
            rarity: data.rarity,
            card_set: data.set_name,
            card_number: data.collector_number,
          };
        }
      } else if (game === "yugioh") {
        const res = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?name=${encodeURIComponent(entry.name)}`);
        if (res.ok) {
          const data = await res.json();
          const c = data.data?.[0];
          if (c) {
            card = {
              card_id: String(c.id),
              card_name: c.name,
              card_image_url: c.card_images?.[0]?.image_url || "",
              card_type: c.type || "Unknown",
              atk: c.atk,
              def: c.def,
              level: c.level,
              attribute: c.attribute,
              card_race: c.race,
              rarity: c.card_sets?.[0]?.set_rarity,
              card_set: c.card_sets?.[0]?.set_name,
            };
          }
        }
      } else if (game === "pokemon") {
        const res = await fetch(`https://api.pokemontcg.io/v2/cards?q=name:"${encodeURIComponent(entry.name)}"&pageSize=1`);
        if (res.ok) {
          const data = await res.json();
          const c = data.data?.[0];
          if (c) {
            card = {
              card_id: c.id,
              card_name: c.name,
              card_image_url: c.images?.small || "",
              card_type: c.supertype || "Unknown",
              hp: c.hp,
              energy_type: c.types?.[0],
              rarity: c.rarity,
              card_set: c.set?.name,
              card_number: c.number,
            };
          }
        }
      }

      if (card) {
        results.push({ ...card, quantity: entry.quantity });
      } else {
        results.push({ card_id: `unknown-${entry.name}`, card_name: entry.name, card_image_url: "", card_type: "Unknown", quantity: entry.quantity, _notFound: true });
      }
    } catch {
      results.push({ card_id: `error-${entry.name}`, card_name: entry.name, card_image_url: "", card_type: "Unknown", quantity: entry.quantity, _notFound: true });
    }
  }

  return results;
}

const EXAMPLE_LISTS: Record<string, string> = {
  mtg: `4 Lightning Bolt\n4 Goblin Guide\n4 Monastery Swiftspear\n20 Mountain`,
  yugioh: `3 Ash Blossom & Joyous Spring\n2 Effect Veiler\n1 Monster Reborn`,
  pokemon: `4 Charizard ex\n4 Charmander\n4 Arven\n4 Rare Candy`,
  onepiece: `4 Monkey.D.Luffy\n4 Roronoa Zoro\n4 Nami`,
};

export function ImportDeckDialog({ game, onImport }: ImportDeckDialogProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState<string[]>([]);
  const { toast } = useToast();

  const parsed = parseDeckList(text);
  const totalCards = parsed.reduce((s, p) => s + p.quantity, 0);

  const handleImport = async () => {
    if (parsed.length === 0) return;
    setLoading(true);
    setNotFound([]);

    try {
      const cards = await lookupCards(parsed, game);
      const missing = cards.filter(c => c._notFound).map(c => c.card_name);
      const found = cards.filter(c => !c._notFound);

      if (missing.length > 0) {
        setNotFound(missing);
      }

      if (found.length > 0) {
        onImport(found);
        toast({
          title: `Imported ${found.length} cards`,
          description: missing.length > 0 ? `${missing.length} cards couldn't be found` : undefined,
        });
        if (missing.length === 0) {
          setOpen(false);
          setText("");
        }
      } else {
        toast({ title: "No cards found", description: "Check your list format and try again.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Import failed", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setNotFound([]); } }}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8">
          <Upload className="h-3.5 w-3.5" />
          Import
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4" />
            Import Deck List
          </DialogTitle>
          <DialogDescription className="text-xs">
            Paste a deck list below. Supports formats like "4 Card Name", "4x Card Name", or "Card Name x4".
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <Textarea
            placeholder={EXAMPLE_LISTS[game] || EXAMPLE_LISTS.mtg}
            value={text}
            onChange={(e) => { setText(e.target.value); setNotFound([]); }}
            className="min-h-[180px] font-mono text-xs leading-relaxed"
            disabled={loading}
          />

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {parsed.length > 0 ? (
                <Badge variant="secondary" className="text-[10px] font-mono">
                  {parsed.length} unique · {totalCards} total
                </Badge>
              ) : (
                "Paste your list above"
              )}
            </span>
            <Badge variant="outline" className="text-[10px] uppercase">{game}</Badge>
          </div>

          {notFound.length > 0 && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-2.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-destructive">
                <AlertCircle className="h-3.5 w-3.5" />
                {notFound.length} card{notFound.length > 1 ? "s" : ""} not found
              </div>
              <div className="text-[10px] text-muted-foreground space-y-0.5">
                {notFound.map((name, i) => (
                  <p key={i} className="truncate">• {name}</p>
                ))}
              </div>
            </div>
          )}

          <Button
            className="w-full gap-2 font-bold"
            disabled={parsed.length === 0 || loading}
            onClick={handleImport}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Looking up cards…
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Import {totalCards} Cards
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
