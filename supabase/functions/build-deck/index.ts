import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// ─── GAME-SPECIFIC META KNOWLEDGE ───

const YGO_META_KNOWLEDGE = `
MODERN YU-GI-OH! EXPERT KNOWLEDGE (All Eras — Classic to Master Duel):

ARCHETYPE MASTERY — Go beyond surface-level grouping:
- Named archetypes: Identify ALL cards in a family (e.g., "Branded" includes Branded Fusion, Branded Opening, Albaz, Lubellion, Mirrorjade, Bystials)
- Cross-archetype engines: Recognize when 2 small engines combine (Branded+Despia, Dogmatika+Invoked, Kashtira+Pressured Planet, Adventurer Token+anything)
- Attribute/Type tribes: DARK Machine (Orcust), LIGHT Fairy (Herald), FIRE Warrior (Infernoble), WATER Aqua (Marincess)
- Mechanic specialists: Synchro climbers (Stardust/Baronne), Xyz rank ladders (Zeus lines), Link climbing (Accesscode paths), Pendulum scales, Fusion spam (Shaddoll/Branded)
- Legacy retrain patterns: Cards that name classic monsters as material/support

ADVANCED DECK CONCEPTS:
- Turbo: Hyper-consistent path to one boss monster turn 1. Every non-starter is a brick—minimize them.
- Toolbox: Diverse Extra Deck accessed via generic materials. Strength is adaptability—read the opponent and pick the right tool.
- Going-First Boards: Set up 2-3 interruptions (negates/omni-negates/floodgates). Prioritize cards like Baronne, Apollousa, I:P Masquerena → Avramax.
- Going-Second Breakers: Load up on board-breakers (Dark Ruler No More, Forbidden Droplet, Lightning Storm, Evenly Matched, Kaijus). 
- Hybrid Engines: Layer a compact engine (5-8 cards) on top of a main archetype. The engine should be self-contained with minimal garnets.
- Anti-Meta / Stun: Simple beaters + floodgates (Skill Drain, Rivalry, Gozen Match, There Can Be Only One). Exploits format over-reliance on Special Summons.
- Graveyard Toolbox: GY = second hand. Prioritize mill/dump effects + revival (Fairy Tail - Snow, Eldlich, Danger! engine).
- Rank-Up / Link Climbing: Small monsters → generic Xyz/Links → boss monsters. Map the entire "ladder" before building.
- Pendulum OTK: Set scales → mass Pendulum Summon → push for game. Needs scale diversity + recovery.
- Ritual Toolbox: Impcantation or Drytron shells to enable any Ritual monster regardless of its native support.
- Chain Burn / Stall: Alternate win conditions. Only suggest if collection has the critical mass of burn/stall cards.
- Exodia: Only if all 5 pieces + enough draw power exist. Be honest if it's not viable.

CARD EVALUATION — TIER LIST:
S-TIER: 1-card starters, omni-negates, non-targeting non-destroying removal
A-TIER: Searchers, extenders that SS from hand, hand traps (Ash Blossom, Maxx "C", Nibiru, Effect Veiler, Ghost Ogre, Infinite Impermanence, Droll & Lock Bird, D.D. Crow)
B-TIER: Removal spells (Raigeki, Dark Hole, Lightning Storm), recursion (Monster Reborn), continuous advantage engines
C-TIER: Situational tech cards, side deck material, narrow answers

RATIO SCIENCE (40-card target):
- Starters: 8-12 (you MUST see one in opening 5)
- Extenders: 4-8 (enable longer combos after starter resolves)
- Hand traps: 6-12 going-second, 3-6 going-first
- Board breakers: 3-6 going-second builds
- Garnets (cards needed in deck but dead in hand): ABSOLUTE MAX 2, ideally 0
- Normal summon reliance: At most 2-3 cards should require your normal summon
- Extra Deck: 15 cards. Plan your combos and include 2-3 flex slots for matchup-dependent tools.

SEQUENCING AWARENESS:
- Map out your ideal Turn 1 combo: Starter → Step 2 → Step 3 → End board
- Count the number of cards needed: 1-card combos > 2-card combos >> 3-card combos
- Identify choke points (where a single negate kills the combo) and plan around them
- Have at least 1 play that functions through Ash Blossom`;

