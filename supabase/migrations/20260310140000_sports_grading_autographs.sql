
-- Migration: Add advanced sports card attributes and update price index logic
-- Covers: Grading, Autographs, Memorabilia, and Suffix normalization

-- 1. Add new columns to sports_card_prices
ALTER TABLE public.sports_card_prices 
ADD COLUMN IF NOT EXISTS is_graded boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS grade text,
ADD COLUMN IF NOT EXISTS is_autograph boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS is_memorabilia boolean DEFAULT false;

-- 2. Update normalize_sports_key function to handle suffixes (match JS logic)
CREATE OR REPLACE FUNCTION public.normalize_sports_key(val text)
RETURNS text AS $$
DECLARE
  normalized text;
BEGIN
  -- Basic cleaning
  normalized := lower(regexp_replace(COALESCE(val, ''), '[^a-z0-9]', '', 'g'));
  -- Remove common suffixes: jr, sr, iii, ii, iv
  normalized := regexp_replace(normalized, '(jr|sr|iii|ii|iv)$', '');
  RETURN normalized;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- 3. Re-normalize all existing card keys with the new suffix-aware logic
UPDATE public.sports_card_prices
SET card_key = 
  normalize_sports_key(player) || '|' || 
  normalize_sports_key(year) || '|' || 
  normalize_sports_key(brand) || '|' || 
  normalize_sports_key(set_name) || '|' || 
  normalize_sports_key(card_number) || '|' || 
  normalize_sports_key(sport);

-- 4. Update the live view to include the new attributes in the grouping
-- This ensures that a "PSA 10" has a different average price than a "Raw" card.
DROP VIEW IF EXISTS public.sports_card_price_index;
CREATE OR REPLACE VIEW public.sports_card_price_index AS
SELECT 
  card_key,
  player,
  year,
  brand,
  set_name,
  card_number,
  sport,
  team,
  variant,
  is_graded,
  grade,
  is_autograph,
  is_memorabilia,
  ROUND(AVG(estimated_usd)::numeric, 2) AS avg_price_usd,
  ROUND(MIN(estimated_usd)::numeric, 2) AS min_price_usd,
  ROUND(MAX(estimated_usd)::numeric, 2) AS max_price_usd,
  COUNT(*) AS estimate_count,
  ROUND(AVG(confidence)::numeric, 2) AS avg_confidence,
  MAX(created_at) AS last_updated
FROM public.sports_card_prices
GROUP BY 
  card_key, player, year, brand, set_name, card_number, 
  sport, team, variant, is_graded, grade, is_autograph, is_memorabilia;

-- 5. Final validation index (GIN Trigram) - update to include team and new flags for better search
-- Re-creating the index to include more searchable context
DROP INDEX IF EXISTS idx_sports_search_trgm;
CREATE INDEX idx_sports_search_trgm ON public.sports_card_prices 
USING gin ((
  player || ' ' || 
  COALESCE(brand, '') || ' ' || 
  COALESCE(set_name, '') || ' ' || 
  COALESCE(team, '') || ' ' || 
  COALESCE(sport, '') || ' ' ||
  CASE WHEN is_autograph THEN 'auto autograph' ELSE '' END || ' ' ||
  CASE WHEN is_graded THEN COALESCE(grade, 'graded') ELSE '' END
) gin_trgm_ops);

GRANT SELECT ON public.sports_card_price_index TO anon, authenticated, service_role;
