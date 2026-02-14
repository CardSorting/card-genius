-- Add enriched metadata columns to collections and deck_cards

-- 1. Collections enrichment
ALTER TABLE public.collections ADD COLUMN hp TEXT;
ALTER TABLE public.collections ADD COLUMN abilities JSONB;
ALTER TABLE public.collections ADD COLUMN attacks JSONB;
ALTER TABLE public.collections ADD COLUMN weaknesses JSONB;
ALTER TABLE public.collections ADD COLUMN retreat_cost INTEGER;
ALTER TABLE public.collections ADD COLUMN power TEXT;
ALTER TABLE public.collections ADD COLUMN toughness TEXT;
ALTER TABLE public.collections ADD COLUMN flavor_text TEXT;
ALTER TABLE public.collections ADD COLUMN keywords TEXT[];
ALTER TABLE public.collections ADD COLUMN archetype TEXT;
ALTER TABLE public.collections ADD COLUMN description TEXT;

-- 2. Deck cards enrichment (for consistency)
ALTER TABLE public.deck_cards ADD COLUMN hp TEXT;
ALTER TABLE public.deck_cards ADD COLUMN abilities JSONB;
ALTER TABLE public.deck_cards ADD COLUMN attacks JSONB;
ALTER TABLE public.deck_cards ADD COLUMN weaknesses JSONB;
ALTER TABLE public.deck_cards ADD COLUMN retreat_cost INTEGER;
ALTER TABLE public.deck_cards ADD COLUMN power TEXT;
ALTER TABLE public.deck_cards ADD COLUMN toughness TEXT;
ALTER TABLE public.deck_cards ADD COLUMN flavor_text TEXT;
ALTER TABLE public.deck_cards ADD COLUMN keywords TEXT[];
ALTER TABLE public.deck_cards ADD COLUMN archetype TEXT;
ALTER TABLE public.deck_cards ADD COLUMN description TEXT;

-- Update CMC to handle numeric correctly if not already (it's NUMERIC in previous migration)
-- Adding some helpful comments to the columns for future reference
COMMENT ON COLUMN public.collections.hp IS 'Hit points for Pokemon cards';
COMMENT ON COLUMN public.collections.abilities IS 'Array of abilities for Pokemon cards';
COMMENT ON COLUMN public.collections.attacks IS 'Array of attacks for Pokemon cards';
COMMENT ON COLUMN public.collections.power IS 'Creature power for MTG cards';
COMMENT ON COLUMN public.collections.toughness IS 'Creature toughness for MTG cards';
COMMENT ON COLUMN public.collections.archetype IS 'Thematic archetype for YGO cards';
