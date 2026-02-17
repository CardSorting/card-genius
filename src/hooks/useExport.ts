import { useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import {
    ExportCard,
    exportToShopify,
    exportToWooCommerce,
    exportToEbay,
    exportToTCGplayer,
    exportToCardmarket
} from "@/utils/exportUtils";

import { CollectionCard } from "@/hooks/useCollection";

interface UseExportProps {
    cards: CollectionCard[];
    game: string;
    selectedIds?: Set<string>;
}

export const useExport = ({ cards, game, selectedIds }: UseExportProps) => {
    const { toast } = useToast();
    const [priceMultiplier, setPriceMultiplier] = useState<number>(1.0);

    const getExportCards = useCallback(() => {
        let sourceCards = cards;
        if (selectedIds && selectedIds.size > 0) {
            sourceCards = cards.filter(c => selectedIds.has(c.id));
        }

        return sourceCards as ExportCard[];
    }, [cards, selectedIds]);

    const handleExport = useCallback((type: "shopify" | "woocommerce" | "ebay" | "tcgplayer" | "cardmarket") => {
        const exportCards = getExportCards();
        if (exportCards.length === 0) {
            toast({
                title: "No cards to export",
                description: "Please select cards or ensure your collection is not empty.",
                variant: "destructive"
            });
            return;
        }

        const timestamp = new Date().toISOString().split("T")[0];
        const filename = `${type}_export_${game}_${timestamp}.csv`;
        const options = {
            cards: exportCards,
            filename,
            game,
            priceMultiplier
        };

        switch (type) {
            case "shopify":
                exportToShopify(options);
                break;
            case "woocommerce":
                exportToWooCommerce(options);
                break;
            case "ebay":
                exportToEbay(options);
                break;
            case "tcgplayer":
                exportToTCGplayer(options);
                break;
            case "cardmarket":
                exportToCardmarket(options);
                break;
        }

        toast({
            title: `Exported to ${type.charAt(0).toUpperCase() + type.slice(1)}`,
            description: `Successfully generated ${exportCards.length} items with ${priceMultiplier !== 1 ? `a ${((priceMultiplier - 1) * 100).toFixed(0)}% fee buffer.` : "original prices."}`,
        });
    }, [getExportCards, game, priceMultiplier, toast]);

    return {
        priceMultiplier,
        setPriceMultiplier,
        handleExport,
        exportCount: getExportCards().length
    };
};