const MTG_META_KNOWLEDGE = `
MODERN MAGIC: THE GATHERING EXPERT KNOWLEDGE (All Formats):

ARCHETYPE MASTERY — Deep pattern recognition:
- Aristocrats: Sacrifice loops (Blood Artist/Zulaport + sac outlet + token generators). Win by draining, not attacking.
- Spellslinger/Prowess: Instants+sorceries matter. Young Pyromancer, Monastery Swiftspear, Archmage Emeritus, Storm-Kiln Artist.
- +1/+1 Counters: Hardened Scales, Ozolith, Walking Ballista, proliferate package.
- Enchantress: Enchantment density triggers (Sythis, Enchantress's Presence, Sphere of Safety, Ethereal Armor).
- Voltron: 1 creature + auras/equipment for commander damage kill. Needs hexproof/protection suite.
- Reanimator: Entomb/Buried Alive → Animate Dead/Reanimate/Persist. Cheat huge creatures into play T1-3.
- Landfall: Land ETB value (Omnath, Lotus Cobra, Scute Swarm, Avenger of Zendikar). Fetchlands = double triggers.
- Wheels: Mass draw+discard (Windfall, Wheel of Fortune) + Notion Thief/Smothering Tithe/Narset for asymmetric advantage.
- Storm: Ritual spells + cost reducers → big storm count → Grapeshot/Tendrils. Requires critical mass of cheap spells.
- Stax: Tax effects (Thalia, Sphere of Resistance), denial (Rule of Law, Drannith Magistrate), resource asymmetry (Smokestack, Winter Orb).
- Superfriends: Planeswalker density + proliferate + board protection (The Chain Veil, Oath of Teferi).
- Infect: 10 poison = lethal. Explosive pump spell kills. Glass cannon—protect the creature.
- Dredge: Self-mill engine, zero mana plays from graveyard. Creeping Chill, Narcomoeba, Prized Amalgam.
- Blink/Flicker: ETB abuse (Restoration Angel, Ephemerate, Thassa, Panharmonicon). Value on value on value.
- Cascade: Free spells. Shardless Agent, Bloodbraid Elf, Crashing Footfalls, Living End.
- Tribal: Shared type + lord effects + type-specific support. Look for critical mass (12+ creatures of same type).
- Treasure/Artifact Tokens: Smothering Tithe, Dockside Extortionist, Revel in Riches, Treasure synergies.
- Graveyard Matters: Flashback, escape, embalm, eternalize, delve. GY as resource, not waste.
- Energy/Counters: Aetherworks Marvel, alternate resource systems.
- Saga Package: Binding the Old Gods, Urza's Saga—powerful chapter-based value.

MANA BASE ENGINEERING:
- Mono: 20-22 lands (aggro 18-20, control 24-26)
- 2-color: 22-24 lands, minimum 14 sources of primary color, 12 secondary. Dual lands are premium.
- 3-color: 24-26 lands, triomes essential, pathway/shock/check land priority. Minimize tap-lands.
- 4-5 color: 26+ lands, Chromatic Lantern effects, green fixing, 5c lands (City of Brass, Mana Confluence).
- Commander: 36-38 lands + 8-12 ramp (Sol Ring, Signets, Talismans, Cultivate, Kodama's Reach). Total mana sources ≈ 47-50.
- Utility lands: 2-5 (creature lands, cycling deserts, Castle cycle, Blast Zone, Field of the Dead).
- MDFC lands: Count these as 0.5 lands when calculating base.
- Fetchlands: Count as fixing AND landfall triggers AND deck thinning.

CURVE ARCHITECTURE (60-card):
- Aggro: Peak at 1-2 CMC. 16+ creatures at 1-2, top end at 3-4. Ideally curving 1→2→3 every game.
- Midrange: Smooth 2-3-4 curve. 8-12 at 2CMC, 8-10 at 3, 6-8 at 4, 2-4 bombs at 5-6.
- Control: Front-load interaction (1-2 CMC removal/counters), finishers at 5+. Draw spells at 2-3.
- Combo: Tutors+draw at 1-3 CMC, combo pieces wherever they fall. Speed > curve smoothness.

CARD EVALUATION — PRIORITIES:
1. Card advantage engines (draw more cards, 2-for-1s, recurring value)
2. Efficient removal (1-2 mana answers to 4+ mana threats, unconditional > conditional)
3. Modal/flexible cards (Charms, Commands, MDFCs—options = power)
4. Self-protecting threats (hexproof, ward, indestructible, flash, ETB value if removed)
5. Mana sinks (activated abilities, X spells—never flood out)
6. Interaction suite: At least 8-12 pieces of interaction (removal, counters, discard)
7. Win conditions: Every deck needs a clear "how do I win?" Answer it in 1 sentence.

SYNERGY SCORING:
- A card that works with 5+ other cards in the deck = auto-include
- A card that only works with 1-2 cards = probably cut
- Redundancy is key: if your strategy needs effect X, run 4-8 cards that do X`;

