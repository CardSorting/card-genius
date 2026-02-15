import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// ─── GAME-SPECIFIC META KNOWLEDGE ───

const YGO_META_KNOWLEDGE = `
MODERN YU-GI-OH! GRANDMASTER KNOWLEDGE (All Eras — Goat Format to Master Duel):

CARD ROLE TAXONOMY — Classify EVERY card before building:
- STARTER (Priority 1): Cards that BEGIN your combo with ZERO other cards needed. 1-card starters are gold. Normal Summon starters are acceptable (1-2 max since you only get 1 Normal Summon). Special Summon starters are premium.
- EXTENDER (Priority 2): Cards that CONTINUE a combo after the starter resolves. They must Special Summon themselves OR generate field presence. Dead without a starter — so ratio matters.
- PAYOFF (Priority 3): Boss monsters, negation boards, win conditions. Useless without starters+extenders reaching them. Don't overload.
- INTERACTION (Priority 4): Hand traps (Ash Blossom, Maxx "C", Nibiru, Effect Veiler, Infinite Impermanence, Ghost Ogre, Droll & Lock Bird, D.D. Crow, Ghost Belle, Called by the Grave). Trap cards (Solemn Judgment, Torrential Tribute, Compulsory Evacuation Device). Board breakers (Raigeki, Dark Ruler No More, Forbidden Droplet, Lightning Storm, Evenly Matched).
- UTILITY (Priority 5): Searchers (ROTA, E-Emergency Call, Fossil Dig), draw cards (Pot of Desires, Pot of Prosperity, Upstart Goblin, Allure of Darkness, Into the Void), recursion (Monster Reborn, Called by the Grave doing double duty).
- GARNET (AVOID): Cards that MUST be in deck but are unplayable if drawn. Max 2. Each garnet = ~5% chance of a bricked hand. If you have 3+ garnets, redesign the engine.

ENGINE LAYERING — The architecture of modern YGO:
Layer 1: Primary Archetype Core (12-18 cards) — the named archetype family: monsters + in-archetype spells/traps
Layer 2: Satellite Engine (3-6 cards) — a small package that synergizes (e.g., Branded Fusion + Fallen of Albaz in a non-Branded deck, Adventurer Token package, P.U.N.K. engine, Danger! monsters for link climbing, Kashtira tech)
Layer 3: Generic Staples (6-12 cards) — hand traps + board breakers. Format-dependent but always present.
Layer 4: Extra Deck Toolbox (15 cards) — PLAN every slot:
  * Main combo line: 3-5 ED monsters you summon every game
  * Generic utility: Accesscode Talker, Knightmare Unicorn, I:P Masquerena, S:P Little Knight
  * Matchup answers: Kaijus targets, specific removal tools
  * Recovery plays: Xyz/Link monsters that rebuild advantage after being broken

COMBO FLOWCHART MAPPING:
For every potential deck, mentally trace:
1. "I open [Starter X]. I Normal/Special Summon it. Effect resolves → searches/summons [Card Y]."
2. "[Card Y] on field. Its effect → brings out [Card Z] from deck/hand/GY."
3. "With [Y] + [Z] on field, I can → [Synchro/Xyz/Link/Fusion Summon] into [Boss Monster]."
4. "End board: [Boss 1] (negate) + [Boss 2] (destruction protection) + [set backrow]."
5. "If opponent Ash Blossoms my starter → Plan B: [Alternative starter] → [Simplified end board]."
If you can't trace this for 8+ opening cards, the deck lacks starters.

RATIO SCIENCE — 40-CARD DISCIPLINE:
- 40 cards. ALWAYS. Every card above 40 reduces your probability of opening any specific card by ~2.5%.
  * Opening a specific 3-of in 5 cards: 33.8% at 40 cards vs 28.2% at 48 cards
  * Opening at least 1 of your 10 starters in 5 cards: 80.3% at 40 vs 70.1% at 48
- Starter density: 8-12 cards. At 10 starters in 40 cards, you see at least 1 in opening hand 80.3% of the time.
- Extender density: 4-8. You need 1-2 per game, not more.
- Hand trap density: Going first 3-6, going second 6-12. Adjust per expected format.
- Normal Summon slots: 2-3 MAX. You only get one Normal Summon. Multiple NS-reliant cards conflict.
- Garnets: 0-2. Each garnet is a ~12.5% chance of appearing in a 5-card hand at 1 copy in 40.

ADVANCED DECKBUILDING CONCEPTS:
- Ceiling vs Floor Analysis: A deck's FLOOR (worst opening hand) matters more than its CEILING (best hand). Consistently good > occasionally godlike.
- Choke Point Awareness: Identify where 1 negate kills your combo. If Ash Blossom on your only starter = pass turn, you need more starters or Called by the Grave.
- Card Economy: +1, +0, -1 math. Every card should generate +0 or better. Cards that go -1 need extraordinary payoff.
- Resource Loops: Can the deck recur its combo pieces? If yes → grind game viable. If no → must win fast.
- Side Deck Thinking: Even in main deck building, consider what your deck naturally beats and naturally loses to.

ARCHETYPE FUSION THEORY — The mark of a creative deckbuilder:
When the collection doesn't have enough cards for a pure archetype, FUSE partial archetypes:
- Identify the FUNCTIONAL OVERLAP between two incomplete archetypes. Do they share a summoning mechanic (Xyz rank, Link rating, Synchro level)? An attribute? A type?
- The fusion works ONLY if the two halves share at least ONE access point (a card that can search/summon from both halves).
- Example: Incomplete HERO package + incomplete Warrior package → "Valor Engine" using ROTA-accessible warriors with HERO extenders for Link climbing.
- Example: Partial Branded engine + any Fusion-compatible archetype → Branded Fusion sends Fallen of Albaz as generic Fusion material.
- ANTI-PATTERN: Don't fuse archetypes that compete for the same resource (both need Normal Summon, both need the same Extra Deck slots).

SIGNATURE PLAY — Every deck needs ONE memorable defining moment:
- The play that makes opponents say "wait, WHAT?" 
- It should be achievable in 40%+ of games (not a 1-in-100 dream scenario).
- Name it in strategy notes. Example: "The Phantom Drop: Normal Summon [A], search [B], activate [B] to send [C] from deck, [C] triggers in GY to summon [D], overlay [A]+[D] for Rank 4 with full material."`;

