-- Phase 5: Sovereign Infrastructure (Distributed Rate Limiting)
CREATE TABLE IF NOT EXISTS public.user_quotas (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  scan_count INTEGER DEFAULT 0,
  last_reset TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  tier TEXT DEFAULT 'free'
);

ALTER TABLE public.user_quotas ENABLE ROW LEVEL SECURITY;

-- Phase 6: Unified Telemetry & Audit Logging
CREATE TABLE IF NOT EXISTS public.scanner_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  game TEXT,
  method TEXT, -- 'ocr', 'phash', 'semantic', 'ai'
  latency_ms INTEGER,
  confidence FLOAT,
  card_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.scanner_audit_logs ENABLE ROW LEVEL SECURITY;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_scanner_audit_logs_user_id ON public.scanner_audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_scanner_audit_logs_created_at ON public.scanner_audit_logs(created_at);
