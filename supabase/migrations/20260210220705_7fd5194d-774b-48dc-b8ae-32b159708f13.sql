
-- Add Yu-Gi-Oh specific columns to collections
ALTER TABLE public.collections ADD COLUMN atk INTEGER;
ALTER TABLE public.collections ADD COLUMN def INTEGER;
ALTER TABLE public.collections ADD COLUMN level INTEGER;
ALTER TABLE public.collections ADD COLUMN attribute TEXT;
ALTER TABLE public.collections ADD COLUMN card_race TEXT;

-- Add Yu-Gi-Oh specific columns to deck_cards
ALTER TABLE public.deck_cards ADD COLUMN atk INTEGER;
ALTER TABLE public.deck_cards ADD COLUMN def INTEGER;
ALTER TABLE public.deck_cards ADD COLUMN level INTEGER;
ALTER TABLE public.deck_cards ADD COLUMN attribute TEXT;
ALTER TABLE public.deck_cards ADD COLUMN card_race TEXT;
