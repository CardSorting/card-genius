
-- Migration: Unified Global Scans Table
-- Goal: Track recent scans across all game types for the homepage feed

CREATE TYPE public.game_type AS ENUM ('mtg', 'pokemon', 'yugioh', 'onepiece', 'sports');

CREATE TABLE public.global_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game public.game_type NOT NULL,
  card_name text NOT NULL,
  card_image_url text,
  card_set text,
  card_number text,
  rarity text,
  estimated_usd numeric,
  scanned_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexing for fast retrieval by game and time
CREATE INDEX idx_global_scans_game_created ON public.global_scans(game, created_at DESC);
CREATE INDEX idx_global_scans_created ON public.global_scans(created_at DESC);

-- RLS
ALTER TABLE public.global_scans ENABLE ROW LEVEL SECURITY;

-- Anyone can view the public feed
CREATE POLICY "Public can view global scans"
  ON public.global_scans FOR SELECT
  TO public
  USING (true);

-- Authenticated users (the scanner function using service role) can insert
CREATE POLICY "Service can insert global scans"
  ON public.global_scans FOR INSERT
  TO authenticated, service_role
  WITH CHECK (true);

-- Grant select to anon for the public API
GRANT SELECT ON public.global_scans TO anon, authenticated, service_role;