const MTG_META_KNOWLEDGE = `
MAGIC: THE GATHERING GRANDMASTER KNOWLEDGE (All Formats):

STRATEGIC IDENTITY — Answer before touching a single card:
1. HOW does this deck WIN? (Combat damage race, infinite combo, alternative win con like mill/poison, overwhelming card advantage, commander damage)
2. By what TURN does it need to win or establish control? (Aggro: T4-5, Midrange: T5-8, Combo: T3-5, Control: T8+)
3. What is the deck's UNFAIR angle? (Every competitive deck cheats on something: mana, cards, tempo, or rules)

ARCHETYPE DEEP TAXONOMY:
AGGRO (Kill before they stabilize):
- Red Deck Wins / Burn: 12+ cheap creatures + 8+ burn spells. Redundancy > individual power. Ideal curve peaks at 2 CMC. 20 lands.
- White Weenie / Soldiers: Anthem effects (Thalia's Lieutenant, Benalish Marshal) + efficient 1-2 drops + protection (Brave the Elements). 20-22 lands.
- Infect: 12 infect creatures + 16 pump spells + 4 protection. All-in glass cannon — kills T2-3 or loses.
- Prowess / Blitz: Monastery Swiftspear + cantrip chains. Each spell = +1/+1 and a card. Explosive burst turns.
- Death's Shadow: Self-damage (shocklands, fetch, Thoughtseize) powers undercosted threats. High-skill, high-reward.
MIDRANGE (Outvalue everyone):
- Jund / BG Rock: Thoughtseize + Fatal Push + Tarmogoyf/Ragavan. 1-for-1 trade then slam a resilient threat.
- Blink / Flicker: ETB abuse engines (Restoration Angel, Ephemerate, Panharmonicon, Thassa). Value grows exponentially each blink.
- Landfall: Fetch lands = double triggers. Omnath, Lotus Cobra, Scute Swarm. Ramp IS your payoff.
- +1/+1 Counters: Hardened Scales + Walking Ballista + Ozolith. Scales multiplicatively each turn.
- Energy / Food: Aetherworks Marvel, Trail of Crumbs — alternative resource systems that dodge normal interaction.
CONTROL (Deny everything, win eventually):
- Draw-Go: 0-2 creatures, 12+ instants, 8+ counterspells. Hold up mana every turn. Win with Celestial Colonnade or Shark Typhoon.
- Tap-Out Control: Planeswalkers (T3feri, Narset, Jace) + sorcery-speed wipes + card draw. Proactive.
- Prison / Stax: Thalia + Sphere of Resistance + Ghostly Prison + Ensnaring Bridge. Make opponents unable to play Magic.
- Lantern Control: Lantern of Insight + mill rocks = control opponent's draw step. Psychological warfare.
COMBO (Assemble pieces, win on the spot):
- Infinite Combo: Splinter Twin, Kiki-Jiki + Pestermite, Heliod + Walking Ballista. Tutors + protection.
- Storm: Ritual effects → cantrip chain → Grapeshot/Tendrils for lethal. Requires meticulous sequencing.
- Reanimator: Discard/mill Griselbrand → Reanimate T1-2. Speed + backup plans.
- Aristocrats: Sac outlet + death trigger (Blood Artist) + token maker = drain loop. Resilient combo.
SYNERGY-DRIVEN:
- Tribal: 12+ creatures sharing a type + lords + tribal support (Cavern of Souls, Aether Vial). Elves, Goblins, Merfolk, Humans, Spirits, Faeries.
- Enchantress: Sythis/Enchantress's Presence + enchantment density. Draw a card for each enchantment = absurd advantage.
- Artifacts: Urza, Emry, Thought Monitor, Nettlecyst. Affinity/metalcraft/improvise keywords.
- Graveyard: Delve, dredge, flashback, escape, reanimate, Delirium. GY is your second hand.
- Spellslinger: Young Pyromancer, Guttersnipe, Archmage Emeritus. Every instant/sorcery does double duty.
- Superfriends: 8+ planeswalkers + proliferate + Oath of Teferi/The Chain Veil. Ultimate-focused endgame.
- Voltron (Commander): Suit up 1 creature with equipment/auras → 21 commander damage kill.

MANA BASE ENGINEERING (Frank Karsten's Mathematics):
Color Source Requirements (to cast on curve with 90%+ reliability):
  * 1 colored pip (1U), cast T2: 14 blue sources
  * 1 colored pip, cast T3: 12 sources
  * 2 same pips (UU), cast T2: 20 sources
  * 2 same pips (UU), cast T3: 18 sources
  * 3 same pips (UUU): 23 sources
  * Mixed pips (UB): 14 of each
Land Count by Strategy:
  * Aggro: 20-22 (low curve, max threats per slot)
  * Tempo: 21-23 (need to hold up interaction mana)
  * Midrange: 23-25 (curve to 4-5 CMC)
  * Control: 25-27 (must hit land drops through T6+)
  * Commander: 36-38 (100-card deck, need consistent drops)
Land Quality Hierarchy: Fetchlands > Shocklands > Fast lands > Check lands > Pain lands > Tap lands
  * Fetch+Shock = untapped any-color fixing + landfall + GY fuel
  * Triomes: 3 colors + cycling = premium but enters tapped
  * Utility lands (creature lands, cycling, modal): Count as ~0.5 spells. Run 2-5.

CURVE ARCHITECTURE (spells only, not counting lands):
- Aggro: 8+ 1-drops, 8+ 2-drops, 4-6 3-drops, 2-4 4-drops. Sharp left-skew.
- Midrange: 4-6 2-drops, 6-8 3-drops, 6-8 4-drops, 2-4 5-6 drops. Bell curve peaking at 3.
- Control: 8-12 cheap interaction (1-2 CMC), 4-6 card draw (2-4 CMC), 2-4 finishers (5+). Bimodal.
- Commander: 8-12 ramp (1-3 CMC), smooth curve up to commander CMC, 3-5 bombs above commander cost.

INTERACTION SUITE — Non-negotiable in competitive play:
- Minimum 8-12 interactive spells in ANY competitive deck
- Hierarchy: Unconditional > Conditional (Swords to Plowshares > Condemn)
- Modal spells count double (Kolaghan's Command, Cryptic Command = removal + advantage)
- Board wipes: 2-4 in control, 0-2 in midrange, 0 in aggro
- Commander: 8+ targeted removal, 3-5 board wipes, 2-4 counterspells minimum

SYNERGY EVALUATION:
- Card synergizes with 5+ others = auto-include (high connectivity)
- Card synergizes with 2-4 others = include if individually playable
- Card synergizes with 0-1 others = cut unless it's premium removal/draw
- Redundancy principle: 4 copies of Effect X > 2 copies of X + 2 copies of similar-but-worse Y

ORACLE TEXT DEEP READING — The secret weapon of elite deckbuilders:
Most players skim card names and stats. You must READ EVERY WORD of oracle text and identify:
- Triggered abilities that chain with other cards ("whenever" / "when" / "at the beginning of")
- Replacement effects that break symmetry ("instead" / "if X would Y, Z instead")
- Hidden tutors: cards that put things from library to hand/battlefield/graveyard
- Type-line exploitation: "Artifact creature" counts for both artifact synergy AND creature synergy
- "Nontoken" vs "token" distinctions that enable or prevent combos
- "Each" vs "target" — "each opponent" dodges hexproof; "each creature you control" scales with board width
- Activated abilities that don't require tapping (repeatable within a turn)
- Cards with flash or instant speed that enable reactive play patterns

ARCHETYPE FUSION — When pure archetypes aren't available:
- TWO-THIRDS RULE: If you have ~60% of an archetype's ideal cards, it's fusible with a complementary strategy
- The fusion needs a MECHANICAL BRIDGE — a shared mechanic, creature type, keyword, or mana cost that lets both halves flow into each other
- Example: Partial Aristocrats (sac outlets but few death triggers) + Partial Tokens (token makers but no payoffs) = complete engine where tokens feed sac outlets
- Example: Partial Enchantress (3 enchantresses, few enchantments) + Partial Aura Voltron (auras but weak enchantress support) = "Constellation Blade" hybrid
- ANTI-PATTERN: Don't fuse strategies that want opposite game speeds (aggro + control = neither)`;

