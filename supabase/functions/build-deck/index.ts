import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders } from "./utils/cors.ts";
import { randomSeed } from "./utils/seeds.ts";
import {
  buildAnalyzePrompt,
  buildBuildPrompt,
  buildRefinePrompt
} from "./services/prompt-builder.ts";
import { validateDeck } from "./services/deck-validator.ts";
import { BuildRequest } from "./types.ts";

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      archetype,
      collection,
      game = "mtg",
      format,
      mode = "build",
      customPrompt,
      competitiveMode = "creative",
      isBeginner = false,
      currentDeck,
      userFeedback
    } = body as BuildRequest;

    if (!collection?.length) {
      return new Response(JSON.stringify({ error: "Collection required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // @ts-expect-error: Deno is available in Supabase functions
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    let finalSystemPrompt: string;
    let collectionSummary: string;
    let finalUserMessage: string;
    let toolChoice: unknown = undefined;
    let tools: unknown[] = [];
    let copyLimitValue = 4;

    if (mode === "analyze") {
      const { prompt, summary } = buildAnalyzePrompt(game, format, collection, competitiveMode, isBeginner);
      finalSystemPrompt = prompt;
      collectionSummary = summary;
      finalUserMessage = `${randomSeed()}\n\nHere is my ${collection.length}-card collection. Execute your FULL 7-step analytical process with intellectual rigor and creative ambition.\n\nYour 3 suggestions MUST:\n1. Include at least ONE conventional/proven strategy (if the cards support it)\n2. Include at least ONE creative/rogue idea that a surface-level scan would MISS — prove your ingenuity\n3. Have FUNDAMENTALLY different playstyles (not 3 variants of the same approach)\n\nFor each suggestion, identify the SIGNATURE PLAY (a specific 2-4 card sequence that defines the deck) and the HIDDEN GEM (a card most builders would overlook).\n\nProve you read every card by referencing specific names and explaining WHY they synergize.\n\n${collectionSummary}`;

      tools = [{
        type: "function",
        function: {
          name: "suggest_decks",
          description: "Return exactly 3 deck strategy suggestions with fundamentally different playstyles.",
          parameters: {
            type: "object",
            properties: {
              suggestions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    name: { type: "string" },
                    strategy: { type: "string" },
                    signature_play: {
                      type: "object",
                      properties: {
                        title: { type: "string" },
                        description: { type: "string" },
                        sequence: { type: "array", items: { type: "string" } }
                      },
                      required: ["title", "description", "sequence"]
                    },
                    hidden_gem: {
                      type: "object",
                      properties: {
                        card_name: { type: "string" },
                        reason: { type: "string" }
                      },
                      required: ["card_name", "reason"]
                    },
                    confidence: { type: "string", enum: ["high", "medium", "low"] },
                    key_cards: { type: "array", items: { type: "string" } },
                    playstyle: { type: "string", enum: ["aggressive", "control", "combo", "midrange", "toolbox", "stall", "tempo"] },
                    complexity_rating: { type: "number", description: "1-10 rating of how difficult it is to pilot" },
                    winnability_rating: { type: "number", description: "1-10 rating of its competitive potential" },
                    momentum_score: { type: "number", description: "1-10 rating of how satisfying/growing the deck feels turn-over-turn" }
                  },
                  required: ["id", "name", "strategy", "signature_play", "hidden_gem", "confidence", "key_cards", "playstyle", "complexity_rating", "winnability_rating", "momentum_score"]
                }
              }
            },
            required: ["suggestions"]
          }
        }
      }];
      toolChoice = { type: "function", function: { name: "suggest_decks" } };

    } else if (mode === "refine") {
      const { prompt, summary } = buildRefinePrompt(game, format, currentDeck!, userFeedback!, collection, competitiveMode, isBeginner);
      finalSystemPrompt = prompt;
      collectionSummary = summary;
      finalUserMessage = `${randomSeed()}\n\nHere is the current deck list:\n${JSON.stringify(currentDeck?.cards, null, 2)}\n\nUser Refinement Request: "${userFeedback}"\n\nRefine this deck using your expert knowledge and the available collection. Maintain the core identity unless the request specifically asks for a pivot. Output the FULL refined deck list.\n\n${collectionSummary}`;
    } else {
      const { prompt, summary, copyLimit } = buildBuildPrompt(game, format, archetype, customPrompt, collection, competitiveMode, isBeginner);
      finalSystemPrompt = prompt;
      collectionSummary = summary;
      copyLimitValue = copyLimit;
      finalUserMessage = `${randomSeed()}\n\nBuild me a ${customPrompt ? `custom deck: "${customPrompt}"` : `"${archetype}" deck`}${format ? ` for ${format}` : ""} from my ${collection.length}-card collection.\n\nFollow your 6-step construction doctrine with absolute rigor.\n\n${collectionSummary}`;
    }

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        temperature: 1.1,
        messages: [
          { role: "system", content: finalSystemPrompt },
          { role: "user", content: finalUserMessage },
        ],
        ...(tools.length > 0 ? { tools, tool_choice: toolChoice } : {})
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI Gateway Error:", errorText);
      if (aiResponse.status === 429) throw new Error("Rate limit exceeded.");
      if (aiResponse.status === 402) throw new Error("AI credits exhausted.");
      throw new Error("AI processing failed");
    }

    const aiData = await aiResponse.json();

    if (mode === "analyze") {
      const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
      if (toolCall?.function?.arguments) {
        const parsed = JSON.parse(toolCall.function.arguments);
        return new Response(JSON.stringify(parsed), {
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }
      throw new Error("AI returned no suggestions");
    } else {
      const content = aiData.choices?.[0]?.message?.content || "";
      const cleaned = content.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
      let deckResult = JSON.parse(cleaned);

      // Post-AI Validation
      deckResult = validateDeck(deckResult, collection, copyLimitValue);

      return new Response(JSON.stringify(deckResult), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

  } catch (error) {
    const err = error as Error;
    console.error("build-deck error:", err.message);
    return new Response(JSON.stringify({ error: err.message }), {
      status: err.message.includes("limit") || err.message.includes("exhausted") ? 429 : 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
