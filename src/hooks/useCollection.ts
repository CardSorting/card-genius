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
  abilities: any[] | null;
  attacks: any[] | null;
  weaknesses: any[] | null;
  retreat_cost: number | null;
  evolves_from: string | null;
  subtypes: string[] | null;
  resistances: any[] | null;
  // YGO fields
  archetype: string | null;
  description: string | null;
  pendulum_scale: number | null;
  pendulum_text: string | null;
  link_value: number | null;
  link_markers: string[] | null;
  // Global
  legalities: any | null;
  artist: string | null;
  // Pokemon fields (Tier 4)
  rules: string[] | null;
  regulation_mark: string | null;
  ancient_trait: any | null;
  // MTG fields (Tier 4)
  loyalty: string | null;
  defense_stats: string | null;
  watermark: string | null;
  // YGO fields (Tier 4)
  raw_type: string | null;
  frame_type: string | null;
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
      keywords?: string[];
      produced_mana?: string[];
      full_type_line?: string;
      loyalty?: string;
      defense_stats?: string;
      watermark?: string;
      // YGO fields
      atk?: number;
      def?: number;
      level?: number;
      attribute?: string;
      card_race?: string;
      archetype?: string;
      description?: string;
      pendulum_scale?: number;
      pendulum_text?: string;
      link_value?: number;
      link_markers?: string[];
      raw_type?: string;
      frame_type?: string;
      // Pokemon fields
      hp?: string;
      abilities?: any[];
      attacks?: any[];
      weaknesses?: any[];
      retreat_cost?: number;
      evolves_from?: string;
      subtypes?: string[];
      resistances?: any[];
      rules?: string[];
      regulation_mark?: string;
      ancient_trait?: any;
      // Global
      legalities?: any;
      artist?: string;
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
    onMutate: async ({ id, quantity }) => {
      await queryClient.cancelQueries({ queryKey: ["collection", user?.id, game] });
      const previousCollection = queryClient.getQueryData<CollectionCard[]>(["collection", user?.id, game]);

      if (previousCollection) {
        queryClient.setQueryData<CollectionCard[]>(["collection", user?.id, game], (old) => {
          if (!old) return [];
          if (quantity <= 0) {
            return old.filter((c) => c.id !== id);
          }
          return old.map((c) => (c.id === id ? { ...c, quantity } : c));
        });
      }

      return { previousCollection };
    },
    onError: (err, variables, context) => {
      if (context?.previousCollection) {
        queryClient.setQueryData(["collection", user?.id, game], context.previousCollection);
      }
      toast({ title: "Error updating quantity", description: err.message, variant: "destructive" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["collection"] });
    },
  });

  const bulkDelete = useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await supabase.from("collections").delete().in("id", ids);
      if (error) throw error;
    },
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: ["collection", user?.id, game] });
      const previousCollection = queryClient.getQueryData<CollectionCard[]>(["collection", user?.id, game]);

      if (previousCollection) {
        queryClient.setQueryData<CollectionCard[]>(["collection", user?.id, game], (old) => {
          if (!old) return [];
          return old.filter((c) => !ids.includes(c.id));
        });
      }
      return { previousCollection };
    },
    onSuccess: () => {
      toast({ title: "Cards deleted successfully" });
    },
    onError: (err, ids, context) => {
      if (context?.previousCollection) {
        queryClient.setQueryData(["collection", user?.id, game], context.previousCollection);
      }
      toast({ title: "Error deleting cards", description: err.message, variant: "destructive" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["collection"] });
    },
  });

  return { ...query, addCard, updateQuantity, bulkDelete };
};
