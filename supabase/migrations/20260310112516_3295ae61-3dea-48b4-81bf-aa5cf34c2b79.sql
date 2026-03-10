
-- Sports card price index: stores every AI estimate for averaging
CREATE TABLE public.sports_card_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  card_key text NOT NULL,  -- normalized key: "player|year|brand|set_name|card_number|sport"
  player text NOT NULL,
  year text,
  brand text,
  set_name text,
  card_number text,
  sport text,
  team text,
  variant text DEFAULT 'Base',
  estimated_usd numeric NOT NULL,
  confidence numeric NOT NULL DEFAULT 0.5,
  source text NOT NULL DEFAULT 'ai',  -- 'ai', 'user', 'market'
  scanned_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Index for fast lookups by card_key
CREATE INDEX idx_sports_card_prices_card_key ON public.sports_card_prices(card_key);
CREATE INDEX idx_sports_card_prices_player ON public.sports_card_prices(player);
CREATE INDEX idx_sports_card_prices_sport ON public.sports_card_prices(sport);

-- Materialized view for the aggregated price index (average)
CREATE MATERIALIZED VIEW public.sports_card_price_index AS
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

CREATE UNIQUE INDEX idx_sports_price_index_key ON public.sports_card_price_index(card_key);

-- Enable RLS on the raw prices table
ALTER TABLE public.sports_card_prices ENABLE ROW LEVEL SECURITY;

-- Anyone can read prices (public API)
CREATE POLICY "Anyone can read sports card prices"
  ON public.sports_card_prices FOR SELECT
  TO public
  USING (true);

-- Authenticated users can insert price estimates
CREATE POLICY "Authenticated users can insert price estimates"
  ON public.sports_card_prices FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = scanned_by);
