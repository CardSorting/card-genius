import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { archetype, collection } = await req.json();
    if (!archetype || !collection?.length) {
      return new Response(JSON.stringify({ error: "Archetype and collection required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const collectionSummary = collection.map((c: any) => 
      `${c.card_name} (${c.card_type}, ${c.energy_type}, qty: ${c.quantity}, id: ${c.card_id})`
    ).join("\n");

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `You are a Pokémon TCG deck builder. Build a legal 60-card deck using ONLY the cards provided.

Rules:
- Exactly 60 cards total
- Max 4 copies of any non-basic-Energy card
- Must include Pokémon, Trainer, and Energy cards
- Never exceed the quantity the user owns
- If you can't fill 60 cards, include as many as possible

Archetype guidelines:
- fire-aggro: Prioritize Fire-type attackers with high damage, fast setup
- water-control: Water-type Pokémon with defensive/control abilities
- electric-rush: Lightning-type speed attackers
- grass-stall: Grass-type with healing, high HP, stalling
- psychic-combo: Psychic-type with abilities and synergies
- colorless-balanced: Mix of types, flexible strategy

Respond with ONLY valid JSON:
{
  "name": "Deck Name",
  "archetype": "archetype-id",
  "strategy_notes": "1-3 bullet strategy explanation",
  "cards": [{"card_id": "...", "card_name": "...", "card_image_url": "...", "card_type": "...", "quantity": N}],
  "total_cards": N
}`,
          },
          {
            role: "user",
            content: `Build a ${archetype} deck from my collection:\n\n${collectionSummary}`,
          },
        ],
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error("AI deck building failed");
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    let deckResult;
    try {
      const cleaned = content.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
      deckResult = JSON.parse(cleaned);
    } catch {
      return new Response(JSON.stringify({ error: "AI returned invalid response" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate: ensure no card exceeds owned quantity
    const ownedMap = new Map(collection.map((c: any) => [c.card_id, c.quantity]));
    for (const card of deckResult.cards) {
      const owned = ownedMap.get(card.card_id) || 0;
      card.quantity = Math.min(card.quantity, owned as number, 4);
    }
    deckResult.total_cards = deckResult.cards.reduce((s: number, c: any) => s + c.quantity, 0);

    // Fill card_image_url from collection data
    const imageMap = new Map(collection.map((c: any) => [c.card_id, c.card_image_url]));
    for (const card of deckResult.cards) {
      if (!card.card_image_url) {
        card.card_image_url = imageMap.get(card.card_id) || "";
      }
    }

    return new Response(JSON.stringify(deckResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("build-deck error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
