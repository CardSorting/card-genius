import { Card, Deck, Collection } from "../types.ts";

export function validateDeck(deckResult: Deck, collection: Collection, copyLimit: number) {
    const ownedMap = new Map(collection.map((c: Card) => [c.card_id, c.quantity]));
    const nameMap = new Map(collection.map((c: Card) => [c.card_id, c.card_name]));
    const imageMap = new Map(collection.map((c: Card) => [c.card_id, c.card_image_url]));

    if (!deckResult.cards || !Array.isArray(deckResult.cards)) {
        throw new Error("Invalid deck format: missing cards array");
    }

    for (const card of deckResult.cards) {
        const owned = ownedMap.get(card.card_id) || 0;
        // Enforce owned quantity and copy limit
        card.quantity = Math.min(card.quantity || 0, owned as number, copyLimit);

        // Hardening: Sync name and image from authoritative collection to avoid AI hallucinations
        card.card_name = nameMap.get(card.card_id) || card.card_name;
        card.card_image_url = imageMap.get(card.card_id) || card.card_image_url;
    }

    // Filter out any 0-quantity cards and recalculate total
    deckResult.cards = deckResult.cards.filter((c: Card) => (c.quantity || 0) > 0);
    deckResult.total_cards = deckResult.cards.reduce((sum: number, c: Card) => sum + (c.quantity || 0), 0);

    return deckResult;
}
