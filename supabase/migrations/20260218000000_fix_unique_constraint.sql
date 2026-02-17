-- Drop the old unique constraint if it exists (assuming standard naming convention)
ALTER TABLE public.collections DROP CONSTRAINT IF EXISTS collections_user_id_card_id_key;

-- Add a new unique constraint that includes the game
-- This allows the same user to have the same card_id in different games (e.g. manual cards or accidental collisions)
ALTER TABLE public.collections ADD CONSTRAINT collections_user_id_card_id_game_key UNIQUE (user_id, card_id, game);