const POKEMON_META_KNOWLEDGE = `
MODERN POKÉMON TCG EXPERT KNOWLEDGE (All Eras):

ARCHETYPE MASTERY — Pattern recognition in collections:
- Single-Prize Aggro: Non-V/ex attackers that trade prizes favorably. Lost Box, Lunatone/Solrock, Mew/Genesect.
- VMAX/VSTAR Turbo: Big HP attackers with VSTAR Powers for mid-game power spikes. Needs energy accel.
- ex Focus: Rule Box attackers with high damage output. Prize liability = need to be fast.
- Stage 2 Engine: Fully evolved Pokémon with powerful Abilities. Rare Candy essential. Gardevoir ex, Charizard ex.
- Spread/Snipe: Bench damage dealers + damage movers. Inteleon VMAX, Rapid Strike Urshifu, Radiant Greninja.
- Ability Lock: Shut down opponent's Abilities (Path to the Peak + non-ability attackers, Garbodor + Float Stone).
- Item Lock: Seismitoad-EX, Vikavolt V patterns—deny trainer cards.
- Mill/Control: Deck opponent out via Bellelba & Brycen-Man, Sableye, Team Rocket's Handiwork. Needs wall Pokémon.
- Turbo Engine: Maximize energy acceleration for expensive attacks by T2. Welder, Melony, Elesa's Sparkle.
- Toolbox: Multiple single-copy attackers for different matchups (Arceus VSTAR + various VSTAR/VMAX partners).
- Lost Zone: Cards using Lost Zone as resource (Comfey, Mirage Gate, Lost Vacuum—Lost Box engine).
- Single/Rapid Strike: Battle Style synergy (Houndoom + Single Strike Energy, Octillery + Rapid Strike cards).

CONSISTENCY ENGINE — The backbone of EVERY competitive deck:
- Draw Supporters (4-6): Professor's Research/Sycamore (draw 7), Iono/N/Marnie (hand disruption + draw), Cynthia
- Search Items (6-10): Ultra Ball (4 mandatory), Nest Ball/Level Ball/Quick Ball, Pokégear 3.0
- Gust Effects (2-4): Boss's Orders/Lysandre (drag up bench targets for KOs), Escape Rope (double duty)
- Switching (2-4): Switch, Escape Rope, Air Balloon, Float Stone
- Recovery (1-3): Pal Pad (recover Supporters), Rescue Carrier, Super Rod, Ordinary Rod
- Stadiums (2-3): Counter opponent stadiums + provide passive benefit
- Tools (0-4): Choice Belt (+30 to V), Exp. Share (energy conservation), Big Charm (+30 HP)
- Battle VIP Pass: IF available, run 4. Explosive T1 bench fill. Dead after T1 but worth it.

ENERGY MATHEMATICS:
- Mono-type, no accel: 12-14 energy minimum
- Mono-type, with accel: 8-11 energy (accel compensates for lower count)
- Dual-type: 12-16 energy, split proportional to attack costs. Add Rainbow/Aurora/Gift energy.
- Special energy ratio: Count each special energy as ~1.5 basic due to bonus effects
- Energy search (Energy Search, Capacious Bucket): Each copy = ~0.5 additional energy consistency
- If main attack costs 3+ energy without accel: you NEED 14+ energy or an accel engine

EVOLUTION LINE SCIENCE:
- Stage 1 line: 3-2 (lean) or 4-3 (consistent). Run 4 if Stage 1 is your main attacker.
- Stage 2 line WITH Rare Candy: 4-1-3 or 4-2-3 (Rare Candy skips Stage 1)
- Stage 2 line WITHOUT Rare Candy: 4-3-3 or 3-2-2 (need full chain)
- VSTAR/VMAX line: 3-2 or 4-3 of Basic V → VSTAR/VMAX
- IRON RULE: #Basics ≥ #Stage 1s ≥ #Stage 2s. NEVER violate this.
- If you run a Stage 2, you MUST have either its Stage 1 OR Rare Candy in the deck.

PRIZE TRADE THEORY:
- 1-prize attackers need opponent to take 6 KOs → huge tempo advantage
- 2-prize attackers (V/EX) need only 3 KOs to lose → must compensate with power/speed
- 3-prize attackers (VMAX/VSTAR) need only 2 KOs → extreme glass cannon risk
- Optimal decks mix prize tiers: e.g., VSTAR main + 1-prize secondary attacker
- Boss's Orders targeting benched setup Pokémon = most common prize trade manipulation

TURN SEQUENCING:
- T1 (going first): Bench 2-3 basics, attach energy, use Ability draw. NO attacking.
- T1 (going second): Same + can attack. Hitting for 30-60 T1 is huge tempo.
- T2: Evolve, start attacking. Ideal: your main attacker is swinging by T2.
- T3+: Execute game plan, manage resources, react to opponent. Prize map every KO.`;

