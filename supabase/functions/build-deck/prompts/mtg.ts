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
MTG MODERN MENTOR KNOWLEDGE: BEGINNER WINNABILITY & BOARD MASTERY
Objective: High-floor, proactive strategies that are robust and forgiving.

1. PROACTIVE BOARD PRESENCE:
   - Favor "Creature-Heavy" builds (24-30 creatures).
   - Prioritize ETB (Enters the Battlefield) effects — value that is locked in immediately.
   - Keywords to maximize: Haste (immediate pressure), Trample (harder to chump block), Ward (forgiving protection).

2. REDUNDANCY & CONSISTENCY:
   - Enforce the Rule of 8: 8 starters, 8 pieces of removal, 8 threats.
   - Mana Curve: Aim for a "Bell Curve" peaking at 2-3 CMC. Avoid decks that pass T1 and T2 without a play.
   - Lands: Run 23-24 lands minimum to ensure consistent land drops.

3. COGNITIVE LOAD REDUCTION:
   - Avoid "Upkeep Triggers" or complex "End Step" chains.
   - Minimize "Search your library" effects to reduce game-stalling and choice paralysis.
   - Prefer "Destroy" or "Exile" over "Counter target spell" (which requires expert timing).

4. LINEAR WIN CONDITIONS:
   - Clearly define the win con: "Reduce life to 0 through combat," "Overwhelm with tokens," or "Burn the opponent out."
   - Avoid fragile combos that fall apart to a single piece of interaction.
`;
