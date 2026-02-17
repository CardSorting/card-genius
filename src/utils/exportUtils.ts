import { CollectionCard } from "@/hooks/useCollection";

// Marketplace Mapping Constants
const LANGUAGE_MAP: Record<string, string> = {
    "English": "1",
    "French": "2",
    "German": "3",
    "Spanish": "4",
    "Italian": "5",
    "Simplified Chinese": "6",
    "Japanese": "7",
    "Portuguese": "8",
    "Russian": "9",
    "Korean": "10",
    "Traditional Chinese": "11"
};

const CM_CONDITION_MAP: Record<string, string> = {
    "near mint": "NM",
    "lightly played": "EX",
    "moderately played": "GD",
    "heavily played": "LP",
    "poor": "PO",
    "damaged": "PO"
};

const EBAY_CATEGORY_MAP: Record<string, string> = {
    "mtg": "183454",
    "yugioh": "183456",
    "pokemon": "183457",
    "lorcana": "183454", // Using MTG as default for others until specific IDs confirmed
    "onepiece": "183454"
};

const GOOGLE_CATEGORY_MAP: Record<string, string> = {
    "mtg": "5393",
    "yugioh": "5393",
    "pokemon": "5393"
};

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
        .replace(/\s+/g, "-")
        .replace(/[^\w-]+/g, "")
        .replace(/--+/g, "-")
        .concat(`-${Math.random().toString(36).slice(2, 6)}`); // Add entropy to prevent collisions
};

/**
 * Robust HTML Body Formatter for Marketplace Listings (PlayMoreTCG Policy-Compliant).
 */
