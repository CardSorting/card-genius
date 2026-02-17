-- Add user_price column for manual card pricing
ALTER TABLE public.collections ADD COLUMN user_price numeric DEFAULT NULL;

-- Add an index for price-based queries
CREATE INDEX idx_collections_user_price ON public.collections (user_price) WHERE user_price IS NOT NULL;