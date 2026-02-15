export function validateDeck(deckResult: any, collection: any[], copyLimit: number) {
    const ownedMap = new Map(collection.map((c: any) => [c.card_id, c.quantity]));
    const imageMap = new Map(collection.map((c: any) => [c.card_id, c.card_image_url]));

    if (!deckResult.cards || !Array.isArray(deckResult.cards)) {
        throw new Error("Invalid deck format: missing cards array");
    }

    for (const card of deckResult.cards) {
        const owned = ownedMap.get(card.card_id) || 0;
        // Enforce owned quantity and copy limit
        card.quantity = Math.min(card.quantity || 0, owned as number, copyLimit);
        // Fill image if missing
        if (!card.card_image_url) {
            card.card_image_url = imageMap.get(card.card_id) || "";
        }
    }

    // Filter out any 0-quantity cards and recalculate total
    deckResult.cards = deckResult.cards.filter((c: any) => (c.quantity || 0) > 0);
    deckResult.total_cards = deckResult.cards.reduce((sum: number, c: any) => sum + (c.quantity || 0), 0);

    return deckResult;
}
