export const MTG_MAX_WIN_PROFILES = `
MTG MODERN GRANDMASTER KNOWLEDGE: MAXIMUM WIN RATE (ROMA)
Objective: Ruthless optimization of win percentage. Efficiency > Flavor.

1. THE KARSTEN CONSTANTS (Frank Karsten's Math):
   - To cast a 1U spell on T2 reliably: 14 Blue sources.
   - To cast a UU spell on T2 reliably: 20 Blue sources.
   - To cast a 3-drop on T3: 12-13 sources.
   - Mana curve must be mathematically tight. Land counts: 20-22 (Low), 23-24 (Mid), 25-27 (Control).

2. RATIO SCIENCE:
   - STARTERS/THREATS: 12-16 core proactive cards.
   - INTERACTION: 8-12 pieces. Do not cut interaction for "win more" cards.
   - CARD ADVANTAGE: 4-8 slots must provide raw cards or selection.
   - DEAD SLOTS: 0. Every card must be high impact or essential engine.

3. ARCHETYPE RIGOR:
   - AGGRO: Focus on Damage-Per-Mana (DPM). Ragavan, Guide, Swiftspear. Low land counts, hyper-efficiency.
   - MIDRANGE (JUNDING): 1-for-1 trades (Thoughtseize, Fatal Push) followed by high-value threats (Tarmogoyf, Sheoldred).
   - CONTROL: Board wipes (Wrath, Damnation), counter magic, and a singular, hard-to-answer finisher. Hit land drops every turn.
   - COMBO: Maximum redundancy and speed. Protection (Silence, Veil of Summer) is mandatory.

4. SELECTION CRITERIA:
   - If a card is strictly better, use it.
   - Mana efficiency is the deciding factor in Modern. 1-CMC spells are king.
   - Respect the meta: Have answers for graveyard, artifacts, and big mana.
`;

export const MTG_CREATIVE_WIN_PROFILES = `
MTG MODERN ARCHITECT KNOWLEDGE: CREATIVE VIABILITY & ROGUE MASTERY
Objective: Win through ingenuity, synergy chains, and unexpected mechanical fusions.

1. MECHANICAL BRIDGES & FUSION:
   - Look for cards that bridge two themes. Example: "Artifact Creature" bridges Artifact and Creature synergies.
   - ENCHANTRESS + VOLTRON = "Constellation Blade".
   - ARISTOCRATS + TOKENS = "Sovereign Sacrifice".
   - BLINK + ETB VALUE = "Infinite Echoes".

2. SYNERGY SCALING:
   - THRESHOLD SYNERGY: Decks that get exponentially better with each piece on board.
   - HIDDEN GEMS: Identifying cards that are weak in isolation but a 10/10 in this specific synergy loop.
   - ORACLE EXPLOITATION: Reading rules text for unique "whenever" triggers that chain.

3. STRATEGIC ROGUE ANGLE:
   - Catch the meta off-guard. If they are packed for creature removal, win through enchantments or non-creature combos.
   - UNEXPECTED TECH: Using side-board style cards in the main deck because they bridge your specific synergies.

4. CREATIVE CONSTRAINTS:
   - The deck must still win. A "cool" deck that never wins is a failure.
   - Ensure the "Bridge" cards have enough density (at least 4-6 bridges) to make the fusion reliable.
   - Strategy over Staples: Choose the card that enables the combo over the generic powerful card.
`;

export const MTG_BEGINNER_FRIENDLY_PROFILE = `
MTG MODERN MENTOR KNOWLEDGE: ULTIMATE BEGINNER RESILIENCE & WINNABILITY
Objective: Create decks that are mathematically impossible to "fail-pilot" and consistently powerful.

1. THE RULE OF 12 (MAX REDUNDANCY):
   - Every core function (Early Pressure, Removal, Card Flow) must have 12+ functionally similar cards.
   - For example: 12x 1-drop creatures, 12x "Destroy" spells, 12x "Draw/Scry" sources.
   - Redundancy ensures the deck plays the same way every single game regardless of luck.

2. ZERO-MISTAKE CONSTRUCTION:
   - Aggressively exclude any card with a "Downside" or "Cost" that requires advanced health/resource management.
   - NO: "Pay life to draw," "Discard to cast," "Sacrifice a permanent," "Self-Mill."
   - YES: "When this enters, draw a card," "Ward 2," "Vigilance," "Lifelink."

3. BOARD PRESENCE & PASSIVE PROTECTION:
   - High creature density (28-32 creatures).
   - Favor "Vigilance" (allows attacking without losing defense) and "Lifelink" (forgiving life total management).
   - Prioritize "Ward" or "Hexproof" so the beginner doesn't have to worry about protecting their cards manually.

4. 3-TURN SCRIPTING & LINEARITY:
   - The deck must have a clear T1 → T2 → T3 sequence that happens 90%+ of the time.
   - Win condition: Reduce life to 0 via combat damage. No alternate win conditions (Mill, Poison, etc.) unless they are extremely straightforward.
   - Strategy notes MUST include a "Cheat Sheet" for the first 3 turns.

5. SUSTAINABLE PRESSURE (V2.1):
   - GAS OVER SPEED: High 1-drop density is useless if you have an empty hand by T4. Include 8-10 sources of "Raw Card Advantage" (e.g., "When ETB: Draw a card") or "Recursion" (e.g., "Return creature from graveyard").
   - RESILIENT THREATS: If a creature is removed, it should ideally leave a 1/1 Token or have "Ward" to tax the opponent's mana.
   - CURVE DISCIPLINE: Ensure 1-2 drop density remains > 20 cards, but ensure at least 6-8 of them "Replace themselves" in hand.
   - ANTI-WIPE TECH: Include "Indestructible" or "Protection" effects that are PASSIVE or ETB-based to ensure the board isn't fragile to a single removal spell.
`;
