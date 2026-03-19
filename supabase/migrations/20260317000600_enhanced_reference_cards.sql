
-- Migration: Enhanced Reference Cards for TCGPlayer-like Lookup
-- Goal: Support detailed versioning, pricing history, and complex search filters

ALTER TABLE public.reference_cards 
ADD COLUMN IF NOT EXISTS set_id text,
ADD COLUMN IF NOT EXISTS tcgplayer_id text,
ADD COLUMN IF NOT EXISTS is_foil boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS low_price numeric,
ADD COLUMN IF NOT EXISTS mid_price numeric,
ADD COLUMN IF NOT EXISTS high_price numeric,
ADD COLUMN IF NOT EXISTS direct_low_price numeric,
ADD COLUMN IF NOT EXISTS sub_type text;

-- Create a table for price history to enable charts later
CREATE TABLE IF NOT EXISTS public.reference_price_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_card_id uuid REFERENCES public.reference_cards(id) ON DELETE CASCADE,
    market_price numeric,
    low_price numeric,
    mid_price numeric,
    high_price numeric,
    recorded_at timestamptz DEFAULT now()
);

CREATE INDEX idx_price_history_card_date ON public.reference_price_history(reference_card_id, recorded_at DESC);

-- Enhanced Search RPC
CREATE OR REPLACE FUNCTION public.search_reference_cards_v2(
    search_query text,
    game_filter public.game_type DEFAULT NULL,
    set_filter text DEFAULT NULL,
    rarity_filter text DEFAULT NULL,
    sort_by text DEFAULT 'relevance',
    limit_count integer DEFAULT 40,
    offset_count integer DEFAULT 0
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
        AND (set_filter IS NULL OR set_name = set_filter OR set_code = set_filter)
        AND (rarity_filter IS NULL OR rarity = rarity_filter)
        AND (
            search_query IS NULL OR search_query = ''
            OR name % search_query 
            OR name ILIKE '%' || search_query || '%'
        )
    ORDER BY 
        CASE 
            WHEN sort_by = 'price_desc' THEN market_price 
            WHEN sort_by = 'price_asc' THEN -market_price 
            ELSE 0 
        END DESC,
        CASE 
            WHEN sort_by = 'relevance' AND search_query IS NOT NULL THEN similarity(name, search_query)
            ELSE 0 
        END DESC,
        name ASC
    LIMIT limit_count
    OFFSET offset_count;
END;
$$;

-- Grant execution to all
GRANT EXECUTE ON FUNCTION public.search_reference_cards_v2(text, public.game_type, text, text, text, integer, integer) TO anon, authenticated, service_role;
