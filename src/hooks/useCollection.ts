import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export type CollectionCard = {
  id: string;
  card_id: string;
  card_name: string;
  card_image_url: string | null;
  card_set: string | null;
  card_number: string | null;
  card_type: string | null;
  energy_type: string | null;
  quantity: number;
};

export const useCollection = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ["collection", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("collections")
        .select("*")
        .order("card_name");
      if (error) throw error;
      return data as CollectionCard[];
    },
    enabled: !!user,
  });

  const addCard = useMutation({
    mutationFn: async (card: {
      card_id: string;
      card_name: string;
      card_image_url?: string;
      card_set?: string;
      card_number?: string;
      card_type?: string;
      energy_type?: string;
      quantity?: number;
    }) => {
      // Try upsert - increment quantity if exists
      const { data: existing } = await supabase
        .from("collections")
        .select("id, quantity")
        .eq("card_id", card.card_id)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from("collections")
          .update({ quantity: existing.quantity + (card.quantity || 1) })
          .eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("collections")
          .insert({ ...card, user_id: user!.id, quantity: card.quantity || 1 });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collection"] });
      toast({ title: "Card added to collection" });
    },
    onError: (e: Error) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const updateQuantity = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      if (quantity <= 0) {
        const { error } = await supabase.from("collections").delete().eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("collections").update({ quantity }).eq("id", id);
        if (error) throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["collection"] }),
  });

  return { ...query, addCard, updateQuantity };
};
