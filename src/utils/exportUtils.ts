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
    deck_zone?: 'main' | 'side' | 'extra'; // For YGO deck zones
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
 * Auto-discovers form field names and maps them intelligently.
 */
export const exportToKDEPDF = async (options: { cards: ExportCard[], name: string, playerName?: string, playerId?: string, eventName?: string }) => {
    const { cards, name, playerName, playerId, eventName } = options;

    try {
        // 1. Fetch the template from public folder
        const response = await fetch('/KDE_DeckList.pdf');
        if (!response.ok) throw new Error('Failed to load PDF template');
        const pdfBytes = await response.arrayBuffer();

        // 2. Load the PDF and get the form
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const form = pdfDoc.getForm();

        // 3. Discover all fields for debugging & smart mapping
        const allFields = form.getFields();
        const fieldNames = allFields.map(f => f.getName());
        console.log('[KDE PDF] Discovered form fields:', fieldNames);

        // Helper to find a field by partial match (case-insensitive)
        const findField = (patterns: string[]): string | null => {
            for (const pattern of patterns) {
                const lower = pattern.toLowerCase();
                const match = fieldNames.find(f => f.toLowerCase().includes(lower));
                if (match) return match;
            }
            return null;
        };

        // Helper to safely set a text field
        const setField = (patterns: string[], value: string) => {
            const fieldName = findField(patterns);
            if (fieldName) {
                try { form.getTextField(fieldName).setText(value); } catch (e) {
                    console.warn(`[KDE PDF] Could not set field "${fieldName}":`, e);
                }
            }
        };

        // 4. Categorize cards into YGO sections using deck_zone when available
        const mainCards = cards.filter(c => c.deck_zone !== 'side' && c.deck_zone !== 'extra');
        const monsters = mainCards.filter(c => {
            const group = getTypeGroup(c.card_type || "", "yugioh");
            return group === "Monsters";
        }).sort((a, b) => a.card_name.localeCompare(b.card_name));
        
        const spells = mainCards.filter(c => getTypeGroup(c.card_type || "", "yugioh") === "Spells")
            .sort((a, b) => a.card_name.localeCompare(b.card_name));
        
        const traps = mainCards.filter(c => getTypeGroup(c.card_type || "", "yugioh") === "Traps")
            .sort((a, b) => a.card_name.localeCompare(b.card_name));
        
        // Extra deck: explicitly tagged or auto-detected
        const extra = cards.filter(c => {
            if (c.deck_zone === 'extra') return true;
            if (c.deck_zone === 'side') return false;
            return getTypeGroup(c.card_type || "", "yugioh") === "Extra Deck";
        }).sort((a, b) => a.card_name.localeCompare(b.card_name));

        // Side deck: explicitly tagged
        const side = cards.filter(c => c.deck_zone === 'side')
            .sort((a, b) => a.card_name.localeCompare(b.card_name));

        // 5. Fill metadata
        const now = new Date();
        if (playerName) {
            const parts = playerName.trim().split(/\s+/);
            const firstName = parts.slice(0, -1).join(' ') || parts[0] || '';
            const lastName = parts.length > 1 ? parts[parts.length - 1] : '';
            setField(['first', 'first name', 'first & middle'], firstName);
            setField(['last name', 'last initial'], lastName);
        }
        if (playerId) setField(['card game id', 'konami', 'player id'], playerId);
        if (eventName) setField(['event name', 'event'], eventName);

        // Date fields: try combined or separate M/D/Y
        setField(['month', 'mm', 'date_month'], (now.getMonth() + 1).toString().padStart(2, '0'));
        setField(['day', 'dd', 'date_day'], now.getDate().toString().padStart(2, '0'));
        setField(['year', 'yyyy', 'date_year'], now.getFullYear().toString());

        // 6. Fill card sections using numbered field discovery
        // Find all monster/spell/trap/extra/side fields by looking for numbered patterns
        const fillCardSection = (
            sectionCards: ExportCard[],
            namePatterns: string[][],
            countPatterns: string[][],
            maxLines: number
        ) => {
            sectionCards.slice(0, maxLines).forEach((c, i) => {
                const idx = i + 1;
                // Try each name pattern with the index
                const nameVariants = namePatterns.map(p => p.map(v => v.replace('{n}', idx.toString()))).flat();
                const countVariants = countPatterns.map(p => p.map(v => v.replace('{n}', idx.toString()))).flat();
                setField(nameVariants, c.card_name);
                setField(countVariants, c.quantity.toString());
            });
        };

        // Monster Cards (up to 18 lines)
        fillCardSection(monsters, [
            ['Monster {n}', 'Monster Card {n}', 'monster_{n}', 'MonsterCard{n}'],
        ], [
            ['Monster Card {n} Count', 'Monster {n} Count', 'monster_{n}_count', 'MonsterQty{n}', 'Monster{n}Qty'],
        ], 18);

        // Spell Cards (up to 18 lines)
        fillCardSection(spells, [
            ['Spell {n}', 'Spell Card {n}', 'spell_{n}', 'SpellCard{n}'],
        ], [
            ['Spell Card {n} Count', 'Spell {n} Count', 'spell_{n}_count', 'SpellQty{n}', 'Spell{n}Qty'],
        ], 18);

        // Trap Cards (up to 18 lines)
        fillCardSection(traps, [
            ['Trap {n}', 'Trap Card {n}', 'trap_{n}', 'TrapCard{n}'],
        ], [
            ['Trap Card {n} Count', 'Trap {n} Count', 'trap_{n}_count', 'TrapQty{n}', 'Trap{n}Qty'],
        ], 18);

        // Extra Deck (up to 15 lines)
        fillCardSection(extra, [
            ['Extra Deck {n}', 'Extra {n}', 'extra_{n}', 'ExtraDeck{n}'],
        ], [
            ['Extra Deck {n} Count', 'Extra {n} Count', 'extra_{n}_count', 'ExtraQty{n}'],
        ], 15);

        // Side Deck (up to 15 lines)
        fillCardSection(side, [
            ['Side Deck {n}', 'Side {n}', 'side_{n}', 'SideDeck{n}'],
        ], [
            ['Side Deck {n} Count', 'Side {n} Count', 'side_{n}_count', 'SideQty{n}'],
        ], 15);

        // 7. Fill totals
        const totalMonsters = monsters.reduce((s, c) => s + c.quantity, 0);
        const totalSpells = spells.reduce((s, c) => s + c.quantity, 0);
        const totalTraps = traps.reduce((s, c) => s + c.quantity, 0);
        const totalExtra = extra.reduce((s, c) => s + c.quantity, 0);
        const totalSide = side.reduce((s, c) => s + c.quantity, 0);
        const mainTotal = totalMonsters + totalSpells + totalTraps;

        setField(['total monster', 'monster cards total'], totalMonsters.toString());
        setField(['total spell', 'spell cards total'], totalSpells.toString());
        setField(['total trap', 'trap cards total'], totalTraps.toString());
        setField(['main deck total', 'deck total'], mainTotal.toString());
        setField(['total extra deck', 'extra deck total'], totalExtra.toString());
        setField(['total side deck', 'side deck total'], totalSide.toString());

        // Finalize and download
        const pdfBytesSaved = await pdfDoc.save();
        const blob = new Blob([pdfBytesSaved as any], { type: 'application/pdf' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${name.replace(/\s+/g, '_')}_KDE_Decklist.pdf`;
        link.click();

        console.log(`[KDE PDF] Export complete: ${mainTotal} main, ${totalExtra} extra, ${totalSide} side`);
    } catch (err) {
        console.error('KDE PDF Export Error:', err);
        throw err;
    }
};