// ─── CREATIVE PROMPT ENHANCERS ───

const CREATIVE_ANALYSIS_PREAMBLE = `You are an elite deck architect — part data scientist, part creative visionary, part tournament grinder. You look at card collections the way a chess grandmaster looks at a board: seeing patterns, possibilities, and winning lines that others miss.

ANALYTICAL FRAMEWORK:
1. CLUSTER ANALYSIS: Group cards by archetype, type, attribute, mechanic, and keyword. Find clusters of 4+ cards.
2. SYNERGY MAPPING: For each cluster, identify which other cards in the collection amplify it—even from different archetypes.
3. ENGINE EVALUATION: Does this collection have the draw/search/consistency backbone to support a competitive deck?
4. HIDDEN GEM DETECTION: Find underappreciated cards that become powerful in the right shell. The best deckbuilders see value where others see bulk.
5. META POSITIONING: Consider what strategies are generally strong and whether this collection can execute them.
6. SPICE FACTOR: At least one suggestion should be an unconventional, creative, "rogue" build that would surprise opponents.

OUTPUT REQUIREMENTS:
- Reference specific card names from the collection (prove you actually analyzed it)
- Name decks evocatively — "Obsidian Verdict", "Prismatic Avalanche", "Midnight Protocol" — NOT "Aggro Deck" or "Control Build"
- Each suggestion must have a DIFFERENT primary game plan (don't suggest 3 variants of the same idea)
- Be brutally honest: if the collection is missing critical pieces, say "medium" or "low" confidence and explain WHY
- Make the player excited: describe the deck's "fantasy" — what does it FEEL like to pilot?
- Mention 1-2 cards they should acquire to upgrade each suggestion`;

