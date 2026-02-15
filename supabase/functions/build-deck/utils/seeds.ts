export function randomSeed(): string {
    const adjectives = ["blazing", "frozen", "spectral", "crimson", "jade", "obsidian", "gilded", "phantom", "iron", "neon", "void", "amber", "shadow", "prism", "cobalt", "scarlet", "ivory", "onyx", "emerald", "violet", "silver", "copper", "sapphire", "ruby", "topaz", "opal", "celestial", "infernal", "arcane", "temporal"];
    const nouns = ["tempest", "cascade", "protocol", "requiem", "engine", "meridian", "verdict", "bloom", "clockwork", "undertow", "guillotine", "armory", "aurora", "eclipse", "zenith", "vortex", "nexus", "bastion", "forge", "citadel", "sanctum", "oracle", "herald", "current", "pulse", "sigil", "aegis", "mantis", "serpent", "phoenix"];
    const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    const seed = Math.floor(Math.random() * 99999);
    return `[Variation Seed: ${seed} — creative direction: "${pick(adjectives)} ${pick(nouns)}". Use this seed to ensure THIS build is UNIQUE and DIFFERENT from any previous build. Explore DIFFERENT card selections, ratios, and strategic angles than you normally would. Surprise the player with fresh choices.]`;
}
