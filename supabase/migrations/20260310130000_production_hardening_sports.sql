
-- Production Hardening: Search Optimization and Data Consistency

-- 1. Enable pg_trgm for fuzzy search support
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 2. Add GIN index for fast search on player, brand, and set
-- This optimizes the .or(`player.ilike...`) queries in the API
CREATE INDEX IF NOT EXISTS idx_sports_search_trgm ON public.sports_card_prices 
USING gin ((player || ' ' || COALESCE(brand, '') || ' ' || COALESCE(set_name, '')) gin_trgm_ops);

-- 3. Add index on created_at for fast ordering
CREATE INDEX IF NOT EXISTS idx_sports_card_prices_created_at ON public.sports_card_prices(created_at DESC);

-- 4. Function to normalize keys (must match JS normalizeKey logic)
CREATE OR REPLACE FUNCTION public.normalize_sports_key(val text)
RETURNS text AS $$
BEGIN
  RETURN lower(regexp_replace(COALESCE(val, ''), '[^a-z0-9]', '', 'g'));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- 5. Re-normalize all existing card keys to ensure consistency with the new logic
-- This is critical for the "source flip" to work correctly after normalization changes
UPDATE public.sports_card_prices
SET card_key = 
  normalize_sports_key(player) || '|' || 
  normalize_sports_key(year) || '|' || 
  normalize_sports_key(brand) || '|' || 
  normalize_sports_key(set_name) || '|' || 
  normalize_sports_key(card_number) || '|' || 
  normalize_sports_key(sport);

-- 6. Ensure the view is updated (already exists as a view from previous migration, but re-asserting)
-- No changes needed to VIEW definition as it uses card_key which we just updated.

-- 7. Security: Revoke sensitive column access if needed, 
-- but since we're using a public API with a service role, 
-- we handle column stripping in the Edge Function (which we did).
