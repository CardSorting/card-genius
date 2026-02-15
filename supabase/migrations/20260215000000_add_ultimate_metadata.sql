-- Add "Ultimate" Tier 3 metadata columns to collections and deck_cards

-- 1. Global / Common
ALTER TABLE public.collections ADD COLUMN legalities JSONB;
ALTER TABLE public.deck_cards ADD COLUMN legalities JSONB;

-- 2. Pokemon Specific
ALTER TABLE public.collections ADD COLUMN evolves_from TEXT;
ALTER TABLE public.collections ADD COLUMN subtypes TEXT[];
ALTER TABLE public.collections ADD COLUMN resistances JSONB;

ALTER TABLE public.deck_cards ADD COLUMN evolves_from TEXT;
ALTER TABLE public.deck_cards ADD COLUMN subtypes TEXT[];
ALTER TABLE public.deck_cards ADD COLUMN resistances JSONB;

-- 3. MTG Specific
ALTER TABLE public.collections ADD COLUMN produced_mana TEXT[];
ALTER TABLE public.collections ADD COLUMN full_type_line TEXT;

ALTER TABLE public.deck_cards ADD COLUMN produced_mana TEXT[];
ALTER TABLE public.deck_cards ADD COLUMN full_type_line TEXT;

-- 4. Yu-Gi-Oh Specific
ALTER TABLE public.collections ADD COLUMN pendulum_scale INTEGER;
ALTER TABLE public.collections ADD COLUMN pendulum_text TEXT;
ALTER TABLE public.collections ADD COLUMN link_value INTEGER;
ALTER TABLE public.collections ADD COLUMN link_markers TEXT[];

ALTER TABLE public.deck_cards ADD COLUMN pendulum_scale INTEGER;
ALTER TABLE public.deck_cards ADD COLUMN pendulum_text TEXT;
ALTER TABLE public.deck_cards ADD COLUMN link_value INTEGER;
ALTER TABLE public.deck_cards ADD COLUMN link_markers TEXT[];

-- Add comments for Tier 3 columns
COMMENT ON COLUMN public.collections.legalities IS 'Format legalities map (Standard, Modern, Commander, etc.)';
COMMENT ON COLUMN public.collections.evolves_from IS 'Name of the Pokémon this card evolves from';
COMMENT ON COLUMN public.collections.produced_mana IS 'Colors of mana this card can produce (MTG)';
COMMENT ON COLUMN public.collections.pendulum_scale IS 'Pendulum scale value (YGO)';
COMMENT ON COLUMN public.collections.link_markers IS 'Arrow positions for Link monsters (YGO)';
