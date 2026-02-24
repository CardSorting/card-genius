export interface Card {
    card_id: string;
    card_name: string;
    card_image_url?: string;
    card_type: string;
    quantity: number;
    [key: string]: unknown;
}

export type Collection = Card[];

export interface Deck {
    name: string;
    archetype: string;
    strategy_notes: string;
    signature_play: {
        title: string;
        description: string;
        sequence: string[];
    };
    hidden_gem: {
        card_name: string;
        reason: string;
    };
    cards: Card[];
    total_cards: number;
    complexity_rating?: number;
    winnability_rating?: number;
    momentum_score?: number;
}

export interface BuildRequest {
    archetype?: string;
    collection: Card[];
    game?: "yugioh" | "mtg" | "pokemon" | "onepiece";
    format?: string;
    mode?: "build" | "analyze" | "refine";
    customPrompt?: string;
    competitiveMode?: "creative" | "max";
    isBeginner?: boolean;
    userFeedback?: string;
    currentDeck?: Deck;
}
