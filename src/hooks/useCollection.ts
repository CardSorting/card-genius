import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext } from "@/hooks/useGameContext";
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
  game: string;
  // MTG fields
  mana_cost: string | null;
  color_identity: string[] | null;
  cmc: number | null;
  rarity: string | null;
  oracle_text: string | null;
  power: string | null;
  toughness: string | null;
  flavor_text: string | null;
  // YGO fields
  atk: number | null;
  def: number | null;
  level: number | null;
  attribute: string | null;
  card_race: string | null;
  // Pokemon fields
  hp: string | null;
};

export const useCollection = () => {
  const { user } = useAuth();
  const { game } = useGameContext();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ["collection", user?.id, game],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("collections")
        .select("*")
        .eq("game", game)
        .order("card_name");
      if (error) throw error;
      return data as unknown as CollectionCard[];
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
      // MTG fields
      mana_cost?: string;
      color_identity?: string[];
      cmc?: number;
      rarity?: string;
      oracle_text?: string;
      power?: string;
      toughness?: string;
      flavor_text?: string;
      // YGO fields
      atk?: number;
      def?: number;
      level?: number;
      attribute?: string;
      card_race?: string;
      // Pokemon fields
      hp?: string;
    }) => {
      const { data: existing } = await supabase
        .from("collections")
        .select("id, quantity")
        .eq("card_id", card.card_id)
        .eq("game", game)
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
          .insert({ ...card, user_id: user!.id, quantity: card.quantity || 1, game });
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
