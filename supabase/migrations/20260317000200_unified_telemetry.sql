-- Unified Telemetry Schema to merge global_scans and scanner_audit_logs
CREATE TABLE IF NOT EXISTS public.scan_telemetry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT now(),
    user_id UUID REFERENCES auth.users(id),
    game TEXT NOT NULL,
    card_name TEXT,
    card_set TEXT,
    method TEXT NOT NULL, -- 'ocr', 'ai', 'hot_cache', 'expert_pass'
    latency_ms INTEGER DEFAULT 0,
    confidence NUMERIC(4,3) DEFAULT 0.0,
    phash TEXT,
    metadata JSONB DEFAULT '{}'::jsonb, -- Store error details, circuit breaker status, etc.
    session_id UUID -- For grouping scans in a single physical session
);

-- Index for high-throughput querying
CREATE INDEX IF NOT EXISTS idx_scan_telemetry_user ON public.scan_telemetry(user_id);
CREATE INDEX IF NOT EXISTS idx_scan_telemetry_game_name ON public.scan_telemetry(game, card_name);
CREATE INDEX IF NOT EXISTS idx_scan_telemetry_created ON public.scan_telemetry(created_at DESC);

-- Migrate existing data (Best effort)
INSERT INTO public.scan_telemetry (created_at, user_id, game, card_name, method, confidence)
SELECT created_at, user_id, game, card_name, method, confidence
FROM public.scanner_audit_logs
ON CONFLICT DO NOTHING;

INSERT INTO public.scan_telemetry (created_at, user_id, game, card_name, card_set, phash, method, confidence)
SELECT created_at, scanned_by, game, card_name, card_set, phash, 'historical', 1.0
FROM public.global_scans
ON CONFLICT DO NOTHING;

-- Enable RLS
ALTER TABLE public.scan_telemetry ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own telemetry"
ON public.scan_telemetry FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage all telemetry"
ON public.scan_telemetry FOR ALL
USING (true)
WITH CHECK (true);
