import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext } from "@/hooks/useGameContext";
import { useToast } from "@/hooks/use-toast";

export type Subcollection = {
  id: string;
  name: string;
  game: string;
  created_at: string;
};

export const useSubcollections = () => {
  const { user } = useAuth();
  const { game } = useGameContext();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ["subcollections", user?.id, game],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subcollections")
        .select("*")
        .eq("game", game)
        .order("name");
      if (error) throw error;
      return data as Subcollection[];
    },
    enabled: !!user,
  });

  const create = useMutation({
    mutationFn: async (name: string) => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("subcollections")
        .insert({ user_id: user.id, game, name })
        .select("id")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subcollections", user?.id, game] });
      toast({ title: "Collection created" });
    },
    onError: (e: Error) => {
      toast({ title: "Failed to create collection", description: e.message, variant: "destructive" });
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("subcollections").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subcollections", user?.id, game] });
      queryClient.invalidateQueries({ queryKey: ["collection"] });
      toast({ title: "Collection deleted" });
    },
    onError: (e: Error) => {
      toast({ title: "Failed to delete collection", description: e.message, variant: "destructive" });
    },
  });

  const rename = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { error } = await supabase.from("subcollections").update({ name }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subcollections", user?.id, game] });
    },
  });

  return { ...query, create, remove, rename };
};
