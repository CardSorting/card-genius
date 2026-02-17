import { CollectionCard } from "@/hooks/useCollection";

interface ExportCard extends Partial<CollectionCard> {
    card_id: string;
    card_name: string;
    quantity: number;
}

interface ExportData {
    cards: ExportCard[];
    filename: string;
    game?: string;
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
 * Generates a CSV string from headers and data rows.
 */
const generateCSV = (headers: string[], rows: unknown[][]) => {
    const headerRow = headers.join(",");
    const dataRows = rows.map((row) => row.map(escapeCSV).join(",")).join("\n");
    return `${headerRow}\n${dataRows}`;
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
export const exportToShopify = ({ cards, filename, game }: ExportData) => {
    const headers = [
        "Handle", "Title", "Body (HTML)", "Vendor", "Standard Product Type", "Tags", "Published",
        "Option1 Name", "Option1 Value", "Variant SKU", "Variant Grams", "Variant Inventory Tracker",
        "Variant Inventory Qty", "Variant Inventory Policy", "Variant Fulfillment Service",
        "Variant Price", "Variant Requires Shipping", "Variant Taxable", "Image Src"
    ];

    const rows = cards.map((card) => [
        card.card_id, // Handle
        card.card_name, // Title
        card.oracle_text || card.description || "", // Body
        (card.game || game || "").toUpperCase(), // Vendor
        card.card_type || "Trading Card", // Type
        `${card.game || game || ""}, ${card.card_set || ""}, ${card.rarity || ""}`, // Tags
        "TRUE", // Published
        "Title", // Option1 Name
        "Default Title", // Option1 Value
        card.card_id, // SKU
        "0", // Grams
        "shopify", // Inventory Tracker
        card.quantity.toString(), // Qty
        "deny", // Policy
        "manual", // Fulfillment
        (card.user_price || 0).toFixed(2), // Price
        "TRUE", // Shipping
        "TRUE", // Taxable
        card.card_image_url || "" // Image
    ]);

    const csv = generateCSV(headers, rows);
    downloadCSV(csv, filename);
};

/**
 * Formats collection data for WooCommerce import.
 */
export const exportToWooCommerce = ({ cards, filename, game }: ExportData) => {
    const headers = [
        "SKU", "Name", "Type", "Published", "Short description", "Description",
        "Regular price", "Categories", "Tags", "Stock", "Images"
    ];

    const rows = cards.map((card) => [
        card.card_id, // SKU
        card.card_name, // Name
        "simple", // Type
        "1", // Published
        card.card_set || "", // Short desc
        card.oracle_text || card.description || "", // Description
        (card.user_price || 0).toFixed(2), // Price
        (card.game || game || "").toUpperCase(), // Categories
        `${card.card_set || ""}, ${card.rarity || ""}`, // Tags
        card.quantity.toString(), // Stock
        card.card_image_url || "" // Images
    ]);

    const csv = generateCSV(headers, rows);
    downloadCSV(csv, filename);
};

/**
 * Formats collection data for eBay import (Simplified File Exchange format).
 */
export const exportToEbay = ({ cards, filename, game }: ExportData) => {
    const headers = [
        "Action", "Category", "Title", "Description", "ConditionID", "PicURL",
        "Quantity", "Format", "StartPrice", "Duration", "Location"
    ];

    const rows = cards.map((card) => [
        "VerifyAdd", // Action
        "183454", // Category (Trading Card Games -> Individual Cards - placeholder)
        card.card_name, // Title
        card.oracle_text || card.description || "", // Description
        "1000", // ConditionID (New)
        card.card_image_url || "", // PicURL
        card.quantity.toString(), // Quantity
        "FixedPrice", // Format
        (card.user_price || 0).toFixed(2), // Price
        "GTC", // Duration
        "Your Location" // Location
    ]);

    const csv = generateCSV(headers, rows);
    downloadCSV(csv, filename);
};
