
-- Art submissions table for custom playmat orders
CREATE TABLE public.art_submissions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    customer_email TEXT,
    image_url TEXT NOT NULL,
    playmat_size TEXT NOT NULL DEFAULT '24x14',
    playmat_stitching TEXT DEFAULT 'none',
    playmat_thickness TEXT DEFAULT '3mm',
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    admin_notes TEXT,
    assigned_to TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Admin emails table for allowlist
CREATE TABLE public.admin_emails (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Security definer function to check admin
CREATE OR REPLACE FUNCTION public.is_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_emails ae
        JOIN auth.users au ON au.email = ae.email
        WHERE au.id = _user_id
    );
$$;

-- Enable RLS
ALTER TABLE public.art_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;

-- Art submissions: users see own, admins see all
CREATE POLICY "Users can view own submissions" ON public.art_submissions
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all submissions" ON public.art_submissions
    FOR SELECT USING (public.is_admin(auth.uid()));
CREATE POLICY "Users can insert own submissions" ON public.art_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can update submissions" ON public.art_submissions
    FOR UPDATE USING (public.is_admin(auth.uid()));

-- Admin emails: only admins can view
CREATE POLICY "Admins can view admin emails" ON public.admin_emails
    FOR SELECT USING (public.is_admin(auth.uid()));

-- Updated_at trigger for art_submissions
CREATE TRIGGER update_art_submissions_updated_at
    BEFORE UPDATE ON public.art_submissions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Allow admins to view all profiles
CREATE POLICY "Admins can view all profiles" ON public.profiles
    FOR SELECT USING (public.is_admin(auth.uid()));

-- Allow admins to update any profile
CREATE POLICY "Admins can update all profiles" ON public.profiles
    FOR UPDATE USING (public.is_admin(auth.uid()));

-- Allow admins to view all orders
CREATE POLICY "Admins can view all orders" ON public.orders
    FOR SELECT USING (public.is_admin(auth.uid()));

-- Allow admins to update all orders
CREATE POLICY "Admins can update all orders" ON public.orders
    FOR UPDATE USING (public.is_admin(auth.uid()));

-- Allow admins to view all order items
CREATE POLICY "Admins can view all order items" ON public.order_items
    FOR SELECT USING (public.is_admin(auth.uid()));

-- Realtime for art_submissions
ALTER PUBLICATION supabase_realtime ADD TABLE public.art_submissions;
