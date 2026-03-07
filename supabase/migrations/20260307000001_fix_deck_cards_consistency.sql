-- Fix deck_cards table to be consistent with collections table
-- Adding missing columns that were present in collections but forgotten in deck_cards

ALTER TABLE public.deck_cards ADD COLUMN IF NOT EXISTS card_set TEXT;
ALTER TABLE public.deck_cards ADD COLUMN IF NOT EXISTS card_number TEXT;
ALTER TABLE public.deck_cards ADD COLUMN IF NOT EXISTS energy_type TEXT;
ALTER TABLE public.deck_cards ADD COLUMN IF NOT EXISTS rarity TEXT;
ALTER TABLE public.deck_cards ADD COLUMN IF NOT EXISTS cmc NUMERIC;
ALTER TABLE public.deck_cards ADD COLUMN IF NOT EXISTS oracle_text TEXT;

-- Add comments for clarity
COMMENT ON COLUMN public.deck_cards.card_set IS 'The set/expansion name of the card';
COMMENT ON COLUMN public.deck_cards.card_number IS 'The collector number within the set';
COMMENT ON COLUMN public.deck_cards.rarity IS 'The rarity of the card printing';
