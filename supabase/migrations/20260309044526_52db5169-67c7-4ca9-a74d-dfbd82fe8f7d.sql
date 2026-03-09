-- Add read_at column to messages table
ALTER TABLE public.messages ADD COLUMN read_at timestamp with time zone DEFAULT NULL;

-- Allow participants to update read_at on messages they received
CREATE POLICY "Recipients can mark messages as read"
ON public.messages
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM conversations c
    WHERE c.id = messages.conversation_id
    AND ((c.buyer_id = auth.uid() OR c.seller_id = auth.uid()))
    AND messages.sender_id != auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM conversations c
    WHERE c.id = messages.conversation_id
    AND ((c.buyer_id = auth.uid() OR c.seller_id = auth.uid()))
    AND messages.sender_id != auth.uid()
  )
);