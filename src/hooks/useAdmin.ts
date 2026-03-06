import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

export const useAdmin = () => {
  const { session } = useAuth();

  const { data: isAdmin, isLoading } = useQuery({
    queryKey: ["admin-check", session?.user?.id],
    queryFn: async () => {
      if (!session?.user?.id) return false;
      const { data, error } = await supabase.rpc("is_admin", {
        _user_id: session.user.id,
      });
      if (error) {
        console.error("Admin check error:", error);
        return false;
      }
      return !!data;
    },
    enabled: !!session?.user?.id,
    staleTime: 5 * 60 * 1000,
  });

  return { isAdmin: !!isAdmin, isLoading };
};
