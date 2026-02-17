import { CollectionCard } from "@/hooks/useCollection";

export interface ExportCard {
    id: string; // Internal/Supabase ID
    card_id: string; // Game-specific unique ID (e.g., Scryfall ID)
    tcgplayer_id?: string;
    cardmarket_id?: string;
    card_name: string;
    card_set?: string;
    card_type?: string;
    collector_number?: string;
    rarity?: string;
    condition?: string;
    oracle_text?: string;
    description?: string;
    card_image_url?: string;
    user_price: number | null;
    quantity: number;
    game?: string;
}

export interface ExportOptions {
    cards: ExportCard[];
    filename: string;
    game?: string;
    priceMultiplier?: number;
}

/**
 * Escapes a string for CSV format by doubling quotes and wrapping in quotes if needed.
 */
const escapeCSV = (val: unknown) => {
    if (val === null || val === undefined) return "";
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
};

/**
 * Generates a slug-style handle from card data.
 */
const slugify = (text: string) => {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-") // Replace spaces with -
        .replace(/[^\w-]+/g, "") // Remove all non-word chars
        .replace(/--+/g, "-"); // Replace multiple - with single -
};

/**
 * Generates a CSV string from headers and data rows.
 */
const generateCSV = (headers: string[], rows: unknown[][]) => {
    const dataRows = [headers, ...rows];
    return dataRows.map((row) => row.map(escapeCSV).join(",")).join("\n");
};

/**
 * Triggers a browser download of a CSV file.
 */
