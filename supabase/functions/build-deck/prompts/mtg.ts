export const MTG_META_KNOWLEDGE = `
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
