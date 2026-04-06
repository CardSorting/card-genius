import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { type Json } from "@/integrations/supabase/types";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext } from "@/hooks/useGameContext";
import { useToast } from "@/hooks/use-toast";
import { useCallback } from "react"; // Added useCallback import

export type CollectionCard = {
  id: string;
  card_id: string;
  card_name: string;
  card_image_url: string | null;
  user_photo_url: string | null;
  card_set: string | null;
  card_number: string | null;
  card_type: string | null;
  quantity: number;
  game: string;
  user_price: number | null;
  market_price: number | null;
  price_source: string | null;
  price_updated_at: string | null;
  created_at: string;
  subcollection_id: string | null;
  needs_identification: boolean;
  // YGO fields
  atk: number | null;
  def: number | null;
  level: number | null;
  attribute: string | null;
  card_race: string | null;
  archetype: string | null;
  description: string | null;
  pendulum_scale: number | null;
  pendulum_text: string | null;
  link_value: number | null;
  link_markers: string[] | null;
  raw_type: string | null;
  frame_type: string | null;
  legalities: Json | null;
  rarity: string | null;
  artist: string | null;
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

  const buildDbPayload = (card: Record<string, unknown>) => ({
    card_id: card.card_id as string,
    card_name: card.card_name as string,
    card_image_url: (card.card_image_url as string) || null,
    user_photo_url: (card.user_photo_url as string) || null,
    card_set: (card.card_set as string) || null,
    card_number: (card.card_number as string) || null,
    card_type: (card.card_type as string) || null,
    rarity: (card.rarity as string) || null,
    atk: (card.atk as number) ?? null,
    def: (card.def as number) ?? null,
    level: (card.level as number) ?? null,
    attribute: (card.attribute as string) || null,
    card_race: (card.card_race as string) || null,
    archetype: (card.archetype as string) || null,
    description: (card.description as string) || null,
    pendulum_scale: (card.pendulum_scale as number) ?? null,
    pendulum_text: (card.pendulum_text as string) || null,
    link_value: (card.link_value as number) ?? null,
    link_markers: (card.link_markers as string[]) || null,
    raw_type: (card.raw_type as string) || null,
    frame_type: (card.frame_type as string) || null,
    legalities: (card.legalities as Json) || null,
    artist: (card.artist as string) || null,
    user_price: (card.user_price as number) ?? null,
    market_price: (card.market_price as number) ?? null,
    price_source: (card.price_source as string) || null,
    subcollection_id: (card.subcollection_id as string) || null,
    needs_identification: (card.needs_identification as boolean) ?? false,
  });

  // Retry helper with exponential backoff
  const withRetry = async <T>(fn: () => Promise<T>, retries = 3): Promise<T> => {
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        return await fn();
      } catch (err) {
        console.error(`Retry attempt ${attempt + 1} failed:`, err);
        if (attempt === retries - 1) throw err;
        await new Promise((r) => setTimeout(r, Math.pow(2, attempt) * 500));
      }
    }
    throw new Error("Retry exhausted");
  };

  const addCard = useMutation({
    mutationFn: async (card: {
      card_id: string;
      card_name: string;
      [key: string]: unknown;
    }) => {
      if (!user) throw new Error("You must be logged in to add cards");

      const dbPayload = buildDbPayload(card);
      console.log("Adding card with payload:", { ...dbPayload, game, user_id: user.id });

      return withRetry(async () => {
        const { data: existing, error: lookupError } = await supabase
          .from("collections")
          .select("id, quantity")
          .eq("card_id", card.card_id)
          .eq("game", game)
          .eq("user_id", user.id)
          .maybeSingle();

        if (lookupError) {
          console.error("Lookup error:", lookupError);
          throw lookupError;
        }

        if (existing) {
          console.log("Existing card found, updating quantity and metadata:", existing);
          const { error } = await supabase
            .from("collections")
            .update({
              quantity: existing.quantity + ((card.quantity as number) || 1),
              user_price: dbPayload.user_price ?? null,
              market_price: dbPayload.market_price ?? null,
              price_source: dbPayload.price_source ?? null,
              price_updated_at: new Date().toISOString()
            })
            .eq("id", existing.id);
          if (error) {
            console.error("Update error:", error);
            throw error;
          }
          return { id: existing.id };
        } else {
          console.log("New card, inserting...");
          const { data, error } = await supabase
            .from("collections")
            .insert({ ...dbPayload, user_id: user.id, quantity: (card.quantity as number) || 1, game })
            .select("id")
            .single();
          if (error) {
            console.error("Insert error:", error);
            throw error;
          }
          console.log("Insert successful, new ID:", data.id);
          return { id: data.id };
        }
      });
    },
    onMutate: async (card) => {
      // Optimistic update — show card in collection immediately
      await queryClient.cancelQueries({ queryKey: ["collection", user?.id, game] });
      const previous = queryClient.getQueryData<CollectionCard[]>(["collection", user?.id, game]);

      if (previous) {
        const existingIdx = previous.findIndex((c) => c.card_id === card.card_id);
        if (existingIdx >= 0) {
          const updated = [...previous];
          updated[existingIdx] = { ...updated[existingIdx], quantity: updated[existingIdx].quantity + ((card.quantity as number) || 1) };
          queryClient.setQueryData(["collection", user?.id, game], updated);
        } else {
          const tempCard = {
            ...buildDbPayload(card),
            id: `temp-${Date.now()}`,
            quantity: (card.quantity as number) || 1,
            game,
            created_at: new Date().toISOString(),
            price_updated_at: new Date().toISOString()
          } as unknown as CollectionCard;
          queryClient.setQueryData(["collection", user?.id, game], [...previous, tempCard]);
        }
      }
      return { previous };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collection", user?.id, game] });
    },
    onError: (e: Error, _card, context) => {
      // Roll back optimistic update
      if (context?.previous) {
        queryClient.setQueryData(["collection", user?.id, game], context.previous);
      }
      toast({ title: "Failed to save card", description: e.message, variant: "destructive" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["collection", user?.id, game] });
    },
    // Allow multiple concurrent scan saves without waiting
    retry: false,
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

  const updatePrice = useMutation({
    mutationFn: async ({ id, price }: { id: string; price: number | null }) => {
      const { error } = await supabase.from("collections").update({ user_price: price }).eq("id", id);
      if (error) throw error;
    },
    onMutate: async ({ id, price }) => {
      await queryClient.cancelQueries({ queryKey: ["collection", user?.id, game] });
      const previous = queryClient.getQueryData<CollectionCard[]>(["collection", user?.id, game]);
      if (previous) {
        queryClient.setQueryData<CollectionCard[]>(["collection", user?.id, game], (old) =>
          old?.map((c) => (c.id === id ? { ...c, user_price: price } : c)) ?? []
        );
      }
      return { previous };
    },
    onError: (err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["collection", user?.id, game], context.previous);
      }
      toast({ title: "Error updating price", description: err.message, variant: "destructive" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["collection"] });
    },
  });

  const bulkMove = useMutation({
    mutationFn: async ({ ids, subcollectionId }: { ids: string[]; subcollectionId: string | null }) => {
      const { error } = await supabase
        .from("collections")
        .update({ subcollection_id: subcollectionId })
        .in("id", ids);
      if (error) throw error;
    },
    onMutate: async ({ ids, subcollectionId }) => {
      await queryClient.cancelQueries({ queryKey: ["collection", user?.id, game] });
      const previous = queryClient.getQueryData<CollectionCard[]>(["collection", user?.id, game]);
      if (previous) {
        queryClient.setQueryData<CollectionCard[]>(["collection", user?.id, game], (old) =>
          old?.map((c) => ids.includes(c.id) ? { ...c, subcollection_id: subcollectionId } : c) ?? []
        );
      }
      return { previous };
    },
    onSuccess: (_data, { ids }) => {
      toast({ title: `Moved ${ids.length} card${ids.length > 1 ? "s" : ""}` });
    },
    onError: (err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["collection", user?.id, game], context.previous);
      }
      toast({ title: "Error moving cards", description: err.message, variant: "destructive" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["collection"] });
    },
  });

  return { ...query, addCard, updateQuantity, bulkDelete, updatePrice, bulkMove };
};
