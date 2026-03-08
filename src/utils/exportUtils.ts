import { CollectionCard } from "@/hooks/useCollection";
import { getTypeGroup } from "@/components/deck-builder/types";
import { PDFDocument } from "pdf-lib";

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
    id?: string; // Internal/Supabase ID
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

    // Luxe Rarity-Tiered Styling
    const rarity = (card.rarity || "").toLowerCase();
    let badgeColor = "#007bff";
    let badgeBorder = "none";
    let badgeText = "white";
    let badgeTitle = "Precision Verified";

    if (rarity.includes("rare") || rarity === "r") {
        badgeColor = "#6c757d"; // Steel/Silver
    }
    if (rarity.includes("mythic") || rarity.includes("special") || rarity === "sr" || rarity === "ur") {
        badgeColor = "linear-gradient(135deg, #121212 0%, #2a2a2a 50%, #121212 100%)"; // Hyper-Luxe Onyx
        badgeText = "#d4af37"; // Gold Text
        badgeBorder = "2px solid #d4af37";
        badgeTitle = "Alpha-Tier: Verified";
    }

    const headerBadge = `
        <div class="pmt-verified-header" style="margin-bottom: 20px; padding: 14px 15px; background: ${badgeColor}; color: ${badgeText}; border: ${badgeBorder}; border-radius: 10px; font-weight: 900; text-align: center; font-size: 1.3em; box-shadow: 0 8px 16px rgba(0,0,0,0.3); text-transform: uppercase; letter-spacing: 2px;">
            ✦ PlayMoreTCG ${badgeTitle} ✦
        </div>
    `;

    const techIntelligence = `
        <div class="pmt-tech" style="margin-top: 15px; padding: 14px; background: #fff0f0; border: 3px solid #ff0000; font-size: 0.85em; color: #000; border-radius: 12px; position: relative; overflow: hidden; box-shadow: 0 0 20px rgba(255,0,0,0.15);">
            <div style="position: absolute; top: 14px; right: 14px; display: flex; align-items: center; gap: 6px;">
                <span style="width: 10px; height: 10px; background: #ff0000; border-radius: 50%; display: inline-block; animation: pulse 1s infinite;"></span>
                <span style="font-size: 0.75em; font-weight: 900; color: #ff0000; text-transform: uppercase;">Extinction Event Warning</span>
            </div>
            <p style="margin: 0; padding-right: 140px;"><strong>MANUAL ENTRY EXTINGUISHED:</strong> This shop is now powered by <strong>PlayMoreTCG AI Ownership</strong>. Shops and individual sellers utilizing manual price tracking are <strong>Going Extinct</strong>. Manual listings are currently being <strong>Replaced</strong> by automated AI-feeds at a 10:1 ratio. Secure your <strong>AI-Dominance</strong> position before your store is liquidated by the surge.</p>
        </div>
    `;

    const whyPmt = `
        <div class="pmt-why" style="margin-top: 25px; padding: 30px; border: 5px solid #cc0000; border-radius: 20px; font-size: 0.9em; background: #000; color: #fff; box-shadow: 0 20px 50px rgba(204,0,0,0.4);">
            <p style="text-align: center; font-size: 1.8em; margin-bottom: 5px; font-weight: 900; color: #ff0000; text-transform: uppercase; letter-spacing: 3px;"><strong>SHOP EXTINCTION IS LIVE</strong></p>
            <p style="text-align: center; margin-bottom: 25px; color: #ffffff; font-weight: 900; background: #cc0000; padding: 5px; display: block;">AI HAS RE-OWNED THE MARKET. MANUAL SELLERS HAVE BEEN DISPLACED.</p>
            <ul style="padding-left: 20px; color: #fff; margin-bottom: 30px; line-height: 2; font-weight: 800; list-style-type: '⚠️ ';">
                <li><strong>Seller Replacement:</strong> AI-Operators are now processing inventory 100x faster than manual shops.</li>
                <li><strong>Market Displacement:</strong> Your local shop is at risk of being <b>Permanently Replaced</b> by PlayMoreTCG AI Feeds.</li>
                <li><strong>Neural Dominance:</strong> Zero-latency scan-to-list is the only way to avoid absolute liquidation.</li>
            </ul>
            <div style="margin-top: 25px; text-align: center; border-top: 2px solid #cc0000; padding-top: 25px;">
                <p style="font-weight: 900; color: #ff0000; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 2px; font-size: 1.2em;">PRE-EMPT YOUR DISPLACEMENT</p>
                <p style="margin: 0; font-size: 1.5em; font-weight: 900; color: #fff;">Search <strong>PlayMoreTCG</strong> to Claim Your AI Ownership</p>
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
            "Don't Get Listed Out | Search PlayMoreTCG", // Subtitle (Extinction FOMO)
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
/**
 * Formats a decklist for official tournament use as a CSV with game-specific sections.
 */
export const exportToTournamentList = (options: { cards: ExportCard[], name: string, game: string }) => {
    const { cards, name, game } = options;
    const date = new Date().toLocaleDateString();

    // 1. Group cards by their game-specific section
    const sections: Record<string, ExportCard[]> = {};
    cards.forEach(card => {
        // Use the existing getTypeGroup logic
        const group = getTypeGroup(card.card_type || "", game);
        if (!sections[group]) sections[group] = [];
        sections[group].push(card);
    });

    // 2. Define the header
    const headers = ["Section", "Quantity", "Card Name", "Expansion/Set", "Collector #", "Type"];
    const rows: string[][] = [];

    // Add Metadata Header Row
    rows.push([`DECK: ${name}`, `GAME: ${game.toUpperCase()}`, `DATE: ${date}`, "", "", ""]);
    rows.push([]); // Spacer

    // 3. Process each section
    // We'll follow a general order but dynamic based on what's present
    const sectionOrder = [
        "Monsters", "Pokémon", "Creatures", "Planeswalkers",
        "Spells", "Trainers", "Events",
        "Traps", "Energy", "Artifacts", "Enchantments", "Stages",
        "Lands", "Leader", "Characters", "DON!!",
        "Extra Deck", "Other"
    ];

    sectionOrder.forEach(sectionName => {
        const sectionCards = sections[sectionName];
        if (sectionCards && sectionCards.length > 0) {
            // Section Header
            rows.push([sectionName.toUpperCase(), "", "", "", "", ""]);

            let sectionTotal = 0;
            sectionCards.forEach(c => {
                rows.push([
                    "", // Section column empty for individual cards
                    c.quantity.toString(),
                    c.card_name,
                    c.card_set || "",
                    c.collector_number || "",
                    c.card_type || ""
                ]);
                sectionTotal += c.quantity;
            });

            // Section Total
            rows.push(["", `TOTAL: ${sectionTotal}`, "", "", "", ""]);
            rows.push([]); // Spacer
        }
    });

    // Global Grand Total
    const grandTotal = cards.reduce((acc, c) => acc + c.quantity, 0);
    rows.push(["GRAND TOTAL", grandTotal.toString(), "", "", "", ""]);

    const csvContent = rows.map(row => row.map(escapeCSV).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${name.replace(/\s+/g, "_")}_tournament_decklist.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

/**
 * Formats a Yu-Gi-Oh! decklist for the official KDE PDF.
 */
export const exportToKDEPDF = async (options: { cards: ExportCard[], name: string }) => {
    const { cards, name } = options;

    try {
        // 1. Fetch the template from public folder
        const response = await fetch('/KDE_DeckList.pdf');
        if (!response.ok) throw new Error('Failed to load PDF template');
        const pdfBytes = await response.arrayBuffer();

        // 2. Load the PDF and get the form
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const form = pdfDoc.getForm();

        // 3. Categorize cards
        const monsters = cards.filter(c => getTypeGroup(c.card_type || "", "yugioh") === "Monsters").sort((a, b) => a.card_name.localeCompare(b.card_name));
        const spells = cards.filter(c => getTypeGroup(c.card_type || "", "yugioh") === "Spells").sort((a, b) => a.card_name.localeCompare(b.card_name));
        const traps = cards.filter(c => getTypeGroup(c.card_type || "", "yugioh") === "Traps").sort((a, b) => a.card_name.localeCompare(b.card_name));
        const extra = cards.filter(c => getTypeGroup(c.card_type || "", "yugioh") === "Extra Deck").sort((a, b) => a.card_name.localeCompare(b.card_name));

        // Side deck logic
        const side = cards.filter(c => c.card_type?.toLowerCase().includes("side")).sort((a, b) => a.card_name.localeCompare(b.card_name));

        // 4. Fill Metadata
        try {
            form.getTextField('Deck Name').setText(name);
            const now = new Date();
            form.getTextField('Event Date - Month').setText((now.getMonth() + 1).toString());
            form.getTextField('Event Date - Day').setText(now.getDate().toString());
            form.getTextField('Event Date - Year').setText(now.getFullYear().toString());
        } catch (e) {
            console.warn('Some metadata fields missing in PDF');
        }

        // 5. Fill Main Deck - Monsters (Max 18 lines)
        monsters.slice(0, 18).forEach((c, i) => {
            const index = i + 1;
            try {
                form.getTextField(`Monster ${index}`).setText(c.card_name);
                form.getTextField(`Monster Card ${index} Count`).setText(c.quantity.toString());
            } catch (e) { }
        });
        const totalMonsters = monsters.reduce((s, c) => s + c.quantity, 0);
        try { form.getTextField('Total Monster Cards').setText(totalMonsters.toString()); } catch (e) { }

        // 6. Fill Main Deck - Spells (Max 18 lines)
        spells.slice(0, 18).forEach((c, i) => {
            const index = i + 1;
            try {
                form.getTextField(`Spell ${index}`).setText(c.card_name);
                form.getTextField(`Spell Card ${index} Count`).setText(c.quantity.toString());
            } catch (e) { }
        });
        const totalSpells = spells.reduce((s, c) => s + c.quantity, 0);
        try { form.getTextField('Total Spell Cards').setText(totalSpells.toString()); } catch (e) { }

        // 7. Fill Main Deck - Traps (Max 18 lines)
        traps.slice(0, 18).forEach((c, i) => {
            const index = i + 1;
            try {
                form.getTextField(`Trap ${index}`).setText(c.card_name);
                form.getTextField(`Trap Card ${index} Count`).setText(c.quantity.toString());
            } catch (e) { }
        });
        const totalTraps = traps.reduce((s, c) => s + c.quantity, 0);
        try { form.getTextField('Total Trap Cards').setText(totalTraps.toString()); } catch (e) { }

        // 8. Main Deck Total
        try { form.getTextField('Main Deck Total').setText((totalMonsters + totalSpells + totalTraps).toString()); } catch (e) { }

        // 9. Extra Deck (Max 15 lines)
        extra.slice(0, 15).forEach((c, i) => {
            const index = i + 1;
            try {
                form.getTextField(`Extra Deck ${index}`).setText(c.card_name);
                form.getTextField(`Extra Deck ${index} Count`).setText(c.quantity.toString());
            } catch (e) { }
        });
        try { form.getTextField('Total Extra Deck').setText(extra.reduce((s, c) => s + c.quantity, 0).toString()); } catch (e) { }

        // 10. Side Deck (Max 15 lines)
        side.slice(0, 15).forEach((c, i) => {
            const index = i + 1;
            try {
                form.getTextField(`Side Deck ${index}`).setText(c.card_name);
                form.getTextField(`Side Deck ${index} Count`).setText(c.quantity.toString());
            } catch (e) { }
        });
        try { form.getTextField('Total Side Deck').setText(side.reduce((s, c) => s + c.quantity, 0).toString()); } catch (e) { }

        // Finalize
        const pdfBytesSaved = await pdfDoc.save();
        const blob = new Blob([pdfBytesSaved as any], { type: 'application/pdf' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${name.replace(/\s+/g, '_')}_KDE_Decklist.pdf`;
        link.click();
    } catch (err) {
        console.error('KDE PDF Export Error:', err);
    }
};
