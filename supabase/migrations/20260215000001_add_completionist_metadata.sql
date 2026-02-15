-- Add "Completionist" Tier 4 metadata columns to collections and deck_cards

-- 1. Universal / Global
ALTER TABLE public.collections ADD COLUMN artist TEXT;
ALTER TABLE public.deck_cards ADD COLUMN artist TEXT;

-- 2. Pokemon Specific
ALTER TABLE public.collections ADD COLUMN rules TEXT[];
ALTER TABLE public.collections ADD COLUMN regulation_mark TEXT;
ALTER TABLE public.collections ADD COLUMN ancient_trait JSONB;

ALTER TABLE public.deck_cards ADD COLUMN rules TEXT[];
ALTER TABLE public.deck_cards ADD COLUMN regulation_mark TEXT;
ALTER TABLE public.deck_cards ADD COLUMN ancient_trait JSONB;

-- 3. MTG Specific
ALTER TABLE public.collections ADD COLUMN loyalty TEXT;
ALTER TABLE public.collections ADD COLUMN defense_stats TEXT;
ALTER TABLE public.collections ADD COLUMN watermark TEXT;

ALTER TABLE public.deck_cards ADD COLUMN loyalty TEXT;
ALTER TABLE public.deck_cards ADD COLUMN defense_stats TEXT;
ALTER TABLE public.deck_cards ADD COLUMN watermark TEXT;

-- 4. Yu-Gi-Oh Specific
ALTER TABLE public.collections ADD COLUMN raw_type TEXT;
ALTER TABLE public.collections ADD COLUMN frame_type TEXT;

ALTER TABLE public.deck_cards ADD COLUMN raw_type TEXT;
ALTER TABLE public.deck_cards ADD COLUMN frame_type TEXT;

-- Add comments for Tier 4 columns
COMMENT ON COLUMN public.collections.artist IS 'Illustrator of the card';
COMMENT ON COLUMN public.collections.rules IS 'Rule box text (e.g., Prize penalties) for Pokemon';
COMMENT ON COLUMN public.collections.loyalty IS 'Starting loyalty for Planeswalkers (MTG)';
COMMENT ON COLUMN public.collections.raw_type IS 'Full un-flattened type string (e.g. "Flip/Tuner/Effect") (YGO)';
COMMENT ON COLUMN public.collections.frame_type IS 'Visual frame style (e.g. "xyz", "synchro") (YGO)';
