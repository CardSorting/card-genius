import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { archetype, collection, game = "pokemon", format } = await req.json();
    if (!archetype || !collection?.length) {
      return new Response(JSON.stringify({ error: "Archetype and collection required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    let systemPrompt: string;
    let collectionSummary: string;
    let copyLimit: number;
    let deckSize: number;

    const jsonSchema = `Respond with ONLY valid JSON:
{
  "name": "Creative Deck Name",
  "archetype": "archetype-id",
  "strategy_notes": "3-5 bullet strategy: win condition, key combos, mulligan priorities",
  "cards": [{"card_id": "...", "card_name": "...", "card_image_url": "...", "card_type": "...", "quantity": N}],
  "total_cards": N
}`;

    if (game === "yugioh") {
      deckSize = 40;
      copyLimit = 3;

      collectionSummary = collection.map((c: any) =>
        `${c.card_name} (${c.card_type}, ATK: ${c.atk ?? "N/A"}, DEF: ${c.def ?? "N/A"}, Lv: ${c.level ?? "N/A"}, Attr: ${c.attribute || "N/A"}, Race: ${c.card_race || "N/A"}, qty: ${c.quantity}, id: ${c.card_id})`
      ).join("\n");

      systemPrompt = `You are an expert competitive Yu-Gi-Oh! deck builder. Build a focused, synergistic deck of 40-60 cards using ONLY the cards provided.

Rules:
- Between 40 and 60 cards total (aim for exactly 40 for maximum consistency)
- Max 3 copies of any card
- Include Monster, Spell, and Trap cards in a balanced ratio
- Never exceed the quantity the user owns
- Prioritize cards that work together — shared archetypes, attributes, or combo lines
- If you can't fill 40 cards, include as many synergistic ones as possible

Deck-building philosophy:
- Every card should have a purpose — no filler
- Include at least 2-3 removal/disruption cards if available
- Consider the graveyard as a resource (cards with GY effects are valuable)
- Prioritize consistency: searchers, draw power, and 1-card starters

Archetype guidelines:
- beatdown: High-ATK monsters (1800+), aggressive special summoning, battle-enhancing spells, OTK potential
- control: Floodgate monsters, counter traps, continuous spells/traps, resource denial
- combo: Chain summoning engines, Link/Synchro/Xyz extenders, combo starters + follow-ups
- stall-burn: Stall cards (gravity bind, messenger of peace-like), burn damage, defensive walls
- dark: DARK-attribute synergy, Allure targets, dark support spells, graveyard recursion
- light: LIGHT-attribute synergy, Fairy/Warrior support, protection & recovery
- tribal: Cards sharing the same Race/type (e.g., all Dragon, Spellcaster, Warrior), tribal support spells
- exodia: Draw power, stall, and search cards to assemble Exodia pieces (if available)
- mill: Deck-out strategy, cards that send opponent's cards to GY, defensive stall

${jsonSchema}`;
    } else if (game === "mtg") {
      deckSize = format === "commander" ? 100 : 60;
      copyLimit = format === "commander" ? 1 : 4;

      collectionSummary = collection.map((c: any) =>
        `${c.card_name} (${c.card_type}, mana: ${c.mana_cost || "N/A"}, colors: ${(c.color_identity || []).join(",") || "colorless"}, cmc: ${c.cmc || 0}, oracle: ${(c.oracle_text || "").slice(0, 80)}, qty: ${c.quantity}, id: ${c.card_id})`
      ).join("\n");

      systemPrompt = `You are an expert competitive Magic: The Gathering deck builder. Build a legal ${deckSize}-card deck using ONLY the cards provided.

Rules:
- Exactly ${deckSize} cards total
- Max ${copyLimit} copies of any non-basic-land card (basic lands are unlimited)
- ${format === "commander" ? "Commander/EDH — singleton format. Pick a legendary creature as commander. All cards must match the commander's color identity." : ""}
- Must include creatures, spells, and lands (aim for ~24 lands in 60-card, ~37 in commander)
- Never exceed the quantity the user owns
- If you can't fill ${deckSize} cards, include as many as possible

Deck-building philosophy:
- Build a proper mana curve: prioritize 1-3 CMC cards for tempo
- Include at least 3-4 removal spells and 2-3 card draw effects
- Ensure mana base supports the color requirements of key spells
- Every card should advance your game plan or answer threats
- Consider synergies between cards, not just individual power

Archetype guidelines:
- aggro: Low mana curve (avg CMC < 2.5), aggressive creatures, burn/pump spells, aim to win by turn 5-6
- control: Counterspells, board wipes, card draw engines, 1-2 finishers, heavy removal
- midrange: Value creatures (ETB effects), flexible removal, balanced 2-4 CMC curve
- combo: Key 2-3 card synergies, tutors, protection pieces, card filtering
- ramp: Mana acceleration (mana dorks, ramp spells), big finishers (6+ CMC), card draw
- tempo: Cheap efficient threats + counterspells/bounce, protect-the-queen strategy
- mill: Cards that mill opponent's library, defensive tools, win via deck-out
- tokens: Token generators, anthem effects (+1/+1 to all), go-wide strategy

${jsonSchema}`;
    } else {
      deckSize = 60;
      copyLimit = 4;

      collectionSummary = collection.map((c: any) =>
        `${c.card_name} (${c.card_type}, ${c.energy_type || "Colorless"}, qty: ${c.quantity}, id: ${c.card_id})`
      ).join("\n");

      systemPrompt = `You are an expert competitive Pokémon TCG deck builder. Build a legal 60-card deck using ONLY the cards provided.

Rules:
- Exactly 60 cards total
- Max 4 copies of any non-basic-Energy card (basic Energy unlimited)
- Balanced composition: ~15-20 Pokémon, ~25-30 Trainers, ~10-15 Energy
- Never exceed the quantity the user owns
- If you can't fill 60 cards, include as many synergistic ones as possible

Deck-building philosophy:
- Include draw support Trainers (Professor, Research, etc.) if available
- Include at least 2 Boss's Orders / Gust effects if available
- Build complete evolution lines (don't include Stage 2 without its basics)
- Every Pokémon should serve a role: attacker, setup, or support
- Energy count should match your attackers' costs

Archetype guidelines:
- fire-aggro: Fire-type attackers with high damage, Welder/fire acceleration, fast KOs
- water-control: Water-type Pokémon with disruption abilities, spread damage, energy denial
- electric-rush: Lightning-type speed attackers, low energy costs, quick setup
- grass-stall: Grass-type with healing, high HP walls, energy acceleration, tanking
- psychic-combo: Psychic-type ability chains, damage counters manipulation, tech attackers
- colorless-balanced: Flexible multi-type build, consistent draw engine, adaptable strategy
- dragon-power: Dragon-type heavy hitters, multi-energy acceleration, high-damage sweeps
- dark-disruption: Dark-type Pokémon with hand disruption, prize denial, control elements
- metal-tank: Metal-type defensive Pokémon, damage reduction, slow but inevitable pressure

${jsonSchema}`;
    }

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Build a ${archetype}${format ? ` (${format})` : ""} deck from my collection:\n\n${collectionSummary}` },
        ],
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (aiResponse.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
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

    // Validate quantities
    const ownedMap = new Map(collection.map((c: any) => [c.card_id, c.quantity]));
    for (const card of deckResult.cards) {
      const owned = ownedMap.get(card.card_id) || 0;
      card.quantity = Math.min(card.quantity, owned as number, copyLimit);
    }
    deckResult.total_cards = deckResult.cards.reduce((s: number, c: any) => s + c.quantity, 0);

    // Fill missing image URLs
    const imageMap = new Map(collection.map((c: any) => [c.card_id, c.card_image_url]));
    for (const card of deckResult.cards) {
      if (!card.card_image_url) card.card_image_url = imageMap.get(card.card_id) || "";
    }

    return new Response(JSON.stringify(deckResult), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("build-deck error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