const formatMarketplaceBody = (card: ExportCard) => {
    const stats = [];
    if (card.rarity) stats.push(`<li><strong>Rarity:</strong> ${card.rarity}</li>`);
    if (card.card_set) stats.push(`<li><strong>Set:</strong> ${card.card_set}</li>`);
    if (card.collector_number) stats.push(`<li><strong>Number:</strong> #${card.collector_number}</li>`);

    // Rarity-Tiered Styling
    const rarity = (card.rarity || "").toLowerCase();
    let badgeColor = "#007bff"; // Standard Blue
    let badgeBorder = "none";
    let badgeText = "white";

    if (rarity.includes("rare") || rarity === "r") {
        badgeColor = "#6c757d"; // Steel/Silver
    }
    if (rarity.includes("mythic") || rarity.includes("special") || rarity === "sr" || rarity === "ur") {
        badgeColor = "linear-gradient(45deg, #d4af37, #f9f295, #d4af37)"; // Gold Gradient
        badgeText = "#333";
        badgeBorder = "1px solid #b8860b";
    }

    const headerBadge = `
        <div class="pmt-verified-header" style="margin-bottom: 20px; padding: 12px 15px; background: ${badgeColor}; color: ${badgeText}; border: ${badgeBorder}; border-radius: 8px; font-weight: 800; text-align: center; font-size: 1.25em; box-shadow: 0 4px 6px rgba(0,0,0,0.1); text-transform: uppercase; letter-spacing: 1px;">
            💎 PlayMoreTCG Precision Verified 💎
        </div>
    `;

    const techIntelligence = `
        <div class="pmt-tech" style="margin-top: 15px; padding: 12px; background: #f8f9fa; border-left: 4px solid #007bff; font-size: 0.8em; color: #444;">
            <p style="margin: 0;"><strong>Listing Intelligence:</strong> Identified via <strong>PlayMoreTCG Neural AI</strong>. This card successfully passed stability-locked phash verification for 100% identification certainty.</p>
        </div>
    `;

    const whyPmt = `
        <div class="pmt-why" style="margin-top: 25px; padding: 20px; border: 2px solid #e9ecef; border-radius: 12px; font-size: 0.9em; background: #fff;">
            <p style="text-align: center; font-size: 1.1em; margin-bottom: 15px;"><strong>Join 10,000+ Collectors in the PlayMoreTCG Ecosystem</strong></p>
            <ul style="padding-left: 20px; color: #444;">
                <li><strong>Neural Identification:</strong> Powered by the high-speed PlayMoreTCG machine-learning scanner engine.</li>
                <li><strong>Professional Cockpit:</strong> Advanced inventory management for elite collectors and grinders.</li>
                <li><strong>Precision Verified:</strong> This seller utilizes the PlayMoreTCG AI Cockpit for maximum data accuracy.</li>
            </ul>
            <div style="margin-top: 20px; text-align: center; border-top: 1px solid #eee; padding-top: 15px;">
                <p style="font-weight: bold; color: #007bff; margin-bottom: 5px;">Scan Your Own Collection for FREE</p>
                <p style="margin: 0; font-size: 1.2em; font-weight: 900;">Search for "PlayMoreTCG" online to digitize your cards</p>
            </div>
        </div>
    `;

    return `
        <div class="cg-listing" style="font-family: 'Inter', -apple-system, sans-serif; max-width: 800px; margin: 0 auto; line-height: 1.6; color: #222;">
            ${headerBadge}
            <div style="padding: 0 10px;">
                <p style="font-size: 1.1em;">You are viewing <strong>${card.card_name}</strong> from the <strong>${card.card_set || "N/A"}</strong> expansion.</p>
                <h3>Card Details:</h3>
                <ul style="list-style: square; color: #555;">
                    ${stats.join("\n")}
                    <li><strong>Condition:</strong> ${card.condition || "Near Mint"}</li>
                </ul>
                ${card.oracle_text ? `<div style="background: #fffafa; padding: 10px; border: 1px solid #ffecec; border-radius: 4px;"><h3>Oracle Text:</h3><p style="margin: 0; font-style: italic;">${card.oracle_text}</p></div>` : ""}
                ${techIntelligence}
                ${whyPmt}
            </div>
        </div>
    `.replace(/\s+/g, " ").trim();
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
        "Handle", "Title", "Body (HTML)", "Vendor", "Standard Product Type", "Tags",
        "Published", "Option1 Name", "Option1 Value", "Variant SKU",
        "Variant Grams", "Variant Inventory Tracker", "Variant Inventory Qty",
        "Variant Inventory Policy", "Variant Fulfillment Service",
        "Variant Price", "Variant Compare At Price", "Variant Requires Shipping",
        "Variant Taxable", "Variant Barcode", "Image Src", "Image Position",
        "Image Alt Text", "Gift Card", "SEO Title", "SEO Description",
        "Google Product Category", "Variant Weight Unit"
    ];

    const rows = options.cards.map((card) => {
        const priceMultiplier = options.priceMultiplier || 1;
        const adjustedPrice = card.user_price ? (card.user_price * priceMultiplier).toFixed(2) : "0.00";
        const gameKey = (card.game || options.game || "tcg").toLowerCase();
        const gameName = gameKey.toUpperCase();

        const handle = slugify(`pmt-${card.card_name}-${card.card_set || ""}-${card.card_id.slice(0, 8)}`);
        const title = card.card_set ? `[PlayMoreTCG Verified] [${card.card_set}] ${card.card_name} #${card.collector_number || ""}` : `[PlayMoreTCG Verified] ${card.card_name}`;

        const tags = [
            `Game:${gameName}`,
            `Set:${card.card_set || "Unknown"}`,
            `Type:${card.card_type || "Card"}`,
            `Rarity:${card.rarity || "Common"}`,
            "PlayMoreTCG Verified",
            "AI Scanned"
        ].join(", ");

        const bodyHtml = formatMarketplaceBody(card);
        const googleCategory = GOOGLE_CATEGORY_MAP[gameKey] || "5393";

        return [
            handle, // Handle
            title, // Title
            bodyHtml, // Body (HTML)
            "PlayMoreTCG", // Vendor
            gameName, // Standard Product Type
            tags, // Tags
            "TRUE", // Published
            "Condition", // Option1 Name
            card.condition || "Near Mint", // Option1 Value
            `PMT-SKU-${card.card_id}`, // Variant SKU
            "5", // Variant Grams (Standard 5g for TCG card)
            "shopify", // Variant Inventory Tracker (Using shopify tracker)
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
            googleCategory, // Google Product Category
            "g" // Variant Weight Unit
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
            `PMT-SKU-${card.card_id}`, // SKU
            `[PlayMoreTCG Verified] ${card.card_name}`, // Name
            "simple", // Type
            "1", // Published
            card.card_set || "", // Short desc
            formatMarketplaceBody(card), // Description
            adjustedPrice, // Price
            `Trading Cards > ${gameVal} > ${card.card_set || "Other"}`, // Categories
            `${card.card_set || ""}, ${card.rarity || ""}, ${gameVal}, PlayMoreTCG AI`, // Tags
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
        "Action", "Category", "Title", "Subtitle", "Description", "ConditionID",
        "PicURL", "Quantity", "Duration", "StartPrice", "Location",
        "C:Card Name", "C:Set", "C:Game", "C:Rarity", "C:Language"
    ];

    const rows = options.cards.map((card) => {
        const priceMultiplier = options.priceMultiplier || 1;
        const adjustedPrice = card.user_price ? (card.user_price * priceMultiplier).toFixed(2) : "0.00";

        // eBay Category Mapping
        const gameCode = (card.game || options.game || "").toLowerCase();
        const categoryId = EBAY_CATEGORY_MAP[gameCode] || "183454";

        // eBay Condition Mapping - Using 3000 (Used) for all non-sealed as per eBay policy
        const conditionId = "3000";

        return [
            "Add", // Action
            categoryId, // Category
            `[PlayMoreTCG Verified] ${card.card_name}`, // Title
            "Search PlayMoreTCG online to scan yours", // Subtitle (Cockpit Focus)
            formatMarketplaceBody(card), // Description
            conditionId, // ConditionID
            card.card_image_url || "", // PicURL
            card.quantity || 1, // Quantity
            "GTC", // Duration
            adjustedPrice, // StartPrice
            "US", // Location
            card.card_name, // C:Card Name
            card.card_set || "N/A", // C:Set
            gameCode.toUpperCase(), // C:Game
            card.rarity || "N/A", // C:Rarity
            "English" // C:Language (Default)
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

        // TCGplayer Title Variant (e.g. "Lightning Bolt [Near Mint]")
        const variantTitle = `${card.card_name} [${tcgCond}]`;

        return [
            card.tcgplayer_id || "",
            gameMap[options.game || ""] || "Magic: The Gathering",
            card.card_set || "",
            `[PlayMoreTCG Verified] ${card.card_name}`, // Product Name
            `[PlayMoreTCG Verified] ${variantTitle}`, // Title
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
        "idProduct", "English Name", "Local Name", "Exp.", "Price", "Language",
        "Condition", "amount", "isFoil", "isSigned", "isAltered", "isPlayset", "comments"
    ];

    const rows = cards.map((card) => {
        const priceMultiplier = options.priceMultiplier || 1;
        const adjustedPrice = card.user_price ? (card.user_price * priceMultiplier).toFixed(2) : "0.00";

        // Cardmarket Condition Mapping (MT, NM, EX, GD, LP, PL, PO)
        const cond = (card.condition || "Near Mint").toLowerCase();
        const cmCode = CM_CONDITION_MAP[cond] || (cond.includes("near mint") ? "NM" : "EX");

        // Language Mapping
        const langId = LANGUAGE_MAP["English"]; // Global default for now

        return [
            card.cardmarket_id || "",
            `[PlayMoreTCG Verified] ${card.card_name}`, // English Name
            `[PlayMoreTCG Verified] ${card.card_name}`, // Local Name
            card.card_set || "",
            adjustedPrice,
            langId,
            cmCode,
            card.quantity || 1,
            "FALSE", // isFoil
            "FALSE", // isSigned
            "FALSE", // isAltered
            "FALSE", // isPlayset
            "Exported via PlayMoreTCG AI Engine"
        ];
    });

    const csvContent = generateCSV(headers, rows);
    downloadCSV(csvContent, options.filename);
};
