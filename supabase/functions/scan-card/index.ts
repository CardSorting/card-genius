import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { image } = await req.json();
    if (!image) {
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    // Step 1: Use AI vision to identify the card
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You are a Pokémon TCG card identifier. Given an image of a Pokémon card, extract:
- Card name (exactly as printed)
- Set name
- Card number (e.g. "25/102")
- Card type (Pokémon, Trainer, or Energy)
- Energy type (Fire, Water, Grass, Lightning, Psychic, Fighting, Darkness, Metal, Fairy, Dragon, Colorless)

Respond with ONLY valid JSON: {"name": "...", "set": "...", "number": "...", "type": "...", "energy_type": "...", "confidence": 0.0-1.0}
If you can identify multiple possible cards, return an array of objects.`,
          },
          {
            role: "user",
            content: [
              { type: "text", text: "Identify this Pokémon TCG card:" },
              { type: "image_url", image_url: { url: image } },
            ],
          },
        ],
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error("AI identification failed");
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    // Parse the AI response
    let identifications: any[];
    try {
      const cleaned = content.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      identifications = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return new Response(JSON.stringify({ error: "Could not identify card", candidates: [] }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Step 2: Look up each identification against Pokémon TCG API
    const candidates = [];
    for (const id of identifications.slice(0, 3)) {
      try {
        const searchName = encodeURIComponent(id.name);
        const tcgResponse = await fetch(`https://api.pokemontcg.io/v2/cards?q=name:"${searchName}"&pageSize=1`);
        if (tcgResponse.ok) {
          const tcgData = await tcgResponse.json();
          const card = tcgData.data?.[0];
          if (card) {
            candidates.push({
              card_id: card.id,
              card_name: card.name,
              card_image_url: card.images?.small || "",
              card_set: card.set?.name || id.set || "",
              card_number: card.number || id.number || "",
              card_type: card.supertype || id.type || "",
              energy_type: card.types?.[0] || id.energy_type || "Colorless",
              confidence: id.confidence || 0.5,
            });
          }
        }
      } catch {
        // Skip failed lookups
      }
    }

    // If no API match, use AI data directly
    if (candidates.length === 0 && identifications.length > 0) {
      const id = identifications[0];
      candidates.push({
        card_id: `manual-${Date.now()}`,
        card_name: id.name || "Unknown",
        card_image_url: "",
        card_set: id.set || "",
        card_number: id.number || "",
        card_type: id.type || "Pokémon",
        energy_type: id.energy_type || "Colorless",
        confidence: (id.confidence || 0.5) * 0.7,
      });
    }

    return new Response(JSON.stringify({ candidates }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("scan-card error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
