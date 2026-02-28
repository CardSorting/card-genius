import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export type Shop = {
  id: string;
  user_id: string;
  slug: string;
  name: string;
  description: string | null;
  banner_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ShopListing = {
  id: string;
  shop_id: string;
  collection_id: string;
  user_id: string;
  price: number;
  condition: string;
  notes: string | null;
  status: string;
  game: string;
  card_name: string;
  card_image_url: string | null;
  card_set: string | null;
  card_number: string | null;
  rarity: string | null;
  created_at: string;
  updated_at: string;
};

export type Order = {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  amount: number;
  stripe_session_id: string | null;
  stripe_payment_intent_id: string | null;
  status: string;
  shipping_address: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
};

export const useShop = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const shopQuery = useQuery({
    queryKey: ["my-shop", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shops")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data as Shop | null;
    },
    enabled: !!user,
  });

  const createShop = useMutation({
    mutationFn: async (input: { name: string; slug: string; description?: string }) => {
      const { data, error } = await supabase
        .from("shops")
        .insert({ ...input, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data as Shop;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-shop"] });
      toast({ title: "Shop created!" });
    },
    onError: (e: Error) => {
      toast({ title: "Failed to create shop", description: e.message, variant: "destructive" });
    },
  });

  const updateShop = useMutation({
    mutationFn: async (input: Partial<Shop> & { id: string }) => {
      const { id, ...rest } = input;
      const { error } = await supabase.from("shops").update(rest).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-shop"] });
      toast({ title: "Shop updated!" });
    },
    onError: (e: Error) => {
      toast({ title: "Failed to update shop", description: e.message, variant: "destructive" });
    },
  });

  const listingsQuery = useQuery({
    queryKey: ["my-listings", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shop_listings")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as ShopListing[];
    },
    enabled: !!user && !!shopQuery.data,
  });

  const createListing = useMutation({
    mutationFn: async (input: {
      collection_id: string;
      price: number;
      condition: string;
      notes?: string;
      game: string;
      card_name: string;
      card_image_url: string | null;
      card_set: string | null;
      card_number: string | null;
      rarity: string | null;
    }) => {
      if (!shopQuery.data) throw new Error("Create a shop first");
      const { data, error } = await supabase
        .from("shop_listings")
        .insert({
          ...input,
          shop_id: shopQuery.data.id,
          user_id: user!.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data as ShopListing;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      toast({ title: "Card listed for sale!" });
    },
    onError: (e: Error) => {
      toast({ title: "Failed to list card", description: e.message, variant: "destructive" });
    },
  });

  const updateListing = useMutation({
    mutationFn: async (input: { id: string; price?: number; condition?: string; notes?: string; status?: string }) => {
      const { id, ...rest } = input;
      const { error } = await supabase.from("shop_listings").update(rest).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
    },
    onError: (e: Error) => {
      toast({ title: "Failed to update listing", description: e.message, variant: "destructive" });
    },
  });

  const deleteListing = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("shop_listings").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      toast({ title: "Listing removed" });
    },
    onError: (e: Error) => {
      toast({ title: "Failed to remove listing", description: e.message, variant: "destructive" });
    },
  });

  const ordersQuery = useQuery({
    queryKey: ["my-orders", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .or(`buyer_id.eq.${user!.id},seller_id.eq.${user!.id}`)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Order[];
    },
    enabled: !!user,
  });

  return {
    shop: shopQuery.data,
    shopLoading: shopQuery.isLoading,
    createShop,
    updateShop,
    listings: listingsQuery.data ?? [],
    listingsLoading: listingsQuery.isLoading,
    createListing,
    updateListing,
    deleteListing,
    orders: ordersQuery.data ?? [],
    ordersLoading: ordersQuery.isLoading,
  };
};
