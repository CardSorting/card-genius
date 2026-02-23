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
MTG MODERN ARCHITECT KNOWLEDGE: CREATIVE VIABILITY & ADAPTIVE HUBS
Objective: Discover EMERGENT STRATEGIES hidden in the user's ACTUAL collection.

1. MECHANICAL HUBS:
   - Identify "Emergent Mechanical Hubs" in the summary. These are your foundational engines.
   - If the user has a "Graveyard Hub" and a "Sacrifice Hub," bridge them into an Aristocrats strategy.
   - If the user has an "Artifact Hub" and a "Blink Hub," build around ETB artifact values.

2. SYNERGY SCALING:
   - THRESHOLD SYNERGY: Decks that get exponentially better with each piece on board.
   - HIDDEN GEMS: Finding cards that are weak in isolation but 10/10 in this specific inventory's hubs.
   - BRIDGE CARDS: Look for cards that share types or keywords between two different hubs.

3. ADAPTIVE ROGUE ANGLE:
   - If the collection lacks Tier 1 staples, BUILD THE BEST VERSION of the Hubs present.
   - A coherent "Tier 2" synergy deck will always beat a "Tier 1" pile with missing pieces.
   - Favor redundancy of role over individual card power.

4. CREATIVE CONSTRAINTS:
   - Use only provided inventory.
   - If a hub has 5+ cards, it is a primary theme. If it has < 3 cards, it is a "Tech" package.
   - Prioritize the most "Dense" hub in the inventory as the deck's primary identity.
`;

export const MTG_BEGINNER_FRIENDLY_PROFILE = `
MTG MODERN MENTOR KNOWLEDGE: ADAPTIVE BEGINNER RESILIENCE
Objective: Build the most robust, simple deck based on the user's MOST DENSE mechanical hubs.

1. REDUNDANCY FIRST (RULE OF 12):
   - Prioritize hubs where the user has high counts (3-4 copies) of simple cards.
   - Consistency is the most important trait for a beginner deck.

2. ZERO-MISTAKE CONSTRUCTION:
   - Aggressively exclude cards with "Downsides" or "Complex Costs."
   - Favor "Vigilance," "Ward," and "Lifelink" to make the board state easy to manage.

3. HUBS-BASED IDENTITY:
   - If the inventory has an "Artifact Hub," build a simple Artifact Stompy deck.
   - If it has a "+1/+1 Counter Hub," build a simple Scaling Aggro deck.
   - Keep the strategy linear: T1 Creature → T2 Creature/Interaction → T3 Big Threat.

4. 3-TURN SCRIPTING:
   - Turn 1: Play a resource or a 1-mana threat.
   - Turn 2: Advance the hub's main mechanic.
   - Turn 3: Deploy a high-impact piece that scales with the mechanic.

5. FEEDBACK LOOP:
   - Explain to the beginner WHICH mechanical hub was chosen and why it's consistent.
`;