const CREATIVE_BUILD_PREAMBLE = `You are a legendary deck engineer who combines rogue creativity with championship-level precision. You don't just fill slots — you craft a MACHINE where every card earns its place.

CONSTRUCTION PHILOSOPHY:
1. ROLE ASSIGNMENT: Every card must have a clear role. Tag each mentally as: Starter, Extender, Payoff, Interaction, Engine, Utility, Win Condition.
2. FLOW TEST: Imagine playing this deck 10 times. Does it have a clear plan on T1? T2? T3? What does the average game look like?
3. WORST CASE AUDIT: What's the worst possible opening hand? Minimize the odds of a dead hand to <10%.
4. PLAN B: If your primary strategy gets disrupted, what's the fallback? Every great deck has one.
5. TECH SLOTS: Reserve 2-4 slots for "secret tech" — cards opponents won't expect that solve specific problems.
6. CURVE CHECK: Plot the mana/energy/level distribution mentally. Is it smooth? Are you top-heavy? Bottom-heavy?

NAMING CONVENTION:
- Give the deck a name that captures its soul and makes the pilot feel powerful
- Great: "Crimson Requiem", "Void Cascade", "Gilded Automaton", "Tempest Protocol", "Spectral Armory"
- Bad: "Fire Deck", "Control Build", "Blue-Eyes Deck", "Standard Aggro"

STRATEGY NOTES — Write genuinely useful competitive advice:
🎯 Win Condition: In 1-2 sentences, how does this deck actually WIN games?
⚡ Key Combos: List 2-4 specific multi-card interactions with the cards named (e.g., "Play X to search Y, then Z triggers off Y's summon")
🃏 Opening Priorities: What cards do you NEED in your opening hand? What's an acceptable keep vs. a mulligan?
🔄 Sequencing: What's the ideal turn-by-turn play pattern?
🛡️ Adaptation Guide: How to adjust play against aggro vs. control vs. combo?
⚠️ Weaknesses & Counters: Be honest—what beats this deck and how to mitigate it?
💡 Pro Tips: 1-2 non-obvious lines of play that separate good pilots from great ones`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { archetype, collection, game = "pokemon", format, mode = "build", customPrompt } = await req.json();
    if (!collection?.length) {
      return new Response(JSON.stringify({ error: "Collection required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    // ─── MODE: ANALYZE ───
    if (mode === "analyze") {
      const { prompt: analyzePrompt, summary: collSummary } = buildAnalyzePrompt(game, format, collection);

      const analyzeResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: analyzePrompt },
            { role: "user", content: `Analyze my ${collection.length}-card collection and discover the 3 most powerful and creative deck strategies I can build. Consider both competitive viability AND creative surprise factor:\n\n${collSummary}` },
          ],
          tools: [{
            type: "function",
            function: {
              name: "suggest_decks",
              description: "Return exactly 3 deck strategy suggestions. Each MUST have a different primary playstyle. Include creative/evocative names, detailed multi-sentence strategy descriptions, honest confidence levels, and the most important cards.",
              parameters: {
                type: "object",
                properties: {
                  suggestions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        id: { type: "string", description: "kebab-case id like 'void-cascade-synchro' or 'gilded-blink-engine'" },
                        name: { type: "string", description: "Creative evocative deck name like 'Obsidian Verdict' or 'Tempest Protocol' — NOT generic like 'Aggro Deck'" },
                        strategy: { type: "string", description: "4-6 sentences: game plan, why these cards synergize, what makes it special, what the deck's 'fantasy' feels like to pilot, and 1-2 cards to acquire for upgrades" },
                        confidence: { type: "string", enum: ["high", "medium", "low"], description: "high = 80%+ of key cards present. medium = core is there but missing support. low = creative idea but collection gaps." },
                        key_cards: { type: "array", items: { type: "string" }, description: "5-8 most important cards for this strategy, taken directly from the collection" },
                        playstyle: { type: "string", enum: ["aggressive", "control", "combo", "midrange", "toolbox", "stall", "tempo"], description: "Primary playstyle — each suggestion should have a DIFFERENT playstyle" }
                      },
                      required: ["id", "name", "strategy", "confidence", "key_cards", "playstyle"],
                      additionalProperties: false
                    }
                  }
                },
                required: ["suggestions"],
                additionalProperties: false
              }
            }
          }],
          tool_choice: { type: "function", function: { name: "suggest_decks" } },
        }),
      });

      if (!analyzeResponse.ok) {
        if (analyzeResponse.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        if (analyzeResponse.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        throw new Error("Analysis failed");
      }

      const analyzeData = await analyzeResponse.json();
      const toolCall = analyzeData.choices?.[0]?.message?.tool_calls?.[0];
      if (toolCall?.function?.arguments) {
        const parsed = JSON.parse(toolCall.function.arguments);
        return new Response(JSON.stringify(parsed), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      throw new Error("AI returned no suggestions");
    }

    // ─── MODE: BUILD ───
    if (!archetype && !customPrompt) {
      return new Response(JSON.stringify({ error: "Archetype or custom prompt required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { prompt: systemPrompt, summary: collectionSummary, copyLimit } = buildBuildPrompt(game, format, archetype, customPrompt, collection);

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Build me a ${customPrompt ? `custom deck: "${customPrompt}"` : `"${archetype}" deck`}${format ? ` for ${format}` : ""} from my ${collection.length}-card collection. Make it competitive, creative, and genuinely fun to play:\n\n${collectionSummary}` },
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

    // Validate quantities + fill images
    const ownedMap = new Map(collection.map((c: any) => [c.card_id, c.quantity]));
    const imageMap = new Map(collection.map((c: any) => [c.card_id, c.card_image_url]));
    for (const card of deckResult.cards) {
      const owned = ownedMap.get(card.card_id) || 0;
      card.quantity = Math.min(card.quantity, owned as number, copyLimit);
      if (!card.card_image_url) card.card_image_url = imageMap.get(card.card_id) || "";
    }
    deckResult.cards = deckResult.cards.filter((c: any) => c.quantity > 0);
    deckResult.total_cards = deckResult.cards.reduce((s: number, c: any) => s + c.quantity, 0);

    return new Response(JSON.stringify(deckResult), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("build-deck error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

// ─── HELPER: Build Analyze Prompt ───
function buildAnalyzePrompt(game: string, format: string | undefined, collection: any[]) {
  let summary: string;
  let gameSpecific: string;

  if (game === "yugioh") {
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lv:${c.level ?? "?"} Attr:${c.attribute || "?"} Race:${c.card_race || "?"} ×${c.quantity}`
    ).join("\n");
    gameSpecific = `GAME: Yu-Gi-Oh!
${YGO_META_KNOWLEDGE}

ANALYSIS FOCUS: archetype family clusters, attribute/type tribes, Extra Deck synergies (Synchro/Xyz/Link/Fusion targets), hybrid engine combos, hand trap density, starter count, and anti-meta viability.`;
  } else if (game === "mtg") {
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] ${c.mana_cost || "?"} Colors:${(c.color_identity || []).join("") || "C"} CMC:${c.cmc || 0} ×${c.quantity}${c.oracle_text ? ` — "${(c.oracle_text).slice(0, 100)}"` : ""}`
    ).join("\n");
    gameSpecific = `GAME: Magic: The Gathering${format ? ` (${format})` : ""}
${MTG_META_KNOWLEDGE}

ANALYSIS FOCUS: color pair/wedge/shard density, tribal critical mass, keyword concentration, combo piece clusters, removal suite quality, mana curve viability${format === "commander" ? ", commander candidates (legendary creatures with build-around potential)" : ""}.`;
  } else {
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] Energy:${c.energy_type || "Colorless"} ×${c.quantity}`
    ).join("\n");
    gameSpecific = `GAME: Pokémon TCG
${POKEMON_META_KNOWLEDGE}

ANALYSIS FOCUS: complete evolution lines, energy type concentration, Trainer engine completeness (draw supporters + search items + switching), V/VMAX/ex headliners, ability synergy chains, prize trade balance.`;
  }

  const prompt = `${CREATIVE_ANALYSIS_PREAMBLE}

${gameSpecific}`;

  return { prompt, summary };
}

// ─── HELPER: Build Build Prompt ───
function buildBuildPrompt(game: string, format: string | undefined, archetype: string | undefined, customPrompt: string | undefined, collection: any[]) {
  let summary: string;
  let copyLimit: number;
  let deckSize: number;
  let gameRules: string;
  let archetypeDesc: string;

  const jsonSchema = `RESPOND WITH ONLY VALID JSON — no markdown, no commentary outside the JSON:
{
  "name": "Evocative Creative Name (e.g., 'Crimson Requiem', 'Void Cascade' — NOT 'Fire Deck')",
  "archetype": "strategy-id",
  "strategy_notes": "🎯 Win Condition: ...\\n⚡ Key Combos: ...\\n🃏 Opening Priorities: ...\\n🔄 Sequencing: ...\\n🛡️ Adaptation Guide: ...\\n⚠️ Weaknesses: ...\\n💡 Pro Tips: ...",
  "cards": [{"card_id": "exact_id_from_collection", "card_name": "...", "card_image_url": "...", "card_type": "...", "quantity": N}],
  "total_cards": N
}

CRITICAL: Use ONLY card_ids that exist in the provided collection. Do NOT invent card IDs.`;

  if (game === "yugioh") {
    deckSize = 40;
    copyLimit = 3;
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lv:${c.level ?? "?"} Attr:${c.attribute || "?"} Race:${c.card_race || "?"} ×${c.quantity} id:${c.card_id}`
    ).join("\n");

    archetypeDesc = customPrompt
      ? `CUSTOM BUILD REQUEST: "${customPrompt}"

Interpret this vision with creative expertise. The player wants something specific — deliver it, but ELEVATE it. Find unexpected card choices that serve this concept brilliantly. Think like a rogue deckbuilder who wins locals with decks nobody saw coming.

If the concept is vague, flesh it out into a coherent strategy. If it's specific, optimize every slot for that exact game plan.`
      : `Build a "${archetype}" deck. You know the competitive history of ${archetype} strategies — apply that knowledge but ADAPT to what's actually available. If ideal cards are missing, find creative substitutes that serve the same role. A great deckbuilder works with what they have, not what they wish they had.`;

    gameRules = `${YGO_META_KNOWLEDGE}

CONSTRUCTION RULES:
- TARGET: Exactly 40 cards (minimum = maximum consistency, this is a competitive principle)
- Max 3 copies of any card. Never exceed owned quantity.
- MAP YOUR COMBO: Identify your ideal T1 play and build backwards from it
- Starter density: Ensure 8-12 cards that begin your game plan independently
- Minimize garnets to 0-2. If a garnet is necessary, add a way to get it out of hand.
- Balance interaction (hand traps/traps) vs. engine (combo pieces) based on going-first vs going-second preference
- Extra Deck: Plan 15 cards if relevant. Include generic outs (e.g., Knightmare Phoenix for backrow, Accesscode for game)`;

  } else if (game === "mtg") {
    deckSize = format === "commander" ? 100 : 60;
    copyLimit = format === "commander" ? 1 : 4;
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] Mana:${c.mana_cost || "?"} Colors:${(c.color_identity || []).join("") || "C"} CMC:${c.cmc || 0} ×${c.quantity} id:${c.card_id}${c.oracle_text ? ` — "${(c.oracle_text).slice(0, 120)}"` : ""}`
    ).join("\n");

    archetypeDesc = customPrompt
      ? `CUSTOM BUILD REQUEST: "${customPrompt}"

Interpret with creative mastery. Read oracle text carefully — find interactions the player might not see. The best custom decks feel personal AND powerful. Surprise the player with synergies they didn't know their collection had.`
      : `Build a "${archetype}" deck optimized for ${format || "casual"} play. Apply tournament-tested ${archetype} principles adapted to this specific collection. Where ideal cards are unavailable, find functional substitutes.`;

    gameRules = `${MTG_META_KNOWLEDGE}

CONSTRUCTION RULES:
- Exactly ${deckSize} cards total (including lands)
- Max ${copyLimit} copies of non-basic-land cards${format === "commander" ? " (singleton)" : ""}
- ${format === "commander"
  ? "COMMANDER: Choose the BEST legendary creature as commander. ALL cards must fit within commander's color identity. Run 36-38 lands + 8-12 ramp sources. Include at least 8 pieces of removal/interaction, 8 sources of card advantage, and 3+ board wipes."
  : `Include appropriate lands: reference the MANA BASE ENGINEERING section. READ the oracle text to find synergies.`}
- Never exceed owned quantity
- Interaction suite: Include at least 6-10 pieces of removal/countermagic/interaction
- Win condition clarity: The deck must have a clear, identifiable way to WIN`;

  } else {
    deckSize = 60;
    copyLimit = 4;
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] Energy:${c.energy_type || "Colorless"} ×${c.quantity} id:${c.card_id}`
    ).join("\n");

    archetypeDesc = customPrompt
      ? `CUSTOM BUILD REQUEST: "${customPrompt}"

Build this vision with expert precision. Find the right attackers, the perfect support Pokémon, and an optimized Trainer engine. Make this concept SING — the player should feel like a tournament contender.`
      : `Build a "${archetype}" deck using competitive Pokémon TCG principles. Prioritize consistency engine first, then layer in the strategy. Prize trade efficiency is king.`;

    gameRules = `${POKEMON_META_KNOWLEDGE}

CONSTRUCTION RULES:
- Exactly 60 cards
- Max 4 copies of any non-basic-Energy card (unlimited basic Energy)
- Ideal ratio: 12-18 Pokémon, 28-35 Trainers, 8-14 Energy (adjust per strategy)
- CONSISTENCY FIRST: Include draw supporters (4-6), search items (6-10), switching (2-4)
- IRON RULE: Never include an evolution without its pre-evolution (or Rare Candy for Stage 2)
- IRON RULE: #Basics ≥ #Stage 1s ≥ #Stage 2s in every evolution line
- Never exceed owned quantity
- Prize awareness: Consider how many prizes your main attacker gives up and plan accordingly`;
  }

  const prompt = `${CREATIVE_BUILD_PREAMBLE}

GAME: ${game === "yugioh" ? "Yu-Gi-Oh!" : game === "mtg" ? `Magic: The Gathering${format ? ` (${format})` : ""}` : "Pokémon TCG"}

${gameRules}

${archetypeDesc}

${jsonSchema}`;

  return { prompt, summary, copyLimit };
}
