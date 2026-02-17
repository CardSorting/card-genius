
-- Add user_photo_url column to collections
ALTER TABLE public.collections ADD COLUMN IF NOT EXISTS user_photo_url text;

-- Create storage bucket for card photos
INSERT INTO storage.buckets (id, name, public) VALUES ('card-photos', 'card-photos', true)
ON CONFLICT (id) DO NOTHING;

-- RLS: Users can upload their own card photos
CREATE POLICY "Users can upload own card photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'card-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- RLS: Users can view their own card photos
CREATE POLICY "Users can view own card photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'card-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- RLS: Users can delete their own card photos
CREATE POLICY "Users can delete own card photos"
ON storage.objects FOR DELETE
USING (bucket_id = 'card-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- RLS: Users can update their own card photos
CREATE POLICY "Users can update own card photos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'card-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
