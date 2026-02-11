
-- Add published flag to decks
ALTER TABLE public.decks ADD COLUMN is_published boolean NOT NULL DEFAULT false;

-- Create votes table
CREATE TABLE public.deck_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deck_id uuid NOT NULL REFERENCES public.decks(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(deck_id, user_id)
);

ALTER TABLE public.deck_votes ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can view votes
CREATE POLICY "Anyone can view votes"
  ON public.deck_votes FOR SELECT
  TO authenticated
  USING (true);

-- Users can insert their own votes
CREATE POLICY "Users can vote"
  ON public.deck_votes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can remove their own votes
CREATE POLICY "Users can unvote"
  ON public.deck_votes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Allow anyone authenticated to view published decks
CREATE POLICY "Anyone can view published decks"
  ON public.decks FOR SELECT
  TO authenticated
  USING (is_published = true OR auth.uid() = user_id);

-- Drop the old select policy first
DROP POLICY IF EXISTS "Users can view own decks" ON public.decks;

-- Allow anyone authenticated to view published deck cards
CREATE POLICY "Anyone can view published deck cards"
  ON public.deck_cards FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.decks
      WHERE decks.id = deck_cards.deck_id
      AND (decks.is_published = true OR decks.user_id = auth.uid())
    )
  );

-- Drop old deck_cards select policy
DROP POLICY IF EXISTS "Users can view own deck cards" ON public.deck_cards;
