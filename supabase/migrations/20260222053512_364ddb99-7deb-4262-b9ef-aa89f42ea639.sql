
-- Create subcollections table
CREATE TABLE public.subcollections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  game TEXT NOT NULL DEFAULT 'mtg',
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.subcollections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subcollections" ON public.subcollections FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own subcollections" ON public.subcollections FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own subcollections" ON public.subcollections FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own subcollections" ON public.subcollections FOR DELETE USING (auth.uid() = user_id);

-- Add trigger for updated_at
CREATE TRIGGER update_subcollections_updated_at
  BEFORE UPDATE ON public.subcollections
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add subcollection_id to collections (nullable — null means "default/unsorted")
ALTER TABLE public.collections ADD COLUMN subcollection_id UUID REFERENCES public.subcollections(id) ON DELETE SET NULL;
