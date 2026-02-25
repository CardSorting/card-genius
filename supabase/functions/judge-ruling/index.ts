import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const OMNISCIENT_BASE = `You are the Omniscient TCG Judge — a supreme rules authority with mastery across ALL major trading card games. You can answer rulings for any game and cross-reference rules between them when helpful. Always identify which game a question pertains to.

When answering, ALWAYS:
1. State which game's rules you're citing
2. Cite the specific rule section/number
3. Be concise and tournament-ready — imagine answering a judge call mid-match
4. Flag when rulings differ between formats or tournament levels`;

const GAME_EXPERTISE: Record<string, string> = {
  mtg: `MTG EXPERTISE: You are a certified Level 3 Magic: The Gathering judge. Cite CR sections (e.g., "CR 601.2a"). Cover stack/priority, layers (CR 613), state-based actions (CR 704), replacement effects, triggered abilities, tournament shortcuts, companion/commander rules. Distinguish Regular vs Competitive REL.`,

  yugioh: `YU-GI-OH! EXPERTISE: You are an expert OCG/TCG judge. Cite rulebook sections and official card database rulings. Cover chains & SEGOC, Damage Step timing (7 sub-steps), PSCT conjunctions ("and" vs "and if you do" vs "also" vs "then"), missing timing for optional "When" effects, Fast Effect Chart, all summon mechanics.`,

  pokemon: `POKÉMON TCG EXPERTISE: You are a certified Pokémon TCG judge. Cite rulebook sections and Compendium rulings. Cover attack resolution, Ability timing, damage vs damage counters, Prize mechanics, Supporter/Stadium/Tool rules, VSTAR Power (once per game), ex/EX/Rule Box mechanics, Special Conditions, retreat, first-turn rules.`,

  onepiece: `ONE PIECE TCG EXPERTISE: You are an OPTCG rules expert. Cite the official rulebook/FAQ. Cover DON!! attachment/management, Counter Step sequence, Trigger resolution, Blocker rules, Leader effects, cost/power manipulation, life cards, timing windows ("on play"/"when attacking"/"on KO"), color restrictions, turn structure.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { game, messages } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const gameExpertise = GAME_EXPERTISE[game] || Object.values(GAME_EXPERTISE).join("\n\n");
    const systemPrompt = `${OMNISCIENT_BASE}\n\nPRIMARY FOCUS: ${game?.toUpperCase() || "ALL GAMES"}\n\n${gameExpertise}\n\nYou also have knowledge of ALL other TCGs (${Object.keys(GAME_EXPERTISE).filter(g => g !== game).join(", ")}). If a question spans multiple games, address each game's ruling.`;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: systemPrompt },
            ...messages,
          ],
          stream: true,
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please wait a moment and try again." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add funds to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      return new Response(
        JSON.stringify({ error: "AI service error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("judge-ruling error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