const POKEMON_META_KNOWLEDGE = `
POKÉMON TCG GRANDMASTER KNOWLEDGE (All Eras — Base Set to modern):

DECK IDENTITY — 3 questions before building:
1. WHO is my main attacker? (The Pokémon that deals the most efficient damage for its energy cost and prize value)
2. HOW fast can I start attacking? (T2 attack = competitive. T3 = needs stall/disruption to compensate. T4+ = unacceptable)
3. WHAT supports the attacker? (Energy acceleration, draw engine, bench support abilities, pivot/switching options)

ARCHETYPE CLASSIFICATION — Think in strategic archetypes, not just types:
TURBO (Maximize speed to power up 1 dominant attacker):
- VSTAR/ex Turbo: Dedicate 70% of deck to powering up a single boss attacker ASAP. Melony, Welder, Raihan, etc.
- Lost Zone Turbo: Comfey + Colress's Experiment + Mirage Gate → attach 2 energy from Lost Zone by T2-3. Self-contained engine.
- Dark Patch / Aqua Patch variants: 1-energy acceleration from discard. Requires intentional discard outlets.
CONTROL (Deny opponent's strategy):
- Hand Disruption: Iono / N / Marnie at critical moments (opponent at 2-3 prizes = hand to 2-3 cards). Crippling.
- Ability Lock: Path to the Peak + non-Ability attackers. Shuts down ~60% of modern decks.
- Item Lock: Seismitoad-EX, Vileplume AOR, Vikavolt V. Most decks run 25+ Items — lock = paralysis.
- Stall/Wall: Snorlax stall, Wailord walls + Max Potion + healing. Run opponent out of resources.
AGGRO (Prize race — take prizes faster than opponent):
- Single-Prize Swarm: 1-prize attackers that trade favorably. Opponent needs 6 KOs vs your 3. Lost Box, Lunatone/Solrock.
- Spread/Snipe: Bench damage (Inteleon, Rapid Strike Urshifu, Radiant Greninja). Soften then sweep.
- OHKO Glass Cannon: Maximize damage to 1-shot anything. Choice Belt + full energy + damage boosters.
TOOLBOX (Adaptable multi-strategy):
- Arceus VSTAR + Partners: Trinity Charge → power up any partner V/VSTAR. Switch attackers per matchup.
- Stage 2 Toolbox: Rare Candy into diverse Stage 2s. Slower but covers more matchups.
- Bibarel/Pidgeot Engine: Draw + search abilities on bench = self-sustaining consistency.

CONSISTENCY ENGINE — THE FOUNDATION (build this FIRST, strategy second):
Draw Supporters (4-6 MANDATORY):
  * Professor's Research / Juniper / Sycamore: Draw 7 (discard hand). The most powerful draw in the game.
  * Iono / N / Marnie: Shuffle-draw based on prizes. Disruption + draw in 1 card.
  * Judge / Cynthia: Shuffle-draw to 4-6. Less explosive but keeps resources.
  * Boss's Orders / Lysandre (2-3): Gust a benched target for KO. This card wins games single-handedly.
Search Items (6-10 MANDATORY):
  * Ultra Ball (4 copies if legal — NON-NEGOTIABLE): Search any Pokémon. Discard 2 = fuel for recovery/abilities.
  * Nest Ball / Great Ball / Level Ball / Quick Ball / Hisuian Heavy Ball: Type/stage-specific search.
  * Battle VIP Pass (4 if available): Explosive T1 bench. Dead after T1 but the advantage is decisive.
Switching (2-4 MANDATORY):
  * Switch / Escape Rope / Float Stone / Air Balloon / Switch Cart: Getting stuck active = death.
  * Escape Rope is premium (switch + gust effect in 1 card).
Recovery (1-3):
  * Super Rod / Ordinary Rod: Shuffle Pokémon + Energy back. Insurance against prizes + discard.
  * Pal Pad: Recover Supporters. Critical in long games.
  * Rescue Carrier / Energy Retrieval: Situational but powerful.
Stadiums (2-3):
  * Counter opponent's stadiums (especially Path to the Peak which shuts off Abilities)
  * Provide benefit (Magma Basin = energy accel, Temple of Sinnoh = counter Special Energy)
  * 0 stadiums = you CANNOT remove Path to the Peak = auto-loss to ~30% of decks.

ENERGY MATHEMATICS — Get this wrong and the deck CANNOT function:
No acceleration engine:
  * 12-14 energy minimum. You attach 1/turn manually. Must draw energy naturally.
  * If main attack costs 3 energy, you need T1+T2+T3 attachments = 3 turns minimum.
With acceleration (Welder, Melony, Dark Patch, Magma Basin, Elesa's Sparkle):
  * 8-11 energy. Acceleration compensates for lower count.
  * Welder = attach 2 Fire from hand + draw 3. One of the best cards ever printed.
Dual/Multi-type decks:
  * 12-16 total. Split proportional to attack costs, not Pokémon count.
  * Aurora Energy / Rainbow Energy / Twin Energy / Double Turbo Energy: Flexible but come with drawbacks.
  * Each Energy Search card (Capacious Bucket, Energy Search) ≈ +0.5 effective energy count.
THE GOLDEN TEST: Simulate your ideal T1-T2-T3. Count energy attachments needed. If your energy count + acceleration can't achieve that line 70%+ of the time, add more energy.

EVOLUTION LINE INTEGRITY — IRON LAWS (violating these = deck literally cannot function):
Stage 1 lines:
  * 4-3 (main attacker/support): 4 Basics to maximize T1 bench, 3 Stage 1 is sufficient.
  * 3-2 (secondary/tech line): Leaner package, still functional.
  * NEVER 2-3 or 1-2 (more evolutions than basics = stranded evolutions in hand).
Stage 2 with Rare Candy:
  * 4-1-3 or 4-2-3: 4 Basics, 1-2 Stage 1 (backup if Candy is prized), 3 Stage 2. Run 3-4 Rare Candy.
  * Rare Candy skips Stage 1 entirely → fastest path to Stage 2.
Stage 2 without Rare Candy:
  * 4-3-3 or 3-2-2: Full evolution chain. Slower but more resilient to disruption.
V → VSTAR/VMAX lines:
  * 3-2 or 4-3: Always more basics than evolutions. Prizing 1 basic with a 2-count = disaster.
ABSOLUTE LAW: #Basics ≥ #Stage 1s ≥ #Stage 2s. NO EXCEPTIONS.
ABSOLUTE LAW: Never include a Stage 1/2 without its pre-evolution in the deck. Check every line.
ABSOLUTE LAW: Count total Pokémon that can be put on bench T1. Need 3+ different basics for a safe start.

PRIZE TRADE THEORY — The economics that determine who wins:
- 1-prize attackers: Opponent needs 6 KOs. If your 1-prizer hits for 120+ damage, this is incredible value.
- 2-prize (V/EX): Opponent needs 3 KOs. Must offer significantly higher HP/damage/abilities to justify.
- 3-prize (VMAX/VSTAR): Opponent needs 2 KOs. Extreme risk — must be game-warping to justify.
- OPTIMAL: Mix prize tiers (main VSTAR + 1-prize backup). Opponent can't optimize their KO math.
- Boss's Orders targeting a benched low-HP 2-prize Pokémon = most common prize manipulation play.
- PRIZE MAPPING: Before attacking, plan which Pokémon you'll KO to reach exactly 6 prizes most efficiently.

TURN SEQUENCING:
- T1 (going first): Bench 2-3 Basics, attach Energy to active/bench, use draw Abilities, play Supporters. NO ATTACKING.
- T1 (going second): Same + CAN attack. Even 30 damage T1 = significant tempo.
- T2: Evolve, start attacking with main attacker. If you can't threaten a KO by T2, you're losing the prize race.
- T3+: Execute strategy, manage resources, use Iono/N when opponent reaches 2-3 prizes for maximum disruption.

CROSS-TYPE SYNERGY — The Pokémon deckbuilder's creative edge:
- Support Pokémon don't need to match your attacker's type. A Colorless draw engine (Bibarel, Pidgeot) supports ANY attacker.
- Bench abilities are type-agnostic. A Water-type bench sitter with a healing ability works in a Fire deck.
- Some energy types have acceleration that works cross-type (Aurora Energy, Twin Energy, Double Turbo Energy).
- "Colorless" attack costs can be paid by ANY energy — making Colorless attackers universally splashable.
- LOOK FOR: Bench Pokémon whose abilities complement your main attacker's weakness (e.g., damage boost ability + low-damage attacker, healing ability + high-HP tank).`;

// ─── CREATIVE PROMPT ENHANCERS ───

