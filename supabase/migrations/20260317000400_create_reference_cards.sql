
-- Migration: Create Reference Cards Catalog
-- Goal: Store a unified, searchable catalog of all supported game cards

CREATE TABLE IF NOT EXISTS public.reference_cards (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    game public.game_type NOT NULL,
    external_id text NOT NULL, -- ID from Scryfall, YGOPRODeck, etc.
    name text NOT NULL,
    image_url text,
    set_name text,
    set_code text,
    collector_number text,
    rarity text,
    type_line text,
    oracle_text text,
    mana_cost text,
    cmc numeric,
    colors text[],
    color_identity text[],
    atk integer,
    def integer,
    level integer,
    attribute text,
    race text,
    market_price numeric,
    price_updated_at timestamptz,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(game, external_id)
);

-- Indexing for name search (GIN for trigram fuzzy search)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_reference_cards_name_trgm ON public.reference_cards USING gin (name gin_trgm_ops);
CREATE INDEX idx_reference_cards_game ON public.reference_cards(game);
CREATE INDEX idx_reference_cards_set ON public.reference_cards(set_name);

-- RLS
ALTER TABLE public.reference_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read reference cards"
    ON public.reference_cards FOR SELECT
    TO public
    USING (true);

-- Search RPC
CREATE OR REPLACE FUNCTION public.search_reference_cards(
    search_query text,
    game_filter public.game_type DEFAULT NULL,
    limit_count integer DEFAULT 20
)
RETURNS SETOF public.reference_cards
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT *
    FROM public.reference_cards
    WHERE 
        (game_filter IS NULL OR game = game_filter)
        AND (
            name % search_query 
            OR name ILIKE '%' || search_query || '%'
        )
    ORDER BY 
        similarity(name, search_query) DESC,
        name ASC
    LIMIT limit_count;
END;
$$;

-- Grant execution to all
GRANT EXECUTE ON FUNCTION public.search_reference_cards(text, public.game_type, integer) TO anon, authenticated, service_role;
