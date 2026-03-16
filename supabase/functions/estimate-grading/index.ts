import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { image } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
        throw new Error("LOVABLE_API_KEY not configured");
    }

    const systemPrompt = `You are a professional card grading expert. Analyze the provided image of a trading card (MTG, Pokemon, Yugioh, or Sports) and provide a detailed condition assessment.
    
    Evaluate the following four sub-grades on a scale of 1-10 (with 0.5 increments):
    1. Centering: How well the card is centered within its borders.
    2. Corners: The sharpness and cleanliness of the four corners.
    3. Edges: The smoothness and lack of chipping/whitening along the edges.
    4. Surface: The lack of scratches, scuffs, or printing defects on the front and back.
    
    Calculate an Overall Grade based on these sub-grades (usually the lowest sub-grade or slightly higher if the others are much better).
    Provide a brief professional justification for each sub-grade.
    
    Respond ONLY with a JSON object:
    {
      "centering": { "score": 9.5, "notes": "Almost perfect left-to-right, slightly off top-to-bottom." },
      "corners": { "score": 9.0, "notes": "Very faint whitening on bottom left corner." },
      "edges": { "score": 9.5, "notes": "Sharp edges, no visible chipping." },
      "surface": { "score": 10.0, "notes": "Flawless surface, no scratches or print lines." },
      "overall": { "grade": "Mint 9", "score": 9.0, "label": "PSA/BGS Equivalent" }
    }`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              { type: "text", text: "Grade this card high-resolution scan:" },
              { type: "image_url", image_url: { url: image } },
            ],
          },
        ],
      }),
    });

    if (!aiResponse.ok) {
      throw new Error(`AI Gateway error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "";
    
    // Extract JSON block
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null;

    if (!parsed) throw new Error("Failed to parse AI grading results");

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
