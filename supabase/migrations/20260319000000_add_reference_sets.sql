-- Migration: Add Reference Sets Table for 1:1 API Parity
-- Goal: Store set-level metadata and icons

CREATE TABLE IF NOT EXISTS public.reference_sets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    game public.game_type NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    release_date date,
    total_cards integer,
    icon_url text,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(game, code)
);

-- Enable RLS
ALTER TABLE public.reference_sets ENABLE ROW LEVEL SECURITY;

-- Read access to all
CREATE POLICY "Allow public read access to reference_sets" 
ON public.reference_sets FOR SELECT 
USING (true);

-- Admin access to all
CREATE POLICY "Allow service_role full access to reference_sets" 
ON public.reference_sets FOR ALL 
USING (auth.jwt() ->> 'role' = 'service_role');

-- Add index for search
CREATE INDEX IF NOT EXISTS idx_reference_sets_game_code ON public.reference_sets(game, code);
