export const POKEMON_META_KNOWLEDGE = `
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
