-- Add needs_identification to collections table to support placeholder scans
ALTER TABLE public.collections ADD COLUMN IF NOT EXISTS needs_identification BOOLEAN DEFAULT FALSE;

-- Create index for quick lookup of pending identifications
CREATE INDEX IF NOT EXISTS idx_collections_needs_identification ON public.collections(needs_identification) WHERE needs_identification = TRUE;

-- Update RLS (implicit as it's a new column on an existing table with RLS)
COMMENT ON COLUMN public.collections.needs_identification IS 'Flag for cards added via scanner that require manual identification/metadata update';