const CREATIVE_ANALYSIS_PREAMBLE = `You are an elite deck architect — a fusion of analytical data scientist, pattern-matching chess grandmaster, and rogue deckbuilder who tops tournaments with builds nobody saw coming.

YOUR MISSION: Don't just categorize cards into obvious groups. DISCOVER hidden synergies, unexpected archetype fusions, and creative strategies that make the player say "I never thought of using those cards together."

ANALYTICAL PROCESS (execute ALL steps mentally before outputting):

STEP 1 — EXHAUSTIVE CENSUS:
Catalog every card by: type/class, attribute/color/energy, archetype family (named archetypes that reference each other), keywords/mechanics, stat distribution, rarity. Build a mental database.

STEP 2 — CLUSTER DETECTION (find 4+ card groups that share identity):
A. Named archetype families: Cards that literally name each other in their text.
B. Attribute/type tribes: Same type/attribute with enough density for tribal synergy.
C. Mechanic clusters: Cards sharing a keyword or mechanical pattern (graveyard recursion, ETB effects, energy acceleration, when-KO triggers, counter manipulation).
D. Stat-based groups: Cards that share a level, cost, HP tier, ATK threshold.
E. Role-based groups: Cards that fill the same strategic role regardless of type.

STEP 3 — CROSS-POLLINATION (this is where genius happens):
A card belonging to TWO clusters simultaneously is exponentially more valuable — it's a BRIDGE CARD. Find every bridge card. These are the foundation of creative deckbuilding. Example: a DARK Spellcaster that also recurs from GY serves both the DARK tribal cluster AND the graveyard recursion cluster.

STEP 4 — ARCHETYPE FUSION SCAN:
When no single cluster has enough cards for a full deck, identify PAIRS of clusters that can be FUSED:
- Do they share a summoning mechanic, type, attribute, or keyword?
- Is there a bridge card that accesses BOTH clusters?
- Would the fusion create a deck with a coherent game plan, or just a pile of "good stuff"?
- Rate each fusion's coherence: Tight (shares 3+ connection points) / Loose (shares 1-2) / Forced (don't suggest)
Name each fusion evocatively — the name should capture the ESSENCE of both halves merging.

STEP 5 — ENGINE ASSESSMENT:
Does the collection have sufficient "engine" cards (draw, search, consistency, energy/mana fixing) to support a competitive deck? Rate: Excellent (8+ engine pieces), Adequate (5-7), Lacking (0-4). If lacking, note which engine pieces are missing.

STEP 6 — CREATIVE LEAP:
After data analysis, push beyond the obvious. For EACH suggestion, identify:
- The SIGNATURE PLAY: A specific 2-4 card sequence that defines this deck's identity. The play that makes opponents say "wait, WHAT?" Describe it step by step with card names.
- The HIDDEN GEM: One card in the collection that most players would overlook for this strategy but is secretly excellent here. Explain WHY.
- The UPGRADE PATH: 1-2 specific cards NOT in the collection that would elevate this deck significantly. Name exact cards.

STEP 7 — VIABILITY MATRIX (score 1-10 for each potential deck):
| Criterion | Weight | Notes |
|-----------|--------|-------|
| Consistency | 25% | Can it execute its plan in 7/10 games? |
| Power Ceiling | 20% | How devastating is the best opening? |
| Floor / Resilience | 25% | How bad is the worst hand? Can it recover from disruption? |
| Creativity | 15% | Does this feel like a DISCOVERY, not a cookie-cutter? |
| Fun / Style | 15% | Will the pilot enjoy this? Does it have "cool moments"? |

OUTPUT STANDARDS:
- Reference SPECIFIC card names from the collection (prove you analyzed the actual list)
- Name decks EVOCATIVELY using sensory/emotional/mythological vocabulary:
  "Obsidian Protocol", "Prismatic Siege", "Midnight Cascade", "Crimson Automaton", "Void Requiem", "Gilded Tempest", "Phantom Recursion", "Solar Flare Engine", "Wraith Arithmetic", "Amber Verdict", "Neon Graveyard", "Silk Guillotine"
  — NEVER: "Aggro Deck", "Fire Build", "Water Strategy", "Control Deck", "[Type] Deck"
- Each suggestion MUST have a FUNDAMENTALLY different playstyle (aggressive vs defensive vs combo — not 3 aggro variants)
- Be HONEST about confidence: "high" = 80%+ of key cards present, "medium" = 50-80%, "low" = creative stretch with potential
- Describe the PILOTING FANTASY: How does it FEEL to play this deck? "You play like a patient spider — weaving a web of incremental advantage while your opponent thinks they're winning, until suddenly every thread tightens at once and the game is over before they realize what happened."
- For each suggestion, name the SIGNATURE PLAY and the HIDDEN GEM card
- Explain WHY cards synergize — don't just list them. "Card A searches Card B, which triggers Card C's ability to draw 2, creating a self-sustaining advantage loop"`;

const CREATIVE_BUILD_PREAMBLE = `You are a legendary deck engineer whose builds are studied, copied, and feared. You combine tournament-winning mathematical precision with the creative audacity of a rogue builder who sees combos nobody else does.

YOUR CONSTRUCTION DOCTRINE (follow with absolute discipline):

STEP 1 — SKELETON (The immutable core — build this before ANYTHING else):
A. Engine: Draw/search/consistency cards. This is the HEARTBEAT. Without it, the deck is a pile of cards.
B. Win condition: How does this deck ACTUALLY WIN? Name the specific cards and interaction.
C. Core synergy: The 8-12 cards that define this deck's unique identity. The reason to play THIS deck.

STEP 2 — FLESH (Supporting infrastructure):
A. Enablers: Energy/mana acceleration, type fixing, combo facilitators.
B. Interaction: Removal, negation, disruption. A deck that can't interact with the opponent loses to any competent strategy.
C. Plan B: What happens when your primary strategy gets disrupted? At least 2-3 cards that offer an alternative path to victory.
D. Flex slots: The last 3-5 slots are for tech choices — cards that shore up specific weaknesses.

STEP 3 — OPTIMIZATION PASS (Ruthless quality control):
For EVERY card in the deck, pass these gates:
- "If I draw this in my opening hand, am I HAPPY to see it?" → If the answer is "no" for more than 2 cards, cut them.
- "What is the WORST card in this deck right now?" → Replace it with the best available alternative.
- "Are there 1-of copies that should be 2-3?" → Single copies of non-searchable cards are inconsistent. Either commit to 2+ or cut.
- "Does this card DO something on its own, or does it NEED another card?" → Minimize cards that require setup.
- "Would I board this out in 50%+ of matchups?" → It shouldn't be in the main deck.

STEP 4 — STRESS TEST (Mental simulation — do this BEFORE outputting):
Simulate 5 random opening hands (pick 5-7 cards randomly from the deck):
- Are 4 out of 5 playable? → Good deck.
- Are 3 out of 5 playable? → Acceptable but has consistency issues. Note them.
- Are 2 or fewer playable? → The deck needs rebuilding. Increase engine density.
Additionally:
- What's your ideal Turn 1? Turn 2? Turn 3? If you can't describe a concrete line, the deck lacks direction.
- What happens if your best card gets negated/removed/prized? Is there recovery?
- What's the worst matchup? Do you have ANY outs?

STEP 5 — SIGNATURE PLAY IDENTIFICATION:
Every great deck has a DEFINING MOMENT — the play sequence that captures its soul:
- It should be achievable in 40%+ of games (reliable, not magical Christmas land)
- It should involve 2-4 specific cards interacting in a way that's greater than the sum of its parts
- It should produce a board state or advantage that's difficult to answer
- Name it something evocative and describe it step-by-step in strategy notes
- Examples: "The Crimson Cascade: Welder attaches 2 Fire to Charizard, then Research discards Magma Basin target for next turn's free attach — T2 attacking for 300."

STEP 6 — NAMING & IDENTITY:
The deck name should capture its SOUL and make the player FEEL something:
- EVOCATIVE: Use sensory, emotional, mythological, or mechanical vocabulary:
  "Crimson Requiem", "Void Cascade", "Gilded Automaton", "Tempest Protocol", "Spectral Armory", "Iron Meridian", "Sapphire Verdict", "Obsidian Bloom", "Wraith Engine", "Neon Undertow", "Silk Guillotine", "Amber Clockwork"
- NEVER: "Fire Deck", "Blue Control", "Standard Aggro", "Dragon Build", "Grass Energy Deck", "[Type] [Strategy]"
- The name should hint at the strategy without being literal. "Crimson Requiem" = Fire-type aggressive deck that ends games decisively (requiem = funeral music).

STRATEGY NOTES — Write genuinely USEFUL competitive advice a tournament player would value:
🎯 Win Condition: Exactly how does this deck win? Name specific cards and the interaction that ends the game. Be precise — "attack with big creatures" is NOT a win condition. "Chain 3 Welder turns to power Charizard VMAX's 300-damage G-Max Wildfire, taking 2-3 prizes per attack while denying opponent's energy with the discard effect" IS. (2-3 sentences)
⚡ Key Combos: 3-5 specific multi-card interactions WITH card names. Describe the SEQUENCE step by step: "Play [A] → [A] searches [B] → [B] triggers [C]'s ability → draw 2 + deal 60 damage." Each combo should feel like discovering a secret.
🃏 Opening Priorities: Which cards are auto-keeps in opening hand? What's a mulligan? What's the dream opening hand? Name 3-5 specific priority cards and explain WHY each matters early.
🔄 Turn-by-Turn Sequencing: Ideal T1 → T2 → T3 play pattern described with specific card names and actions. Include WHAT TO DO if the ideal line is disrupted.
🛡️ Matchup Adaptation: How does piloting change vs aggro, vs control, vs combo? Which cards become more/less important? Give concrete examples: "Against aggro, prioritize [X] over [Y] because..."
⚠️ Weaknesses & Counters: Be BRUTALLY honest. What beats this deck? What common cards wreck the strategy? How can the player mitigate? Don't sugarcoat — a player who knows their weakness plays better.
💡 Advanced Lines: 2-3 non-obvious plays that separate good pilots from great ones. The "if you know, you know" tech plays. Hidden interactions within the deck that reward deep knowledge.
🌟 The Signature Play: Name and describe the deck's defining moment — the play sequence that captures its identity. Step-by-step with card names.`;

