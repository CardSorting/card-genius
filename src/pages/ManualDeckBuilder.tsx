import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCollection } from "@/hooks/useCollection";
import { useGameContext } from "@/hooks/useGameContext";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { ManualBuildView } from "@/components/deck-builder/ManualBuildView";
import { ResultView } from "@/components/deck-builder/ResultView";
import { ImportDeckDialog } from "@/components/deck-builder/ImportDeckDialog";
import { DeckScanner } from "@/components/deck-builder/DeckScanner";
import { DeckCard, DeckResult, getTypeGroup } from "@/components/deck-builder/types";
import { ScanCandidate } from "@/components/scanner/types";
import { exportToShopify, exportToWooCommerce, exportToEbay, exportToTCGplayer, exportToCardmarket, exportToTournamentList, exportToKDEPDF, type ExportCard } from "@/utils/exportUtils";
import { CollectionCard } from "@/hooks/useCollection";

const ManualDeckBuilder = () => {
  const { data: collection, isLoading: collectionLoading } = useCollection();
  const { game } = useGameContext();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [manualDeck, setManualDeck] = useState<DeckCard[]>([]);
  const [result, setResult] = useState<DeckResult | null>(null);
  const [isRefineDialogOpen, setIsRefineDialogOpen] = useState(false);
  const [scanMode, setScanMode] = useState(false);

  const onCardScanned = useCallback((card: ScanCandidate) => {
    const maxCopies = game === "yugioh" ? 3 : 4;
    setManualDeck(prev => {
      const existing = prev.find(c => c.card_id === card.card_id);
      if (existing) {
        if (existing.quantity >= maxCopies) return prev;
        return prev.map(c => c.card_id === card.card_id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, {
        card_id: card.card_id,
        card_name: card.card_name,
        card_image_url: card.card_image_url || "",
        card_type: card.card_type || "Unknown",
        quantity: 1,
        rarity: card.rarity,
        set_name: card.card_set,
        collector_number: card.card_number,
        mana_cost: card.mana_cost,
        color_identity: card.color_identity,
        cmc: card.cmc,
        oracle_text: card.oracle_text,
        power: card.power,
        toughness: card.toughness,
        atk: card.atk,
        def: card.def,
        level: card.level,
        attribute: card.attribute,
        card_race: card.card_race,
        hp: card.hp,
        energy_type: card.energy_type,
      } as DeckCard];
    });
    toast({ title: "Scanned to deck", description: `${card.card_name} added.` });
  }, [game, toast]);

  const importCards = useCallback((cards: any[]) => {
    setManualDeck(prev => {
      let updated = [...prev];
      for (const card of cards) {
        const existing = updated.find(c => c.card_id === card.card_id);
        if (existing) {
          existing.quantity = Math.min(existing.quantity + card.quantity, game === "yugioh" ? 3 : 4);
        } else {
          updated.push({
            card_id: card.card_id,
            card_name: card.card_name,
            card_image_url: card.card_image_url || "",
            card_type: card.card_type || "Unknown",
            quantity: Math.min(card.quantity, game === "yugioh" ? 3 : 4),
            rarity: card.rarity,
            set_name: card.card_set,
            collector_number: card.card_number,
            mana_cost: card.mana_cost,
            color_identity: card.color_identity,
            cmc: card.cmc,
            oracle_text: card.oracle_text,
            power: card.power,
            toughness: card.toughness,
            atk: card.atk,
            def: card.def,
            level: card.level,
            attribute: card.attribute,
            card_race: card.card_race,
            hp: card.hp,
            energy_type: card.energy_type,
          } as DeckCard);
        }
      }
      return updated;
    });
    toast({ title: "Deck imported!", description: `${cards.length} unique cards added.` });
  }, [game, toast]);

  const targetSize = game === "yugioh" ? 40 : game === "onepiece" ? 50 : 60;

  const addToManualDeck = useCallback((card: CollectionCard | any) => {
    const maxCopies = game === "yugioh" ? 3 : 4;
    setManualDeck(prev => {
      const cardId = card.card_id;
      const existing = prev.find(c => c.card_id === cardId);
      if (existing) {
        if (existing.quantity >= maxCopies) return prev;
        return prev.map(c => c.card_id === cardId ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, {
        card_id: cardId,
        card_name: card.card_name,
        card_image_url: card.card_image_url || "",
        card_type: card.card_type || "Unknown",
        quantity: 1,
        rarity: card.rarity || undefined,
        set_name: card.card_set || card.set_name || undefined,
        collector_number: card.card_number || card.collector_number || undefined,
        mana_cost: card.mana_cost || undefined,
        color_identity: card.color_identity || undefined,
        cmc: card.cmc || undefined,
        oracle_text: card.oracle_text || undefined,
        power: card.power || undefined,
        toughness: card.toughness || undefined,
        atk: card.atk ?? undefined,
        def: card.def ?? undefined,
        level: card.level ?? undefined,
        attribute: card.attribute || undefined,
        card_race: card.card_race || undefined,
        hp: card.hp || undefined,
        energy_type: card.energy_type || undefined,
      } as DeckCard];
    });
    toast({ title: "Added to deck", description: `${card.card_name} added.` });
  }, [toast, game]);

  const removeFromManualDeck = useCallback((cardId: string) => {
    setManualDeck(prev => {
      const existing = prev.find(c => c.card_id === cardId);
      if (existing && existing.quantity > 1) {
        return prev.map(c => c.card_id === cardId ? { ...c, quantity: c.quantity - 1 } : c);
      }
      return prev.filter(c => c.card_id !== cardId);
    });
  }, []);

  const toggleCardZone = useCallback((cardId: string) => {
    setManualDeck(prev => prev.map(c => {
      if (c.card_id !== cardId) return c;
      const currentZone = c.deck_zone || 'main';
      const nextZone = currentZone === 'main' ? 'side' : 'main';
      return { ...c, deck_zone: nextZone };
    }));
  }, []);

  const clearManualDeck = useCallback(() => {
    setManualDeck([]);
    toast({ title: "Deck cleared", description: "All cards removed." });
  }, [toast]);

  const confirmManualDeck = useCallback(() => {
    if (manualDeck.length === 0) {
      toast({ title: "Deck is empty", description: "Add some cards first!", variant: "destructive" });
      return;
    }
    setResult({
      name: `Manual ${game.toUpperCase()} Deck`,
      archetype: "Manual Build",
      cards: manualDeck,
      strategy_notes: "Hand-crafted deck list created via Manual Builder.",
      total_cards: manualDeck.reduce((s, c) => s + c.quantity, 0),
    });
    toast({ title: "Deck complete!", description: "Review and export your deck." });
  }, [manualDeck, game, toast]);

  const resetAll = useCallback(() => {
    setResult(null);
  }, []);

  const saveDeck = async () => {
    if (!result || !user) return;
    try {
      const { data: deck, error: deckError } = await supabase
        .from("decks")
        .insert({ user_id: user.id, name: result.name, archetype: result.archetype || "Manual Build", strategy_notes: result.strategy_notes, game, format: game === "mtg" ? "modern" : null })
        .select().single();
      if (deckError) throw deckError;
      const deckCards = result.cards.map((c) => ({
        deck_id: deck.id, card_id: c.card_id, card_name: c.card_name,
        card_image_url: c.card_image_url, card_type: c.card_type, quantity: c.quantity, game,
      }));
      const { error: cardsError } = await supabase.from("deck_cards").insert(deckCards);
      if (cardsError) throw cardsError;
      toast({ title: "Deck saved!" });
      navigate("/dashboard/decks");
    } catch (error) { toast({ title: "Save failed", description: (error as Error).message, variant: "destructive" }); }
  };

  const exportDeck = useCallback(() => {
    if (!result) return;
    const list = result.cards.map(c => `${c.quantity} ${c.card_name}`).join("\n");
    navigator.clipboard.writeText(list);
    toast({ title: "Copied to clipboard!" });
  }, [result, toast]);

  const makeExportCards = (r: DeckResult): ExportCard[] =>
    r.cards.map(c => ({ ...c, id: c.card_id, user_price: 0, card_set: c.set_name || c.expansion })) as ExportCard[];

  const exportDeckAsShopify = useCallback(() => { if (!result) return; exportToShopify({ cards: makeExportCards(result), filename: `${result.name}_shopify.csv`, game }); toast({ title: "Exported to Shopify!" }); }, [result, game, toast]);
  const exportDeckAsWooCommerce = useCallback(() => { if (!result) return; exportToWooCommerce({ cards: makeExportCards(result), filename: `${result.name}_woo.csv`, game }); toast({ title: "Exported to WooCommerce!" }); }, [result, game, toast]);
  const exportDeckAsEbay = useCallback(() => { if (!result) return; exportToEbay({ cards: makeExportCards(result), filename: `${result.name}_ebay.csv`, game }); toast({ title: "Exported to eBay!" }); }, [result, game, toast]);
  const exportDeckAsTCGplayer = useCallback(() => { if (!result) return; exportToTCGplayer({ cards: makeExportCards(result), filename: `${result.name}_tcg.csv`, game }); toast({ title: "Exported to TCGplayer!" }); }, [result, game, toast]);
  const exportDeckAsCardmarket = useCallback(() => { if (!result) return; exportToCardmarket({ cards: makeExportCards(result), filename: `${result.name}_cm.csv`, game }); toast({ title: "Exported to Cardmarket!" }); }, [result, game, toast]);
  const exportDeckAsTournament = useCallback(() => { if (!result) return; exportToTournamentList({ cards: makeExportCards(result), name: result.name, game }); toast({ title: "Tournament list generated!" }); }, [result, game, toast]);
  const exportDeckAsKDEPDF = useCallback(async () => {
    if (!result) return;
    try {
      await exportToKDEPDF({ cards: makeExportCards(result), name: result.name });
      toast({ title: "KDE PDF generated!", description: "Check your downloads for the official tournament deck list." });
    } catch (e) {
      toast({ title: "PDF export failed", description: (e as Error).message, variant: "destructive" });
    }
  }, [result, toast]);

  if (collectionLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (result) {
    return (
      <ResultView
        result={result}
        game={game}
        targetSize={targetSize}
        building={false}
        isRefineDialogOpen={isRefineDialogOpen}
        setIsRefineDialogOpen={setIsRefineDialogOpen}
        resetAll={resetAll}
        exportDeck={exportDeck}
        exportDeckAsShopify={exportDeckAsShopify}
        exportDeckAsWooCommerce={exportDeckAsWooCommerce}
        exportDeckAsEbay={exportDeckAsEbay}
        exportDeckAsTCGplayer={exportDeckAsTCGplayer}
        exportDeckAsCardmarket={exportDeckAsCardmarket}
        exportDeckAsTournament={exportDeckAsTournament}
        exportDeckAsKDEPDF={exportDeckAsKDEPDF}
        saveDeck={saveDeck}
        refineDeck={async () => {}}
        isCommander={false}
      />
    );
  }

  return (
    <div className="space-y-4 pb-24 lg:pb-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => navigate("/dashboard/decks")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-base sm:text-2xl font-bold tracking-tight">Manual Builder</h1>
          <p className="text-[10px] sm:text-xs text-muted-foreground">Search, scan, or import cards to build your deck</p>
        </div>
        <Button
          variant={scanMode ? "default" : "outline"}
          size="icon"
          className="h-8 w-8 shrink-0 rounded-lg"
          onClick={() => setScanMode(!scanMode)}
        >
          <Camera className="h-4 w-4" />
        </Button>
        <ImportDeckDialog game={game} onImport={importCards} />
      </div>

      {scanMode ? (
        <DeckScanner onCardScanned={onCardScanned} onClose={() => setScanMode(false)} />
      ) : (
        <ManualBuildView
          game={game}
          collection={collection || []}
          manualDeck={manualDeck}
          addToManualDeck={addToManualDeck}
          removeFromManualDeck={removeFromManualDeck}
          clearManualDeck={clearManualDeck}
          confirmManualDeck={confirmManualDeck}
          toggleCardZone={game === 'yugioh' ? toggleCardZone : undefined}
        />
      )}

      {/* Show deck count even in scan mode */}
      {scanMode && manualDeck.length > 0 && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-4 py-2 rounded-full bg-primary text-primary-foreground shadow-2xl shadow-primary/30 animate-in fade-in slide-in-from-bottom-4">
          <span className="text-xs font-black uppercase tracking-wider">
            {manualDeck.reduce((s, c) => s + c.quantity, 0)} / {targetSize} cards
          </span>
          <Button size="sm" variant="secondary" className="h-7 rounded-full text-[10px] font-black" onClick={() => setScanMode(false)}>
            View Deck
          </Button>
        </div>
      )}
    </div>
  );
};

export default ManualDeckBuilder;
