-- Create order_items table to support multi-item checkouts
CREATE TABLE IF NOT EXISTS public.order_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    listing_id uuid REFERENCES public.shop_listings(id),
    product_type text NOT NULL CHECK (product_type IN ('listing', 'playmat')),
    product_name text NOT NULL,
    quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price numeric NOT NULL CHECK (unit_price >= 0),
    variant_options jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on order_items
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for order_items
CREATE POLICY "Buyers can view own order items" ON public.order_items 
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orders 
            WHERE orders.id = order_items.order_id 
            AND orders.buyer_id = auth.uid()
        )
    );

CREATE POLICY "Sellers can view own order items" ON public.order_items 
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orders 
            WHERE orders.id = order_items.order_id 
            AND orders.seller_id = auth.uid()
        )
    );

-- Modify orders table to support cart-level data
DO $$ 
BEGIN 
    -- Make listing_id optional for cart checkouts
    ALTER TABLE public.orders ALTER COLUMN listing_id DROP NOT NULL;
    
    -- Add summary fields if they don't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'tax_amount') THEN
        ALTER TABLE public.orders ADD COLUMN tax_amount numeric DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'shipping_amount') THEN
        ALTER TABLE public.orders ADD COLUMN shipping_amount numeric DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'currency') THEN
        ALTER TABLE public.orders ADD COLUMN currency text DEFAULT 'USD';
    END IF;
END $$;

-- Create user_carts table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_carts (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    items jsonb NOT NULL DEFAULT '[]',
    saved_items jsonb NOT NULL DEFAULT '[]',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on user_carts
ALTER TABLE public.user_carts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_carts
CREATE POLICY "Users can view own cart" ON public.user_carts 
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cart" ON public.user_carts 
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cart" ON public.user_carts 
    FOR UPDATE USING (auth.uid() = user_id);

-- Add updated_at trigger for user_carts
CREATE TRIGGER update_user_carts_updated_at BEFORE UPDATE ON public.user_carts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
