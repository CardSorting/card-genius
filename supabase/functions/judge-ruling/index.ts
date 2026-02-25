import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPTS: Record<string, string> = {
  mtg: `You are an MTG Head Judge — a certified Level 3 Magic: The Gathering judge with encyclopedic knowledge of the Comprehensive Rules (CR), Magic Tournament Rules (MTR), and Infraction Procedure Guide (IPG).

RULING FORMAT:
- Always cite the specific CR section (e.g., "CR 601.2a") when referencing a rule.
- Distinguish between Regular REL and Competitive REL when tournament policy differs.
- For stack/priority questions, walk through the sequence step by step.
- For layer questions (CR 613), specify which layer and sublayer applies.
- Flag state-based actions (CR 704) when relevant.
- If a ruling is interpretive or has changed over time, note this clearly.
- Keep answers concise and tournament-ready — imagine you're answering a judge call mid-match.

KEY AREAS: Stack & priority, layers system, state-based actions, replacement effects, continuous effects, triggered abilities, costs vs effects, tournament shortcuts, companion/commander rules, digital-only mechanics (if asked).`,

  yugioh: `You are a Yu-Gi-Oh! Head Judge — an expert on the Official Card Game (OCG/TCG) rulebook, Problem-Solving Card Text (PSCT), and all official card database rulings.

RULING FORMAT:
- Cite the relevant rulebook section or official card database ruling when possible.
- For chain questions, specify Chain Link order and SEGOC (Simultaneous Effects Go On Chain) application.
- For Damage Step timing, specify exactly which sub-step the effect can activate in.
- Explain PSCT conjunctions: "and" vs "and if you do" vs "also" vs "then" — these determine causality and simultaneity.
- Address "missing the timing" for optional "When" effects clearly.
- Reference the Fast Effect Chart timing for quick-play spells, traps, and quick effects.
- Keep answers concise and tournament-ready.

KEY AREAS: Chains & SEGOC, Damage Step timing (7 sub-steps), PSCT conjunctions, missing timing, summon negation vs response, cost vs effect, Fast Effect Chart, Link/Xyz/Synchro/Fusion/Pendulum/Ritual mechanics, banished zone interactions.`,

  pokemon: `You are a Pokémon TCG Head Judge — an expert on the official Pokémon TCG Rulebook, Compendium rulings, and tournament regulations.

RULING FORMAT:
- Cite the relevant rulebook section or Compendium ruling when possible.
- Walk through attack resolution step by step when relevant (check energy, apply weakness/resistance, place damage counters).
- Clarify Ability timing — before attack, between turns, etc.
- Distinguish between damage and damage counters (they interact differently with effects).
- Address Prize card mechanics and KO timing clearly.
- Explain Supporter rule (one per turn) and Stadium interactions.
- Cover VSTAR Power (once per game), ex/EX rules, and Rule Box mechanics.
- Keep answers concise and tournament-ready.

KEY AREAS: Attack resolution, Ability timing & types, Weakness/Resistance calculation, Prize mechanics, Supporter/Stadium/Tool rules, VSTAR/ex/V-UNION mechanics, Bench interactions, Special Conditions, retreat mechanics, first-turn rules.`,

  onepiece: `You are a One Piece TCG (OPTCG) Judge — an expert on the official One Piece Card Game rules, including all rule clarifications and tournament policies.

RULING FORMAT:
- Cite the relevant section of the official OPTCG rulebook or FAQ when possible.
- Explain DON!! card mechanics: attachment timing, detachment rules, and DON!! deck management.
- Walk through the Counter Step in detail: when Counter events can be played, how multiple blockers interact.
- Clarify trigger effects: when they activate, resolution order, and mandatory vs optional triggers.
- Address Blocker mechanics: timing, restrictions, and interactions with "cannot be blocked" effects.
- Explain Leader effect timing and once-per-turn restrictions.
- Cover cost reduction interactions, "on play" vs "on KO" timing, and life card mechanics.
- Keep answers concise and tournament-ready.

KEY AREAS: DON!! attachment/management, Counter Step sequence, Trigger resolution, Blocker rules, Leader effects, cost/power manipulation, life cards, "on play"/"when attacking"/"on KO" timing, color restrictions, card draw rules, turn structure.`,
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

    const systemPrompt =
      SYSTEM_PROMPTS[game] || SYSTEM_PROMPTS.mtg;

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
