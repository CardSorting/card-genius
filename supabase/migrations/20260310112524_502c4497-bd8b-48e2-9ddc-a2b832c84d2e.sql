
-- Revoke direct anon access to the materialized view (will be accessed via edge function)
REVOKE SELECT ON public.sports_card_price_index FROM anon;
REVOKE SELECT ON public.sports_card_price_index FROM authenticated;
