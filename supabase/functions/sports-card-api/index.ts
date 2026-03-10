import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const serviceClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // GET /sports-card-api?action=search&q=...&sport=...&player=...
    const action = url.searchParams.get("action") || "search";
    
    if (action === "search") {
      const q = url.searchParams.get("q")?.toLowerCase();
      const sport = url.searchParams.get("sport")?.toLowerCase();
      const player = url.searchParams.get("player")?.toLowerCase();
      const brand = url.searchParams.get("brand")?.toLowerCase();
      const year = url.searchParams.get("year");
      const limit = Math.min(parseInt(url.searchParams.get("limit") || "50"), 100);
      const offset = parseInt(url.searchParams.get("offset") || "0");

      // Query the raw prices table with aggregation since we can't query mat views via SDK
      let query = serviceClient
        .from("sports_card_prices")
        .select("card_key, player, year, brand, set_name, card_number, sport, team, variant, estimated_usd, confidence, created_at");

      if (q) query = query.ilike("player", `%${q}%`);
      if (sport) query = query.eq("sport", sport);
      if (player) query = query.ilike("player", `%${player}%`);
      if (brand) query = query.ilike("brand", `%${brand}%`);
      if (year) query = query.eq("year", year);

      query = query.order("created_at", { ascending: false }).range(offset, offset + limit - 1);

      const { data: rawPrices, error } = await query;

      if (error) throw error;

      // Aggregate in-memory by card_key
      const grouped = new Map<string, any>();
      for (const row of rawPrices || []) {
        const existing = grouped.get(row.card_key);
        if (!existing) {
          grouped.set(row.card_key, {
            card_key: row.card_key,
            player: row.player,
            year: row.year,
            brand: row.brand,
            set_name: row.set_name,
            card_number: row.card_number,
            sport: row.sport,
            team: row.team,
            variant: row.variant,
            prices: [row.estimated_usd],
            confidences: [row.confidence],
            last_updated: row.created_at,
          });
        } else {
          existing.prices.push(row.estimated_usd);
          existing.confidences.push(row.confidence);
          if (row.created_at > existing.last_updated) existing.last_updated = row.created_at;
        }
      }

      const results = Array.from(grouped.values()).map((g) => {
        const avg = g.prices.reduce((a: number, b: number) => a + b, 0) / g.prices.length;
        const avgConf = g.confidences.reduce((a: number, b: number) => a + b, 0) / g.confidences.length;
        return {
          card_key: g.card_key,
          player: g.player,
          year: g.year,
          brand: g.brand,
          set_name: g.set_name,
          card_number: g.card_number,
          sport: g.sport,
          team: g.team,
          variant: g.variant,
          avg_price_usd: Math.round(avg * 100) / 100,
          min_price_usd: Math.min(...g.prices),
          max_price_usd: Math.max(...g.prices),
          estimate_count: g.prices.length,
          avg_confidence: Math.round(avgConf * 100) / 100,
          last_updated: g.last_updated,
          source: "PlayMoreTCG",
        };
      });

      return new Response(JSON.stringify({
        data: results,
        meta: {
          total: results.length,
          limit,
          offset,
          api: "PlayMoreTCG Sports Card Price Index",
          version: "1.0",
        },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    } else if (action === "lookup") {
      // Exact card lookup by card_key
      const cardKey = url.searchParams.get("card_key");
      if (!cardKey) {
        return new Response(JSON.stringify({ error: "card_key parameter required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: prices, error } = await serviceClient
        .from("sports_card_prices")
        .select("*")
        .eq("card_key", cardKey)
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (!prices || prices.length === 0) {
        return new Response(JSON.stringify({ error: "Card not found", card_key: cardKey }), {
          status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const usdValues = prices.map((p) => Number(p.estimated_usd));
      const avg = usdValues.reduce((a, b) => a + b, 0) / usdValues.length;

      return new Response(JSON.stringify({
        data: {
          card_key: cardKey,
          player: prices[0].player,
          year: prices[0].year,
          brand: prices[0].brand,
          set_name: prices[0].set_name,
          card_number: prices[0].card_number,
          sport: prices[0].sport,
          team: prices[0].team,
          variant: prices[0].variant,
          avg_price_usd: Math.round(avg * 100) / 100,
          min_price_usd: Math.min(...usdValues),
          max_price_usd: Math.max(...usdValues),
          estimate_count: prices.length,
          price_history: prices.map((p) => ({
            price_usd: p.estimated_usd,
            confidence: p.confidence,
            source: p.source,
            date: p.created_at,
          })),
          source: "PlayMoreTCG",
        },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    } else if (action === "stats") {
      // Overall index statistics
      const { count: totalEstimates } = await serviceClient
        .from("sports_card_prices")
        .select("*", { count: "exact", head: true });

      const { data: sportCounts } = await serviceClient
        .from("sports_card_prices")
        .select("sport");

      const sports: Record<string, number> = {};
      for (const row of sportCounts || []) {
        const s = row.sport || "unknown";
        sports[s] = (sports[s] || 0) + 1;
      }

      return new Response(JSON.stringify({
        data: {
          total_price_estimates: totalEstimates || 0,
          sports_breakdown: sports,
          api: "PlayMoreTCG Sports Card Price Index",
          version: "1.0",
        },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Unknown action. Use: search, lookup, stats" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    console.error("[sports-card-api] Error:", e);
    return new Response(JSON.stringify({
      error: e instanceof Error ? e.message : "Unknown error",
    }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
