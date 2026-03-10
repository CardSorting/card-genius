
-- Optimize sports_card_price_index by changing it from a MATERIALIZED VIEW to a regular VIEW
-- This ensures the API always returns live data as users scan cards.

DROP MATERIALIZED VIEW IF EXISTS public.sports_card_price_index;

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
  ROUND(AVG(estimated_usd)::numeric, 2) AS avg_price_usd,
  ROUND(MIN(estimated_usd)::numeric, 2) AS min_price_usd,
  ROUND(MAX(estimated_usd)::numeric, 2) AS max_price_usd,
  COUNT(*) AS estimate_count,
  ROUND(AVG(confidence)::numeric, 2) AS avg_confidence,
  MAX(created_at) AS last_updated
FROM public.sports_card_prices
GROUP BY card_key, player, year, brand, set_name, card_number, sport, team, variant;


-- Grant access to the view
GRANT SELECT ON public.sports_card_price_index TO anon, authenticated, service_role;

-- Helper for stats breakdown
CREATE OR REPLACE FUNCTION public.get_sports_breakdown()
RETURNS TABLE (sport text, count bigint) 
LANGUAGE sql 
SECURITY DEFINER
AS $$
  SELECT sport, COUNT(*) as count
  FROM public.sports_card_prices
  GROUP BY sport;
$$;