export const downloadCSV = (csvContent: string, filename: string) => {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

/**
 * Formats collection data for Shopify import.
 */
export const exportToShopify = (options: ExportOptions) => {
    const headers = [
        "Handle", "Title", "Body (HTML)", "Vendor", "Standard Product Type", "Tags", "Published",
        "Option1 Name", "Option1 Value", "Variant SKU", "Variant Grams", "Variant Inventory Tracker",
        "Variant Inventory Qty", "Variant Inventory Policy", "Variant Fulfillment Service",
        "Variant Price", "Variant Compare At Price", "Variant Requires Shipping", "Variant Taxable",
        "Variant Barcode", "Image Src", "Image Position", "Image Alt Text", "Gift Card", "SEO Title", "SEO Description"
    ];

    const rows = options.cards.map((card) => {
        const priceMultiplier = options.priceMultiplier || 1;
        const adjustedPrice = card.user_price ? (card.user_price * priceMultiplier).toFixed(2) : "0.00";
        const gameName = (card.game || options.game || "tcg").toUpperCase();
        const handle = slugify(`${card.card_name}-${card.card_set || ""}-${card.card_id.slice(0, 8)}`);
        const title = card.card_set ? `[${card.card_set}] ${card.card_name} #${card.collector_number || ""}` : card.card_name;
        const tags = [
            `Game:${gameName}`,
            `Set:${card.card_set || "Unknown"}`,
            `Type:${card.card_type || "Card"}`,
            `Rarity:${card.rarity || "Common"}`,
            "Card Genius Export"
        ].join(", ");

        const bodyHtml = `
            <div class="card-details">
                <p><strong>Set:</strong> ${card.card_set || "N/A"}</p>
                <p><strong>Rarity:</strong> ${card.rarity || "N/A"}</p>
                <p><strong>Type:</strong> ${card.card_type || "N/A"}</p>
                ${card.oracle_text ? `<p><strong>Oracle Text:</strong> ${card.oracle_text}</p>` : ""}
            </div>
        `.replace(/\s+/g, " ").trim();

        return [
            handle, // Handle
            title, // Title
            bodyHtml, // Body (HTML)
            "Card Genius", // Vendor
            gameName, // Standard Product Type
            tags, // Tags
            "TRUE", // Published
            "Condition", // Option1 Name
            card.condition || "Near Mint", // Option1 Value
            card.card_id, // Variant SKU
            "0", // Variant Grams
            "shopify", // Variant Inventory Tracker
            card.quantity || 1, // Variant Inventory Qty
            "deny", // Variant Inventory Policy
            "manual", // Variant Fulfillment Service
            adjustedPrice, // Variant Price
            "", // Variant Compare At Price
            "TRUE", // Variant Requires Shipping
            "TRUE", // Variant Taxable
            "", // Variant Barcode
            card.card_image_url || "", // Image Src
            "1", // Image Position
            "", // Image Alt Text
            "FALSE", // Gift Card
            title, // SEO Title
            card.oracle_text?.slice(0, 160) || "", // SEO Description
        ];
    });

    const csvContent = generateCSV(headers, rows);
    downloadCSV(csvContent, options.filename);
};

/**
 * Formats collection data for WooCommerce import.
 */
export const exportToWooCommerce = (options: ExportOptions) => {
    const { cards, filename, game } = options;
    const headers = [
        "SKU", "Name", "Type", "Published", "Short description", "Description",
        "Regular price", "Categories", "Tags", "Stock", "Images"
    ];

    const rows = cards.map((card) => {
        const priceMultiplier = options.priceMultiplier || 1;
        const adjustedPrice = card.user_price ? (card.user_price * priceMultiplier).toFixed(2) : "0.00";
        const gameVal = (card.game || game || "tcg").toUpperCase();

        return [
            card.card_id, // SKU
            card.card_name, // Name
            "simple", // Type
            "1", // Published
            card.card_set || "", // Short desc
            card.oracle_text || card.description || "", // Description
            adjustedPrice, // Price
            `Trading Cards > ${gameVal} > ${card.card_set || "Other"}`, // Categories
            `${card.card_set || ""}, ${card.rarity || ""}, ${gameVal}`, // Tags
            card.quantity.toString(), // Stock
            card.card_image_url || "" // Images
        ];
    });

    const csv = generateCSV(headers, rows);
    downloadCSV(csv, filename);
};

/**
 * Formats collection data for eBay import (Simplified File Exchange format).
 */
export const exportToEbay = (options: ExportOptions) => {
    const headers = [
        "Action", "Category", "Title", "Subtitle", "Description", "ConditionID", "PicURL",
        "Quantity", "Duration", "StartPrice", "Location"
    ];

    const rows = options.cards.map((card) => {
        const priceMultiplier = options.priceMultiplier || 1;
        const adjustedPrice = card.user_price ? (card.user_price * priceMultiplier).toFixed(2) : "0.00";

        // eBay Category Mapping
        const gameCode = (card.game || options.game || "").toLowerCase();
        let categoryId = "183454"; // Default MTG
        if (gameCode === "yugioh") categoryId = "183456";
        if (gameCode === "pokemon") categoryId = "183457";

        // eBay Condition Mapping
        const cond = (card.condition || "Near Mint").toLowerCase();
        let conditionId = "1000"; // New/NM
        if (cond.includes("lightly")) conditionId = "3000";
        if (cond.includes("moderately") || cond === "gd") conditionId = "4000";
        if (cond.includes("heavily") || cond === "lp") conditionId = "5000";
        if (cond.includes("damaged") || cond === "po") conditionId = "6000";

        return [
            "Add", // Action
            categoryId, // Category
            card.card_name, // Title
            card.card_set || "", // Subtitle
            card.oracle_text || card.description || "", // Description
            conditionId, // ConditionID
            card.card_image_url || "", // PicURL
            card.quantity || 1, // Quantity
            "GTC", // Duration
            adjustedPrice, // StartPrice
            "US", // Location
        ];
    });

    const csvContent = generateCSV(headers, rows);
    downloadCSV(csvContent, options.filename);
};

export const exportToTCGplayer = (options: ExportOptions) => {
    const { cards } = options;
    const headers = [
        "TCGplayer ID",
        "Product Line",
        "Set Name",
        "Product Name",
        "Title",
        "Number",
        "Rarity",
        "Condition",
        "TCG Marketplace Price",
        "Add to Quantity",
        "Photo URL"
    ];

    const gameMap: Record<string, string> = {
        "mtg": "Magic: The Gathering",
        "yugioh": "Yu-Gi-Oh!",
        "pokemon": "Pokemon"
    };

    const rows = cards.map((card) => {
        const priceMultiplier = options.priceMultiplier || 1;
        const adjustedPrice = card.user_price ? (card.user_price * priceMultiplier).toFixed(2) : "0.01";

        // TCGplayer Condition Mapping
        const cond = (card.condition || "Near Mint").toLowerCase();
        let tcgCond = "Near Mint";
        if (cond.includes("lightly")) tcgCond = "Lightly Played";
        if (cond.includes("moderately") || cond === "gd") tcgCond = "Moderately Played";
        if (cond.includes("heavily") || cond === "lp") tcgCond = "Heavily Played";
        if (cond.includes("damaged") || cond === "po") tcgCond = "Damaged";

        return [
            card.tcgplayer_id || "",
            gameMap[options.game || ""] || "Magic: The Gathering",
            card.card_set || "",
            card.card_name,
            "",
            card.collector_number || "",
            card.rarity || "",
            tcgCond,
            adjustedPrice,
            card.quantity || 1,
            card.card_image_url || ""
        ];
    });

    const csvContent = generateCSV(headers, rows);
    downloadCSV(csvContent, options.filename);
};

export const exportToCardmarket = (options: ExportOptions) => {
    const { cards } = options;
    const headers = [
        "idProduct",
        "English Name",
        "Local Name",
        "Exp.",
        "Price",
        "Language",
        "Condition",
        "amount",
        "comments"
    ];

    const rows = cards.map((card) => {
        const priceMultiplier = options.priceMultiplier || 1;
        const adjustedPrice = card.user_price ? (card.user_price * priceMultiplier).toFixed(2) : "0.00";

        // Cardmarket Condition Mapping (MT, NM, EX, GD, LP, PL, PO)
        const cond = (card.condition || "Near Mint").toLowerCase();
        let cmCode = "MT"; // Default to Mint/NM
        if (cond.includes("near mint")) cmCode = "NM";
        if (cond.includes("lightly played")) cmCode = "EX";
        if (cond.includes("moderately played")) cmCode = "GD";
        if (cond.includes("heavily played")) cmCode = "LP";
        if (cond.includes("poor") || cond.includes("damaged")) cmCode = "PO";

        return [
            card.cardmarket_id || "",
            card.card_name,
            card.card_name,
            card.card_set || "",
            adjustedPrice,
            "1", // Language ID: 1 is English
            cmCode,
            card.quantity || 1,
            "Exported from Card Genius"
        ];
    });

    const csvContent = generateCSV(headers, rows);
    downloadCSV(csvContent, options.filename);
};
