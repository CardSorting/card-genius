
-- Migration: Add image_url to sports_card_prices and update price index
-- Goal: Persist scanned sports card photos for the public feed/API

-- 1. Add image_url column
ALTER TABLE public.sports_card_prices 
ADD COLUMN IF NOT EXISTS image_url text;

-- 2. Update the live view to include the image_url
-- We'll take the most recent image_url for any given card_key
DROP VIEW IF EXISTS public.sports_card_price_index;
CREATE OR REPLACE VIEW public.sports_card_price_index AS
SELECT DISTINCT ON (card_key)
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
  image_url,
  ROUND(AVG(estimated_usd) OVER (PARTITION BY card_key)::numeric, 2) AS avg_price_usd,
  ROUND(MIN(estimated_usd) OVER (PARTITION BY card_key)::numeric, 2) AS min_price_usd,
  ROUND(MAX(estimated_usd) OVER (PARTITION BY card_key)::numeric, 2) AS max_price_usd,
  COUNT(*) OVER (PARTITION BY card_key) AS estimate_count,
  ROUND(AVG(confidence) OVER (PARTITION BY card_key)::numeric, 2) AS avg_confidence,
  MAX(created_at) OVER (PARTITION BY card_key) AS last_updated
FROM public.sports_card_prices
ORDER BY card_key, created_at DESC;

GRANT SELECT ON public.sports_card_price_index TO anon, authenticated, service_role;
