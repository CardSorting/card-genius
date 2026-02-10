
-- Add game column to collections
ALTER TABLE public.collections ADD COLUMN game TEXT NOT NULL DEFAULT 'pokemon';

-- Add MTG-specific columns to collections
ALTER TABLE public.collections ADD COLUMN mana_cost TEXT;
ALTER TABLE public.collections ADD COLUMN color_identity TEXT[];
ALTER TABLE public.collections ADD COLUMN cmc NUMERIC;
ALTER TABLE public.collections ADD COLUMN rarity TEXT;
ALTER TABLE public.collections ADD COLUMN oracle_text TEXT;

-- Add game column to decks
ALTER TABLE public.decks ADD COLUMN game TEXT NOT NULL DEFAULT 'pokemon';

-- Add format column to decks (for MTG: standard, modern, commander)
ALTER TABLE public.decks ADD COLUMN format TEXT;

-- Add game column to deck_cards
ALTER TABLE public.deck_cards ADD COLUMN game TEXT NOT NULL DEFAULT 'pokemon';

-- Add MTG-specific columns to deck_cards
ALTER TABLE public.deck_cards ADD COLUMN mana_cost TEXT;
ALTER TABLE public.deck_cards ADD COLUMN color_identity TEXT[];

-- Index for fast game-scoped queries
CREATE INDEX idx_collections_game ON public.collections(user_id, game);
CREATE INDEX idx_decks_game ON public.decks(user_id, game);
