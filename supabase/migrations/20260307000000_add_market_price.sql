
-- Add market_price and price_source columns to collections
ALTER TABLE public.collections ADD COLUMN IF NOT EXISTS market_price numeric DEFAULT NULL;
ALTER TABLE public.collections ADD COLUMN IF NOT EXISTS price_source TEXT DEFAULT NULL;
ALTER TABLE public.collections ADD COLUMN IF NOT EXISTS price_updated_at TIMESTAMP WITH TIME ZONE DEFAULT now();

-- Add indices for performance
CREATE INDEX IF NOT EXISTS idx_collections_market_price ON public.collections (market_price) WHERE market_price IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_collections_price_source ON public.collections (price_source);
