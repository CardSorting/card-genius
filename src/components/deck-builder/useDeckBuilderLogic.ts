import { useState, useMemo, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useCollection } from "@/hooks/useCollection";
import { useGameContext } from "@/hooks/useGameContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { DeckCard, DeckResult, AISuggestion, mtgArchetypes, ygoArchetypes, pokemonArchetypes, onepieceArchetypes } from "./types";
import { exportToShopify, exportToWooCommerce, exportToEbay, exportToTCGplayer, exportToCardmarket, exportToTournamentList, exportToKDEPDF, type ExportCard } from "@/utils/exportUtils";
import { CollectionCard } from "@/hooks/useCollection";

export function useDeckBuilderLogic() {
    const { data: collection, isLoading: collectionLoading } = useCollection();
    const { game } = useGameContext();
    const { user } = useAuth();
    const { toast } = useToast();
    const navigate = useNavigate();

    const [building, setBuilding] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [autoBuilding, setAutoBuilding] = useState(false);
    const [result, setResult] = useState<DeckResult | null>(null);
    const [suggestions, setSuggestions] = useState<AISuggestion[] | null>(null);
    const [selectedArchetype, setSelectedArchetype] = useState<string | null>(null);
    const [customPrompt, setCustomPrompt] = useState("");
    const [buildTab, setBuildTab] = useState<string>("smart");
    const [competitiveMode, setCompetitiveMode] = useState<"creative" | "max">("creative");
    const [isRefineDialogOpen, setIsRefineDialogOpen] = useState(false);
    // Game-specific advanced states
    const [ygoExtraDeckFocus, setYgoExtraDeckFocus] = useState(false);
    // Manual Build State
    const [manualDeck, setManualDeck] = useState<DeckCard[]>([]);

    const { data: recentDecks } = useQuery({
        queryKey: ["recent-decks", user?.id, game],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("decks")
                .select("*")
                .eq("game", game)
                .order("created_at", { ascending: false })
                .limit(5);
            if (error) throw error;
            return data;
        },
        enabled: !!user,
    });

    const archetypes = game === "mtg" ? mtgArchetypes : game === "yugioh" ? ygoArchetypes : game === "onepiece" ? onepieceArchetypes : pokemonArchetypes;
    const targetSize = game === "yugioh" ? 40 : game === "onepiece" ? 50 : 60;

    // Default to manual tab when collection is empty (so users can use API search)
    useEffect(() => {
        if (!collectionLoading && (!collection || collection.length === 0) && buildTab !== "manual") {
            setBuildTab("manual");
        }
    }, [collectionLoading, collection, buildTab]);

    const collectionPayload = useMemo(() => {
        if (!collection) return [];
        return collection.map((c: CollectionCard) => ({
            card_id: c.card_id, card_name: c.card_name, card_image_url: c.card_image_url,
            card_type: c.card_type, quantity: c.quantity,
            rarity: c.rarity, expansion: c.card_set, set_name: c.card_set,
            collector_number: c.card_number,
            ...(game === "mtg" ? {
                mana_cost: c.mana_cost, color_identity: c.color_identity, cmc: c.cmc, oracle_text: c.oracle_text,
                power: c.power, toughness: c.toughness
            } : {}),
            ...(game === "yugioh" ? {
                atk: c.atk, def: c.def, level: c.level, attribute: c.attribute, card_race: c.card_race
            } : {}),
            ...(game === "pokemon" ? {
                hp: c.hp, energy_type: c.energy_type, attacks: c.attacks, abilities: c.abilities,
                weaknesses: c.weaknesses, resistances: c.resistances, retreat_cost: c.retreat_cost,
                evolves_from: c.evolves_from, subtypes: c.subtypes
            } : {}),
            ...(game === "onepiece" ? {
                attribute: c.attribute, description: c.description, hp: c.hp,
                energy_type: c.energy_type, card_race: c.card_race
            } : {}),
        }));
    }, [collection, game]);

    const resetAll = useCallback(() => {
        setResult(null);
        setSelectedArchetype(null);
        setSuggestions(null);
        setCustomPrompt("");
    }, []);

    const analyzeCollection = async (isBeginner = false) => {
        if (!collection || collection.length === 0) {
            toast({ title: "Empty collection", description: "Add some cards first!", variant: "destructive" });
            return;
        }
        setAnalyzing(true);
        setSuggestions(null);
        try {
            const { data, error } = await supabase.functions.invoke("build-deck", {
                body: {
                    mode: "analyze",
                    game,
                    format: game === "mtg" ? "modern" : undefined,
                    collection: collectionPayload,
                    competitiveMode,
                    isBeginner,
                    ygoExtraDeckFocus: game === "yugioh" ? ygoExtraDeckFocus : undefined,
                },
            });
            if (error) throw error;
            setSuggestions(data.suggestions || []);
        } catch (error) {
            toast({ title: "Analysis failed", description: (error as Error).message, variant: "destructive" });
        } finally { setAnalyzing(false); }
    };

    const handleAutoBuild = async (isBeginner = false) => {
        if (!collection || collection.length === 0) {
            toast({ title: "Empty collection", description: "Add some cards first!", variant: "destructive" });
            return;
        }
        setAutoBuilding(true);
        resetAll();
        try {
            const { data: analysisData, error: analysisError } = await supabase.functions.invoke("build-deck", {
                body: {
                    mode: "analyze",
                    game,
                    format: game === "mtg" ? "modern" : undefined,
                    collection: collectionPayload,
                    competitiveMode,
                    isBeginner,
                    ygoExtraDeckFocus: game === "yugioh" ? ygoExtraDeckFocus : undefined,
                },
            });
            if (analysisError) throw analysisError;

            const topSuggestion = analysisData.suggestions?.[0];
            if (!topSuggestion) throw new Error("No strategies found for your collection.");

            const { data: buildData, error: buildError } = await supabase.functions.invoke("build-deck", {
                body: {
                    mode: "build",
                    archetype: topSuggestion.id,
                    game,
                    format: game === "mtg" ? "modern" : undefined,
                    collection: collectionPayload,
                    competitiveMode,
                    isBeginner,
                    ygoExtraDeckFocus: game === "yugioh" ? ygoExtraDeckFocus : undefined,
                },
            });
            if (buildError) throw buildError;

            setResult(buildData);
            toast({ title: "Auto-Pilot Complete!", description: `Built a ${topSuggestion.name} deck for you.` });
        } catch (error) {
            toast({ title: "Auto-Pilot failed", description: (error as Error).message, variant: "destructive" });
        } finally {
            setAutoBuilding(false);
        }
    };

    const buildDeck = async (archetypeId?: string, prompt?: string, isBeginner = false) => {
        if (!collection || collection.length === 0) {
            toast({ title: "Empty collection", description: "Add some cards first!", variant: "destructive" });
            return;
        }
        setSelectedArchetype(archetypeId || "custom");
        setBuilding(true);
        setResult(null);
        try {
            const { data, error } = await supabase.functions.invoke("build-deck", {
                body: {
                    mode: "build",
                    archetype: archetypeId || undefined,
                    customPrompt: prompt || undefined,
                    game,
                    format: game === "mtg" ? "modern" : undefined,
                    collection: collectionPayload,
                    competitiveMode,
                    isBeginner,
                    ygoExtraDeckFocus: game === "yugioh" ? ygoExtraDeckFocus : undefined,
                },
            });
            if (error) throw error;
            setResult(data);
        } catch (error) {
            toast({ title: "Build failed", description: (error as Error).message, variant: "destructive" });
        } finally { setBuilding(false); }
    };

    const refineDeck = async (feedback: string) => {
        if (!result || !collection || collection.length === 0) return;
        setBuilding(true);
        try {
            const { data, error } = await supabase.functions.invoke("build-deck", {
                body: {
                    mode: "refine",
                    userFeedback: feedback,
                    currentDeck: result,
                    collection: collectionPayload,
                    game,
                    format: game === "mtg" ? "modern" : undefined,
                    competitiveMode,
                    ygoExtraDeckFocus: game === "yugioh" ? ygoExtraDeckFocus : undefined,
                },
            });
            if (error) throw error;
            setResult(data);
            toast({ title: "Deck refined!", description: "Strategic adjustments applied based on your feedback." });
        } catch (error) {
            toast({ title: "Refinement failed", description: (error as Error).message, variant: "destructive" });
        } finally { setBuilding(false); }
    };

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

    const addToManualDeck = useCallback((card: CollectionCard | any) => {
        setManualDeck(prev => {
            const cardId = card.card_id;
            const existing = prev.find(c => c.card_id === cardId);
            if (existing) {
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
    }, [toast]);

    const removeFromManualDeck = useCallback((cardId: string) => {
        setManualDeck(prev => {
            const existing = prev.find(c => c.card_id === cardId);
            if (existing && existing.quantity > 1) {
                return prev.map(c => c.card_id === cardId ? { ...c, quantity: c.quantity - 1 } : c);
            }
            return prev.filter(c => c.card_id !== cardId);
        });
    }, []);

    const clearManualDeck = useCallback(() => {
        setManualDeck([]);
        toast({ title: "Deck cleared", description: "All cards removed from manual builder." });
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
        toast({ title: "Deck construction complete!", description: "Review and export your deck now." });
    }, [manualDeck, game, toast]);

    const exportDeck = useCallback(() => {
        if (!result) return;
        const list = result.cards.map(c => `${c.quantity} ${c.card_name}`).join("\n");
        navigator.clipboard.writeText(list);
        toast({ title: "Copied to clipboard!", description: "Deck list is ready to paste." });
    }, [result, toast]);

    const exportToPlatform = useCallback((platform: 'shopify' | 'woocommerce' | 'ebay' | 'tcgplayer' | 'cardmarket') => {
        if (!result) return;
        const exportCards = result.cards.map(c => ({
            ...c,
            id: c.card_id,
            user_price: 0,
            card_set: c.set_name || c.expansion
        })) as ExportCard[];

        const config = {
            shopify: { fn: exportToShopify, label: "Shopify" },
            woocommerce: { fn: exportToWooCommerce, label: "WooCommerce" },
            ebay: { fn: exportToEbay, label: "eBay" },
            tcgplayer: { fn: exportToTCGplayer, label: "TCGplayer" },
            cardmarket: { fn: exportToCardmarket, label: "Cardmarket" },
        };

        const { fn, label } = config[platform];
        fn({ cards: exportCards, filename: `${result.name}_${platform}.csv`, game });
        toast({ title: `Exported to ${label}!`, description: "CSV file has been downloaded." });
    }, [result, game, toast]);

    const exportDeckAsShopify = useCallback(() => exportToPlatform('shopify'), [exportToPlatform]);
    const exportDeckAsWooCommerce = useCallback(() => exportToPlatform('woocommerce'), [exportToPlatform]);
    const exportDeckAsEbay = useCallback(() => exportToPlatform('ebay'), [exportToPlatform]);
    const exportDeckAsTCGplayer = useCallback(() => exportToPlatform('tcgplayer'), [exportToPlatform]);
    const exportDeckAsCardmarket = useCallback(() => exportToPlatform('cardmarket'), [exportToPlatform]);

    const exportDeckAsTournament = useCallback(() => {
        if (!result) return;
        const exportCards = result.cards.map(c => ({
            ...c,
            id: c.card_id,
            user_price: 0,
            card_set: c.set_name || c.expansion
        })) as ExportCard[];
        exportToTournamentList({ cards: exportCards, name: result.name, game });
        toast({ title: "Tournament List Generated!", description: "Official format text file downloaded." });
    }, [result, game, toast]);

    const exportDeckAsKDEPDF = useCallback(() => {
        if (!result) return;
        const exportCards = result.cards.map(c => ({
            ...c,
            id: c.card_id,
            user_price: 0,
            card_set: c.set_name || c.expansion
        })) as ExportCard[];
        exportToKDEPDF({ cards: exportCards, name: result.name });
        toast({ title: "KDE PDF Generated!", description: "Official Yu-Gi-Oh! decklist downloaded." });
    }, [result, toast]);

    return {
        game,
        collection,
        recentDecks,
        building,
        analyzing,
        autoBuilding,
        result,
        suggestions,
        selectedArchetype,
        customPrompt,
        buildTab,
        competitiveMode,
        isRefineDialogOpen,
        archetypes,
        targetSize,
        ygoExtraDeckFocus,
        setCustomPrompt,
        setBuildTab,
        setCompetitiveMode,
        setIsRefineDialogOpen,
        setYgoExtraDeckFocus,
        analyzeCollection,
        handleAutoBuild,
        buildDeck,
        refineDeck,
        saveDeck,
        resetAll,
        exportDeck,
        exportDeckAsShopify,
        exportDeckAsWooCommerce,
        exportDeckAsEbay,
        exportDeckAsTCGplayer,
        exportDeckAsCardmarket,
        exportDeckAsTournament,
        exportDeckAsKDEPDF,
        manualDeck,
        addToManualDeck,
        removeFromManualDeck,
        clearManualDeck,
        confirmManualDeck,
        collectionLoading,
    };
}
