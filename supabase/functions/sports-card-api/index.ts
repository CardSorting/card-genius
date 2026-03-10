import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// --- Schema Definitions ---

const SearchParamsSchema = z.object({
  action: z.enum(["search", "lookup", "stats", "recent"]).default("search"),
  q: z.string().optional().nullable(),
  sport: z.string().optional().nullable(),
  player: z.string().optional().nullable(),
  brand: z.string().optional().nullable(),
  year: z.string().optional().nullable(),
  limit: z.coerce.number().min(1).max(200).default(50),
  offset: z.coerce.number().min(0).default(0),
  card_key: z.string().optional().nullable(),
  is_graded: z.preprocess((v: unknown) => v === "true", z.boolean()).optional(),
  is_autograph: z.preprocess((v: unknown) => v === "true", z.boolean()).optional(),
  is_memorabilia: z.preprocess((v: unknown) => v === "true", z.boolean()).optional(),
});

// Initialize Service Client once
let _serviceClient: any = null;
const getServiceClient = () => {
  if (!_serviceClient) {
    _serviceClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );
  }
  return _serviceClient;
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const params = SearchParamsSchema.parse(Object.fromEntries(url.searchParams.entries()));
    const serviceClient = getServiceClient();

    if (params.action === "search") {
      let query = serviceClient
        .from("sports_card_price_index")
        .select("*", { count: "exact" });

      if (params.q) {
        // Use full text search or robust OR filter
        const searchTerm = params.q.trim();
        query = query.or(`player.ilike.%${searchTerm}%,brand.ilike.%${searchTerm}%,set_name.ilike.%${searchTerm}%`);
      }

      if (params.sport) query = query.eq("sport", params.sport.toLowerCase());
      if (params.player) query = query.ilike("player", `%${params.player}%`);
      if (params.brand) query = query.ilike("brand", `%${params.brand}%`);
      if (params.year) query = query.eq("year", params.year);
      if (params.is_graded !== undefined) query = query.eq("is_graded", params.is_graded);
      if (params.is_autograph !== undefined) query = query.eq("is_autograph", params.is_autograph);
      if (params.is_memorabilia !== undefined) query = query.eq("is_memorabilia", params.is_memorabilia);

      query = query.order("last_updated", { ascending: false }).range(params.offset, params.offset + params.limit - 1);

      const { data, count, error } = await query;
      if (error) throw error;

      const results = (data || []).map((row: any) => ({
        ...row,
        source: row.estimate_count >= 2 ? "PlayMoreTCG" : "AI"
      }));

      return new Response(JSON.stringify({
        data: results,
        meta: {
          total: count || results.length,
          limit: params.limit,
          offset: params.offset,
          api: "PlayMoreTCG Sports Card Price Index",
          version: "1.3",
        },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    } else if (params.action === "lookup") {
      if (!params.card_key) {
        throw new Error("card_key parameter required for lookup");
      }

      // 1. Get aggregated data from view
      const { data: indexData, error: indexError } = await serviceClient
        .from("sports_card_price_index")
        .select("*")
        .eq("card_key", params.card_key)
        .maybeSingle();

      if (indexError) throw indexError;
      if (!indexData) {
        return new Response(JSON.stringify({ error: "Card not found", card_key: params.card_key }), {
          status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // 2. Get history from raw table (exclude sensitive fields like scanned_by)
      const { data: history, error: historyError } = await serviceClient
        .from("sports_card_prices")
        .select("estimated_usd, confidence, source, created_at, variant, is_graded, grade, is_autograph, is_memorabilia")
        .eq("card_key", params.card_key)
        .order("created_at", { ascending: false });

      if (historyError) throw historyError;

      return new Response(JSON.stringify({
        data: {
          ...indexData,
          price_history: history || [],
          source: indexData.estimate_count >= 2 ? "PlayMoreTCG" : "AI"
        },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    } else if (params.action === "stats") {
      const [{ count: totalEstimates, error: countError }, { data: breakdown, error: breakdownError }] = await Promise.all([
        serviceClient.from("sports_card_prices").select("*", { count: "exact", head: true }),
        serviceClient.rpc("get_sports_breakdown")
      ]);

      if (countError) throw countError;

      let sports: Record<string, number> = {};

      if (breakdownError) {
        console.error("[sports-card-api] Stats breakdown RPC error:", breakdownError);
        // Robust fallback
        const { data: rawSports } = await serviceClient.from("sports_card_prices").select("sport");
        for (const row of rawSports || []) {
          const s = row.sport || "unknown";
          sports[s] = (sports[s] || 0) + 1;
        }
      } else {
        (breakdown || []).forEach((item: any) => {
          sports[item.sport || "unknown"] = Number(item.count);
        });
      }

      return new Response(JSON.stringify({
        data: {
          total_price_estimates: totalEstimates || 0,
          sports_breakdown: sports,
          api: "PlayMoreTCG Sports Card Price Index",
          version: "1.3",
        },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    } else if (params.action === "recent") {
      const { data, error } = await serviceClient
        .from("sports_card_prices")
        .select("player, brand, set_name, year, sport, estimated_usd, created_at, variant, is_graded, grade, is_autograph, is_memorabilia, image_url")
        .order("created_at", { ascending: false })
        .limit(params.limit || 20);

      if (error) throw error;

      return new Response(JSON.stringify({
        data: data || [],
        meta: {
          count: data?.length || 0,
          api: "PlayMoreTCG Sports Card Price Index",
          version: "1.3",
        },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    } else {
      return new Response(JSON.stringify({ error: "Unknown action. Use: search, lookup, stats, recent" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

  } catch (e) {
    console.error("[sports-card-api] Error:", e);
    return new Response(JSON.stringify({
      error: e instanceof Error ? e.message : "Unknown error",
    }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
