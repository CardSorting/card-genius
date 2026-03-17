-- Migration: Add pHash to scans for total LLM independence
-- Goal: Enable fast image fingerprint lookups in global history

ALTER TABLE public.global_scans ADD COLUMN IF NOT EXISTS phash text;
ALTER TABLE public.sports_card_prices ADD COLUMN IF NOT EXISTS phash text;

-- Add index for exact and prefix matching
CREATE INDEX IF NOT EXISTS idx_global_scans_phash ON public.global_scans(phash);
CREATE INDEX IF NOT EXISTS idx_sports_card_prices_phash ON public.sports_card_prices(phash);

-- Comment for documentation
COMMENT ON COLUMN public.global_scans.phash IS 'Perceptual hash of the card image for duplicate detection and fast lookup.';
COMMENT ON COLUMN public.sports_card_prices.phash IS 'Perceptual hash of the card image for duplicate detection and fast lookup.';