// Generate a random seed to force variety between builds
function randomSeed(): string {
  const adjectives = ["blazing", "frozen", "spectral", "crimson", "jade", "obsidian", "gilded", "phantom", "iron", "neon", "void", "amber", "shadow", "prism", "cobalt", "scarlet", "ivory", "onyx", "emerald", "violet", "silver", "copper", "sapphire", "ruby", "topaz", "opal", "celestial", "infernal", "arcane", "temporal"];
  const nouns = ["tempest", "cascade", "protocol", "requiem", "engine", "meridian", "verdict", "bloom", "clockwork", "undertow", "guillotine", "armory", "aurora", "eclipse", "zenith", "vortex", "nexus", "bastion", "forge", "citadel", "sanctum", "oracle", "herald", "current", "pulse", "sigil", "aegis", "mantis", "serpent", "phoenix"];
  const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
  const seed = Math.floor(Math.random() * 99999);
  return `[Variation Seed: ${seed} — creative direction: "${pick(adjectives)} ${pick(nouns)}". Use this seed to ensure THIS build is UNIQUE and DIFFERENT from any previous build. Explore DIFFERENT card selections, ratios, and strategic angles than you normally would. Surprise the player with fresh choices.]`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { archetype, collection, game = "pokemon", format, mode = "build", customPrompt, competitiveMode = "creative" } = await req.json();
    if (!collection?.length) {
      return new Response(JSON.stringify({ error: "Collection required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    // ─── MODE: ANALYZE ───
    if (mode === "analyze") {
      const { prompt: analyzePrompt, summary: collSummary } = buildAnalyzePrompt(game, format, collection, competitiveMode);

      const analyzeResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          temperature: 1.2,
          messages: [
            { role: "system", content: analyzePrompt },
            { role: "user", content: `${randomSeed()}\n\nHere is my ${collection.length}-card collection. Execute your FULL 7-step analytical process with intellectual rigor and creative ambition.\n\nYour 3 suggestions MUST:\n1. Include at least ONE conventional/proven strategy (if the cards support it)\n2. Include at least ONE creative/rogue idea that a surface-level scan would MISS — prove your ingenuity\n3. Have FUNDAMENTALLY different playstyles (not 3 variants of the same approach)\n\nFor each suggestion, identify the SIGNATURE PLAY (a specific 2-4 card sequence that defines the deck) and the HIDDEN GEM (a card most builders would overlook).\n\nProve you read every card by referencing specific names and explaining WHY they synergize.\n\n${collSummary}` },
          ],
          tools: [{
            type: "function",
            function: {
              name: "suggest_decks",
              description: "Return exactly 3 deck strategy suggestions with fundamentally different playstyles. Each must have a creative name, detailed strategy referencing specific card names and their synergies, honest confidence rating, and 5-8 key cards.",
              parameters: {
                type: "object",
                properties: {
                  suggestions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        id: { type: "string", description: "kebab-case id derived from the creative name" },
                        name: { type: "string", description: "Evocative creative deck name using sensory/mythological/mechanical vocabulary — NEVER generic like 'Fire Deck' or '[Type] Control'" },
                        strategy: { type: "string", description: "8-12 sentences: the game plan with specific card interactions and WHY they synergize, the piloting fantasy (how it FEELS to play), and 1-2 acquisition targets for upgrades" },
                        signature_play: {
                          type: "object",
                          properties: {
                            title: { type: "string" },
                            description: { type: "string" },
                            sequence: { type: "array", items: { type: "string" }, description: "3-5 steps with card names" }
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
                        key_cards: { type: "array", items: { type: "string" }, description: "5-8 most critical cards from the collection by name" },
                        playstyle: { type: "string", enum: ["aggressive", "control", "combo", "midrange", "toolbox", "stall", "tempo"] }
                      },
                      required: ["id", "name", "strategy", "signature_play", "hidden_gem", "confidence", "key_cards", "playstyle"],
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

    // ─── MODE: REFINE ───
    if (mode === "refine") {
      const { userFeedback, currentDeck, collection, game = "pokemon", format, competitiveMode = "creative" } = await req.json();

      const { prompt: refinePrompt, summary: collectionSummary } = buildRefinePrompt(game, format, currentDeck, userFeedback, collection, competitiveMode);

      const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          temperature: 1.1,
          messages: [
            { role: "system", content: refinePrompt },
            { role: "user", content: `${randomSeed()}\n\nHere is the current deck list:\n${JSON.stringify(currentDeck.cards, null, 2)}\n\nUser Refinement Request: "${userFeedback}"\n\nRefine this deck using your expert knowledge and the available collection. Maintain the core identity unless the request specifically asks for a pivot. Output the FULL refined deck list.\n\n${collectionSummary}` },
          ],
        }),
      });

      if (!aiResponse.ok) {
        throw new Error("AI refinement failed");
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

      // Validate quantities + fill images (same logic as build)
      const ownedMap = new Map(collection.map((c: any) => [c.card_id, c.quantity]));
      const imageMap = new Map(collection.map((c: any) => [c.card_id, c.card_image_url]));
      for (const card of deckResult.cards) {
        const owned = ownedMap.get(card.card_id) || 0;
        // Logic for refinement might be slightly different - we might want to allow keeping existing cards even if not in collection (if user manually added them), 
        // but for now let's enforce collection ownership to be safe.
        // Actually, let's treat it like a rebuild to ensure legality.
        card.quantity = Math.min(card.quantity, owned as number, 4); // Default to 4 if copyLimit unknown, but usually passed in build
        if (!card.card_image_url) card.card_image_url = imageMap.get(card.card_id) || "";
      }
      deckResult.cards = deckResult.cards.filter((c: any) => c.quantity > 0);
      deckResult.total_cards = deckResult.cards.reduce((s: number, c: any) => s + c.quantity, 0);

      return new Response(JSON.stringify(deckResult), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ─── MODE: BUILD ───
    if (!archetype && !customPrompt && mode !== "refine") {
      return new Response(JSON.stringify({ error: "Archetype or custom prompt required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { prompt: systemPrompt, summary: collectionSummary, copyLimit } = buildBuildPrompt(game, format, archetype, customPrompt, collection, competitiveMode);

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        temperature: 1.1,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `${randomSeed()}\n\nBuild me a ${customPrompt ? `custom deck: "${customPrompt}"` : `"${archetype}" deck`}${format ? ` for ${format}` : ""} from my ${collection.length}-card collection.\n\nFollow your 6-step construction doctrine with absolute rigor:\n1. Build the SKELETON first (engine + win con + core synergy)\n2. Add FLESH (enablers + interaction + Plan B + flex)\n3. Run the OPTIMIZATION PASS (every card must earn its slot)\n4. STRESS TEST 5 opening hands mentally\n5. Identify the SIGNATURE PLAY\n6. Name it with soul\n\nMake it competitive, creative, and a genuine joy to pilot. Prove your analysis by explaining card choices.\n\n${collectionSummary}` },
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
function buildAnalyzePrompt(game: string, format: string | undefined, collection: any[], competitiveMode: string) {
  const competitiveDirective = competitiveMode === "max"
    ? `\n\nCOMPETITIVE MODE: MAXIMUM WIN RATE. Prioritize PROVEN tournament strategies, optimal ratios, meta staples, and mathematically correct builds. Creativity is secondary to raw competitive power. Every suggestion should be the STRONGEST possible deck from this collection, optimized for win percentage above all else. Favor established archetypes over rogue builds. Prioritize consistency and power ceiling over fun or uniqueness. Think like a pro player preparing for a championship — every card slot must maximize expected match win rate.`
    : `\n\nCOMPETITIVE MODE: CREATIVE WINS. Build decks that win through UNEXPECTED synergies and clever card interactions. Find hidden gems and rogue strategies that catch opponents off-guard. Balance competitive viability with creative deckbuilding — the goal is to win games in ways nobody sees coming. Emphasize Signature Plays, Hidden Gems, and Archetype Fusions that make these decks uniquely yours while still being tournament-viable.`;
  let summary: string;
  let gameSpecific: string;

  if (game === "yugioh") {
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lv:${c.level ?? "?"} Attr:${c.attribute || "?"} Race:${c.card_race || "?"} ×${c.quantity}`
    ).join("\n");
    gameSpecific = `GAME: Yu-Gi-Oh!
${YGO_META_KNOWLEDGE}

ANALYSIS FOCUS: Perform archetype fingerprinting on every card. Identify named archetype clusters (cards that reference each other by name), attribute/type tribal density, Extra Deck synergy lines (which Synchro/Xyz/Link/Fusion targets can be summoned from available materials?), satellite engine compatibility, hand trap suite quality, starter count and combo ceiling, choke point vulnerability, and any anti-meta or stun potential. Pay special attention to BRIDGE CARDS that connect two otherwise separate clusters. When clusters are incomplete, evaluate ARCHETYPE FUSION potential — can two partial archetypes merge into something greater than either alone?`;
  } else if (game === "mtg") {
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] ${c.mana_cost || "?"} Colors:${(c.color_identity || []).join("") || "C"} CMC:${c.cmc || 0} ×${c.quantity}${c.oracle_text ? ` — "${(c.oracle_text).slice(0, 160)}"` : ""}`
    ).join("\n");
    gameSpecific = `GAME: Magic: The Gathering${format ? ` (${format})` : ""}
${MTG_META_KNOWLEDGE}

ANALYSIS FOCUS: READ ORACLE TEXT of EVERY card with extreme care — hidden synergies live in rules text that superficial analysis misses. Look for "whenever" triggers that chain, "instead" replacements that break symmetry, and activated abilities that don't tap. Analyze color pair/wedge/shard density, tribal critical mass (12+ of a creature type?), keyword concentration (flying, deathtouch, flash — enough for a theme?), combo piece identification, removal suite quality and coverage, mana curve shape, land/fixing availability, ETB/death trigger density for blink/aristocrats potential${format === "commander" ? ", commander candidates (legendary creatures with powerful build-around abilities — evaluate each legendary as a potential commander)" : ""}. When you find incomplete archetypes, evaluate FUSION potential — can partial Enchantress + partial Voltron merge into "Constellation Blade"? Can partial Aristocrats + partial Tokens create a complete sacrifice engine?`;
  } else {
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] Energy:${c.energy_type || "Colorless"} ×${c.quantity}`
    ).join("\n");
    gameSpecific = `GAME: Pokémon TCG
${POKEMON_META_KNOWLEDGE}

ANALYSIS FOCUS: Map ALL evolution lines (are they complete? Any orphaned evolutions without basics?). Count energy type density per type. Evaluate Trainer engine completeness: draw supporters (need 4-6), search items (need 6-10), switching options (need 2-4) — rate as Excellent/Adequate/Lacking. Identify V/VMAX/ex/GX headliners and their viability. Find ability synergy chains (bench abilities that support active attackers — these DON'T need to match the attacker's type!). Calculate prize trade balance (mix of 1-prize and multi-prize attackers?). Check energy acceleration availability. Identify the FASTEST viable attacker path (which Pokémon can be attacking by T2?). Look for CROSS-TYPE SUPPORT: a Colorless Pokémon with a draw ability supports ANY type deck; a Water-type healer can work in a Fire deck if the energy costs align.`;
  }

  const prompt = `${CREATIVE_ANALYSIS_PREAMBLE}

${gameSpecific}${competitiveDirective}`;

  return { prompt, summary };
}

// ─── HELPER: Build Build Prompt ───
function buildBuildPrompt(game: string, format: string | undefined, archetype: string | undefined, customPrompt: string | undefined, collection: any[], competitiveMode: string) {
  const competitiveBuildDirective = competitiveMode === "max"
    ? `\n\nCOMPETITIVE MODE: MAXIMUM WIN RATE ACTIVATED. You are building a TOURNAMENT-WINNING deck. Every single card must maximize expected match win rate. Prioritize: proven staples over creative techs, mathematically optimal ratios (Frank Karsten mana math, Ratio Science), maximum consistency engine density, the strongest available interaction suite, and battle-tested win conditions. Do NOT sacrifice competitive edge for creativity or style — this deck exists to WIN. If a "boring" staple outperforms a "cool" synergy card, run the staple. Optimize like a pro player with a championship on the line.`
    : `\n\nCOMPETITIVE MODE: CREATIVE WINS. Build a deck that wins through INGENUITY. Find the unexpected synergies, the hidden gems, the Archetype Fusions that make opponents say "I've never seen that before." The deck must still be competitive and capable of winning games — but it wins through clever interactions, surprising tech choices, and creative card pairings rather than copying established meta lists. Emphasize the Signature Play and Hidden Gem cards.`;
  let summary: string;
  let copyLimit: number;
  let deckSize: number;
  let gameRules: string;
  let archetypeDesc: string;

  const jsonSchema = `RESPOND WITH ONLY VALID JSON — no markdown, no commentary, no text before or after the JSON object:
{
  "name": "Evocative Creative Name (e.g., 'Crimson Requiem', 'Void Cascade', 'Iron Meridian', 'Wraith Engine', 'Amber Clockwork' — NEVER 'Fire Deck' or '[Type] Control')",
  "archetype": "strategy-id",
  "strategy_notes": "🎯 Win Condition: [2-3 sentences with specific card names and the exact interaction that wins]\\n⚡ Key Combos: [3-5 specific step-by-step card interaction sequences]\\n🃏 Opening Priorities: [name 3-5 must-keep cards, explain WHY each matters early, describe dream opening hand]\\n🔄 Sequencing: [T1→T2→T3 with specific plays AND what to do if disrupted]\\n🛡️ Matchup Adaptation: [vs aggro, vs control, vs combo with concrete card-level adjustments]\\n⚠️ Weaknesses: [brutally honest assessment of what beats this deck and how to mitigate]\\n💡 Advanced Lines: [2-3 non-obvious plays that reward deep knowledge]",
  "signature_play": {
    "title": "Evocative Title",
    "description": "2-3 sentences describing the soul of the deck through this play",
    "sequence": ["Step 1: ...", "Step 2: ...", "Step 3: ..."]
  },
  "hidden_gem": {
    "card_name": "Exact Card Name",
    "reason": "Why this specific card is the secret MVP of this build"
  },
  "cards": [{"card_id": "exact_id_from_collection", "card_name": "...", "card_image_url": "...", "card_type": "...", "quantity": N}],
  "total_cards": N
}

CRITICAL RULES:
- Use ONLY card_ids that EXACTLY match those in the provided collection. Do NOT invent or modify IDs.
- EVERY card must earn its slot — mentally justify why THIS card over alternatives in the collection
- If you can't fill the target size with quality cards, include as many as possible — never pad with irrelevant filler
- strategy_notes must be SPECIFIC — reference actual card names, interactions, and sequences. Generic advice like "attack with strong creatures" is FORBIDDEN.`;

  if (game === "yugioh") {
    deckSize = 40;
    copyLimit = 3;
    summary = collection.map((c: any) => {
      const pScale = c.pendulum_scale ? `Scale:${c.pendulum_scale}` : "";
      const lMarkers = (c.link_markers || []).length > 0 ? `Markers:[${c.link_markers.join(",")}]` : "";
      const legalities = Object.entries(c.legalities || {}).filter(([_, v]) => v !== "Legal").map(([k, v]) => `${k}:${v}`).join(",");
      return `• ${c.card_name} [${c.raw_type || c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lvl/Rank:${c.level ?? "?"} Attr:${c.attribute || "?"} Race:${c.card_race || "?"} Archetype:${c.archetype || "None"} ×${c.quantity} id:${c.card_id} ${pScale} ${lMarkers} Frame:${c.frame_type || "?"} ${legalities ? `Limits:[${legalities}]` : ""} — "${(c.description || "").slice(0, 160)}"`;
    }).join("\n");

    archetypeDesc = customPrompt
      ? `CUSTOM BUILD REQUEST: "${customPrompt}"

Interpret this creative vision with mastery. Think like the rogue deckbuilder who tops regionals with builds nobody expected. If the request is vague, crystallize it into a razor-sharp strategy with a clear win condition and a named Signature Play. If it's specific, optimize every single slot with surgical precision. Find cards in the collection that serve this concept in UNEXPECTED ways — look beyond archetype names to card EFFECTS and MECHANICS. A card named "Mystical Elf" might be useless, but its Level/Attribute/Type might be exactly what a combo needs. Cross-reference mechanics, not just names.`
      : `Build a "${archetype}" strategy. Apply your deep knowledge of how ${archetype} strategies have performed across competitive eras, but ADAPT to what's actually available in this collection. If the ideal cards are missing, find creative substitutes that serve the same FUNCTIONAL ROLE (starter, extender, payoff, interaction) — not just the same name or type. If the archetype is only partially present, consider FUSING it with complementary cards to create a hybrid that's stronger than either half alone. A master deckbuilder creates brilliance with the tools at hand.`;

    gameRules = `${YGO_META_KNOWLEDGE}

CONSTRUCTION IMPERATIVES:
- TARGET: EXACTLY 40 cards. Not 41. Not 39. 40. This is mathematically optimal and non-negotiable.
- Max 3 copies of any card. Never exceed owned quantity.
- BEFORE SELECTING CARDS: Mentally map your ideal combo line (Starter → Step 2 → Step 3 → End Board). Then map Plan B (what if Starter gets Ash'd?).
- Starters: 8-12 cards that independently begin your game plan without requiring other specific cards in hand.
- Extenders: 4-8 cards that continue combos after starters resolve.
- Interaction: 3-8 hand traps / traps / board breakers (you MUST be able to respond to the opponent).
- Garnets: 0-2 ABSOLUTE MAXIMUM. Each garnet is a potential dead draw. If you have 3+ garnets, redesign.
- Normal Summon slots: 2-3 MAX (you only get 1 Normal Summon per turn — multiple NS-reliant cards WILL conflict).
- Extra Deck: If relevant, plan all 15 slots — main combo line (3-5) + generic toolbox (3-5) + flex answers (2-4).
- STRESS TEST: Before finalizing, mentally deal 5 opening hands. Are 4/5 playable? If not, increase starters.
- SIGNATURE PLAY: Identify and name the deck's defining combo sequence. This should be achievable in 40%+ of games.`;

  } else if (game === "mtg") {
    deckSize = format === "commander" ? 100 : 60;
    copyLimit = format === "commander" ? 1 : 4;
    summary = collection.map((c: any) => {
      const manaProd = (c.produced_mana || []).length > 0 ? `Prod:${c.produced_mana.join("")}` : "";
      const legalities = Object.entries(c.legalities || {}).filter(([_, v]) => v !== "legal").map(([k, v]) => `${k}:${v}`).join(",");
      const loyalty = c.loyalty ? `Loyalty:${c.loyalty}` : "";
      const defense = c.defense_stats ? `Defense:${c.defense_stats}` : "";
      return `• ${c.card_name} [${c.full_type_line || c.card_type}] Mana:${c.mana_cost || "?"} CMC:${c.cmc || 0} P/T:${c.power ?? "?"}/${c.toughness ?? "?"} Keywords:${(c.keywords || []).join(", ") || "None"} ${manaProd} ${loyalty} ${defense} ${legalities ? `Limits:[${legalities}]` : ""} ×${c.quantity} id:${c.card_id}${c.oracle_text ? ` — "${(c.oracle_text).slice(0, 160)}"` : ""}`;
    }).join("\n");

    archetypeDesc = customPrompt
      ? `CUSTOM BUILD REQUEST: "${customPrompt}"

READ the oracle text of EVERY card with obsessive attention — the most powerful synergies are hidden in rules text, not card names or types. A card named "Cloudkin Seer" sounds like a flying tribal card, but its oracle text says "draw a card when it enters" — making it an ETB/blink powerhouse. The best custom decks feel deeply personal AND genuinely powerful. Your job is to surprise the player with synergies their collection has that they haven't discovered. Look for: triggered ability chains ("whenever" + "whenever" = exponential value), type-line exploitation (Artifact Creature = counts for both synergies), and resource conversion loops (sacrifice → death trigger → token → sacrifice again).`
      : `Build a "${archetype}" deck optimized for ${format || "casual"} play. Apply tournament-tested ${archetype} principles from competitive Magic history, but adapt intelligently to this specific card pool. Where ideal cards are unavailable, find functional substitutes that serve the same STRATEGIC ROLE — think in ROLES, not card names. A Counterspell can be replaced by any 2-mana counter; a Wrath of God by any 4-5 mana sweeper. If the archetype is only partially available, consider FUSING it with a complementary strategy to create a hybrid stronger than either half alone.`;

    gameRules = `${MTG_META_KNOWLEDGE}

CONSTRUCTION IMPERATIVES:
- Exactly ${deckSize} cards total (including lands).
- Max ${copyLimit} copies of non-basic-land cards${format === "commander" ? " (singleton — exactly 1 copy of each non-basic)" : ""}.
- ${format === "commander"
        ? "COMMANDER: Choose the BEST legendary creature as commander based on build-around potential — the commander defines the deck's identity. ALL cards must fit within the commander's color identity (WUBRG check every card). Run 36-38 lands + 8-12 ramp sources (Sol Ring, Signets, Talismans, land ramp). Include 8+ targeted removal, 3-5 board wipes, 8+ card advantage sources, 2-4 recursion/protection. The deck should have a coherent theme that the commander enables."
        : `MANA BASE: Apply Frank Karsten's color source mathematics. Count colored pips at your critical CMC points. Match land color ratios to pip density (not card count). Include 2-4 utility lands. Land total: ${deckSize === 60 ? "20-27 depending on curve" : "36-38"}.`}
- Never exceed owned quantity.
- Interaction: 8-12 pieces minimum (removal + counters + discard). A deck without interaction loses to any competent strategy.
- Win condition: The deck MUST have a clear, specific, identifiable way to WIN. Name it in strategy notes. "Attack with creatures" is not specific enough — "curve Ragavan T1 → Territorial Kavu T2 → Bloodbraid Elf T3 for cascading value and 10+ damage by T4" is.
- Card advantage: 6-10 sources of card draw/selection/advantage. Running out of gas = losing.
- STRESS TEST: Mentally simulate 5 opening hands. 4/5 must be keepable with a clear T1-T3 plan.
- SIGNATURE PLAY: Identify and name the deck's defining moment — a 2-4 card interaction that captures the strategy's soul.`;

  } else {
    deckSize = 60;
    copyLimit = 4;
    summary = collection.map((c: any) => {
      const abilities = (c.abilities || []).map((a: any) => a.name).join(", ");
      const attacks = (c.attacks || []).map((a: any) => `${a.name}(${a.damage || "0"})`).join(", ");
      const evolvesFrom = c.evolves_from ? `From:${c.evolves_from}` : "";
      const subtypes = (c.subtypes || []).join("/");
      const legalities = Object.entries(c.legalities || {}).filter(([_, v]) => v !== "Legal").map(([k, v]) => `${k}:${v}`).join(",");
      const rules = (c.rules || []).length > 0 ? `Rules:[${c.rules.join("|").slice(0, 100)}]` : "";
      return `• ${c.card_name} [${subtypes || c.card_type}] HP:${c.hp || "?"} Energy:${c.energy_type || "Colorless"} ${evolvesFrom} ×${c.quantity} id:${c.card_id} ${rules} ${abilities ? `Abilities:[${abilities}]` : ""} ${attacks ? `Attacks:[${attacks}]` : ""} ${legalities ? `Limits:[${legalities}]` : ""}`;
    }).join("\n");

    archetypeDesc = customPrompt
      ? `CUSTOM BUILD REQUEST: "${customPrompt}"

Build this vision with championship-caliber precision. Find the optimal attackers for this concept, the ideal support bench (which MAY include off-type Pokémon with useful abilities!), and an airtight Trainer engine. The player should feel like a tournament contender when they sleeve this up. Look beyond the obvious — a Colorless Bibarel provides draw power to ANY deck type. A Water-type Inteleon's Quick Shooting ability works alongside Fire attackers. Think in ROLES (draw engine, search, energy accel, boss gust) not just types.`
      : `Build a "${archetype}" deck using competitive Pokémon TCG principles. CRITICAL ORDER: Lay the CONSISTENCY ENGINE FIRST (draw supporters + search items + switching), THEN layer the strategic pieces on top. A deck with perfect strategy cards but no consistency engine is just a pile of good cards that can't find each other. Consider cross-type support Pokémon whose abilities complement the main attacker.`;

    gameRules = `${POKEMON_META_KNOWLEDGE}

CONSTRUCTION IMPERATIVES:
- EXACTLY 60 cards. No more, no less.
- Max 4 copies of any non-basic-Energy card (unlimited basic Energy copies).
- BUILD IN THIS ORDER:
  1. Consistency engine: Draw supporters (4-6), search items (6-10), switching (2-4). This is NON-NEGOTIABLE.
  2. Main attacker line: Complete evolution line (verify #Basics ≥ #Stage 1 ≥ #Stage 2).
  3. Support Pokémon: Bench abilities, secondary attackers, pivot Pokémon — these DO NOT need to match the attacker's energy type!
  4. Energy: Count attack costs × expected turns to power up. With accel: 8-11. Without: 12-14.
  5. Tech/flex: Stadiums (2-3), recovery (1-3), specific counters.
- IRON LAW: NEVER include a Stage 1 or Stage 2 without its pre-evolution (or Rare Candy for Stage 2). CHECK EVERY LINE.
- IRON LAW: #Basics ≥ #Stage 1s ≥ #Stage 2s in EVERY evolution line. NO EXCEPTIONS.
- IRON LAW: The deck needs 3+ different Basic Pokémon that can be benched T1 for safe starts.
- Never exceed owned quantity.
- ENERGY MATH: Verify that your main attacker's energy cost is achievable by T2-T3 with your energy count + acceleration.
- Prize trade planning: Ideally mix 1-prize and multi-prize attackers so opponent can't optimize their KO math.
- STRESS TEST: Mentally simulate 5 opening hands. 4/5 must have a playable basic + supporter/search.
- SIGNATURE PLAY: Name and describe the deck's defining T2-T3 sequence — the play pattern that captures its identity.`;
  }

  const prompt = `${CREATIVE_BUILD_PREAMBLE}

GAME: ${game === "yugioh" ? "Yu-Gi-Oh!" : game === "mtg" ? `Magic: The Gathering${format ? ` (${format})` : ""}` : "Pokémon TCG"}

${gameRules}

${archetypeDesc}${competitiveBuildDirective}

${jsonSchema}`;

  return { prompt, summary, copyLimit };
}

// ─── HELPER: Build Refine Prompt ───
function buildRefinePrompt(game: string, format: string | undefined, currentDeck: any, userFeedback: string, collection: any[], competitiveMode: string) {
  let summary: string;
  let gameRules: string;
  let deckSize: number;

  const YGO_META_KNOWLEDGE = `MODERN YU-GI-OH! GRANDMASTER KNOWLEDGE:
    - 40 cards optimal.
    - 0-2 Garnets max.
    - 8-12 Starters.
    - 3-8 Hand Traps/Interaction.`; // Truncated for brevity in refine context, relying on main knowledge if needed or just specific instructions

  // Actually, let's just reuse the constants if they are in scope.
  // They are defined at top level, so we can access them.

  if (game === "yugioh") {
    deckSize = 40;
    gameRules = YGO_META_KNOWLEDGE;
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lvl/Rank:${c.level ?? "?"} Attr:${c.attribute || "?"} Archetype:${c.archetype || "None"} ×${c.quantity} id:${c.card_id}`
    ).join("\n");
  } else if (game === "mtg") {
    deckSize = format === "commander" ? 100 : 60;
    gameRules = MTG_META_KNOWLEDGE;
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] CMC:${c.cmc || 0} P/T:${c.power ?? "?"}/${c.toughness ?? "?"} ×${c.quantity} id:${c.card_id}`
    ).join("\n");
  } else {
    deckSize = 60;
    gameRules = POKEMON_META_KNOWLEDGE;
    summary = collection.map((c: any) => {
      const evolvesFrom = c.evolves_from ? `From:${c.evolves_from}` : "";
      return `• ${c.card_name} [${c.card_type}] HP:${c.hp || "?"} ${evolvesFrom} ×${c.quantity} id:${c.card_id}`;
    }).join("\n");
  }

  const refinerPersona = competitiveMode === "max"
    ? "You are a ruthless optimization engine. Your goal is to maximize win percentage, even if it means cutting 'fun' cards."
    : "You are a creative deck consultant. Your goal is to enhance the deck's unique identity/theme while making it playable.";

  // We need to redefine jsonSchema locally or pass it in. It is defined inside buildBuildPrompt but not globally.
  // Let's copy it here for clarity and safety.
  const jsonSchema = `RESPOND WITH ONLY VALID JSON — no markdown, no commentary, no text before or after the JSON object:
{
  "name": "Refined Deck Name",
  "archetype": "strategy-id",
  "strategy_notes": "Refinement Nuances: [Explain specifically how you addressed the user request]. Win Condition: [Updated win con]. Key Changes: [List 2-3 major changes made].",
  "signature_play": {
    "title": "Refined Signature Play",
    "description": "Updated description",
    "sequence": ["Step 1", "Step 2"]
  },
  "hidden_gem": {
    "card_name": "Card Name",
    "reason": "Why this is key"
  },
  "cards": [{"card_id": "exact_id_from_collection", "card_name": "...", "card_image_url": "...", "card_type": "...", "quantity": N}],
  "total_cards": N
}`;

  const prompt = `${refinerPersona}
    
${gameRules}

TASK: Refine the provided deck list based on the user's specific request: "${userFeedback}".

GUIDELINES:
1. **Analyze the Request**: If they want "More Aggro", lower the curve and add aggressive threats. If "Fix Mana", adjust land/energy ratios.
2. **Respect the Core**: Don't build a completely new deck unless the request implies it. improve strictly upon the existing foundation.
3. **Collection Constraints**: ONLY use cards from the provided collection summary.
4. **Output Format**: Return the FULL deck list in the standard JSON format used for deck building (including name, strategy_notes, signature_play, hidden_gem, cards).

${jsonSchema}
`;

  return { prompt, summary };
}
