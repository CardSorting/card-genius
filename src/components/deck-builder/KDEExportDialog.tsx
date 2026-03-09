import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileDown, Loader2 } from "lucide-react";
import { exportToKDEPDF, ExportCard } from "@/utils/exportUtils";
import { useToast } from "@/hooks/use-toast";
import { DeckCard, DeckZone, getTypeGroup } from "./types";

interface KDEExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cards: DeckCard[];
  deckName: string;
}

export function KDEExportDialog({ open, onOpenChange, cards, deckName }: KDEExportDialogProps) {
  const { toast } = useToast();
  const [playerName, setPlayerName] = useState("");
  const [playerId, setPlayerId] = useState("");
  const [eventName, setEventName] = useState("");
  const [exporting, setExporting] = useState(false);

  // Categorize cards into zones
  const mainDeckCards = cards.filter(c => {
    const zone = c.deck_zone;
    if (zone === 'side' || zone === 'extra') return false;
    const group = getTypeGroup(c.card_type || "", "yugioh");
    // Auto-detect extra deck monsters if not explicitly zoned
    if (group === "Extra Deck" && zone !== 'main') return false;
    return true;
  });

  const extraDeckCards = cards.filter(c => {
    const zone = c.deck_zone;
    if (zone === 'extra') return true;
    if (zone === 'side' || zone === 'main') return false;
    return getTypeGroup(c.card_type || "", "yugioh") === "Extra Deck";
  });

  const sideDeckCards = cards.filter(c => c.deck_zone === 'side');

  const mainCount = mainDeckCards.reduce((s, c) => s + c.quantity, 0);
  const extraCount = extraDeckCards.reduce((s, c) => s + c.quantity, 0);
  const sideCount = sideDeckCards.reduce((s, c) => s + c.quantity, 0);

  const handleExport = async () => {
    setExporting(true);
    try {
      // Convert DeckCard[] to ExportCard[] with zone info
      const exportCards: ExportCard[] = [
        ...mainDeckCards.map(c => ({ ...c, user_price: 0, card_set: c.set_name, deck_zone: 'main' as DeckZone })),
        ...extraDeckCards.map(c => ({ ...c, user_price: 0, card_set: c.set_name, deck_zone: 'extra' as DeckZone })),
        ...sideDeckCards.map(c => ({ ...c, user_price: 0, card_set: c.set_name, deck_zone: 'side' as DeckZone })),
      ];

      await exportToKDEPDF({
        cards: exportCards,
        name: deckName,
        playerName: playerName.trim() || undefined,
        playerId: playerId.trim() || undefined,
        eventName: eventName.trim() || undefined,
      });

      toast({
        title: "KDE PDF Generated!",
        description: "Check your downloads for the official tournament deck list.",
      });
      onOpenChange(false);
    } catch (e) {
      toast({
        title: "Export failed",
        description: (e as Error).message,
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-orange-500">
            <FileDown className="h-5 w-5" />
            Export to KDE Deck List
          </DialogTitle>
          <DialogDescription>
            Generate an official Konami tournament deck list PDF. Player info is optional.
          </DialogDescription>
        </DialogHeader>

        {/* Deck Summary */}
        <div className="grid grid-cols-3 gap-2 py-3">
          <div className="text-center p-3 rounded-lg bg-primary/10 border border-primary/20">
            <div className="text-2xl font-black text-primary">{mainCount}</div>
            <div className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Main Deck</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
            <div className="text-2xl font-black text-purple-500">{extraCount}</div>
            <div className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Extra Deck</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <div className="text-2xl font-black text-amber-500">{sideCount}</div>
            <div className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Side Deck</div>
          </div>
        </div>

        {/* Validation */}
        {mainCount < 40 && (
          <div className="text-xs text-amber-500 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
            ⚠️ Main deck has only {mainCount} cards. Official minimum is 40.
          </div>
        )}
        {mainCount > 60 && (
          <div className="text-xs text-destructive bg-destructive/10 p-2 rounded-lg border border-destructive/20">
            ❌ Main deck has {mainCount} cards. Official maximum is 60.
          </div>
        )}
        {extraCount > 15 && (
          <div className="text-xs text-destructive bg-destructive/10 p-2 rounded-lg border border-destructive/20">
            ❌ Extra deck has {extraCount} cards. Official maximum is 15.
          </div>
        )}
        {sideCount > 15 && (
          <div className="text-xs text-destructive bg-destructive/10 p-2 rounded-lg border border-destructive/20">
            ❌ Side deck has {sideCount} cards. Official maximum is 15.
          </div>
        )}

        {/* Player Info Form */}
        <div className="space-y-3 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="playerName" className="text-xs font-semibold">Full Name</Label>
            <Input
              id="playerName"
              placeholder="John Smith"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="h-9"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="playerId" className="text-xs font-semibold">Card Game ID (COSSY)</Label>
            <Input
              id="playerId"
              placeholder="1234567890"
              value={playerId}
              onChange={(e) => setPlayerId(e.target.value)}
              className="h-9"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="eventName" className="text-xs font-semibold">Event Name</Label>
            <Input
              id="eventName"
              placeholder="Regional Championship 2024"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              className="h-9"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={exporting}>
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            disabled={exporting || mainCount === 0}
            className="bg-orange-500 hover:bg-orange-600 text-white gap-2"
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
            Generate PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
