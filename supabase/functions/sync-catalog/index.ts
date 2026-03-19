import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

/**
 * Catalog Sync Function
 * 
 * To trigger manually:
 * curl -X POST https://[PROJECT_ID].supabase.co/functions/v1/sync-catalog \
 *  -H "Authorization: Bearer [SERVICE_ROLE_KEY]" \
 *  -d '{"game": "mtg"}'
 */
serve(async (req: Request) => {
    if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

    try {
        const supabaseClient = createClient(
            Deno.env.get("SUPABASE_URL") ?? "",
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
        );

        const { game } = await req.json();

        if (game === "mtg") {
            await syncMtgSets(supabaseClient);
            return await syncMtg(supabaseClient);
        } else if (game === "yugioh") {
            return await syncYugioh(supabaseClient);
        } else if (game === "pokemon") {
            await syncPokemonSets(supabaseClient);
            return await syncPokemon(supabaseClient);
        } else if (game === "onepiece") {
            return await syncOnepiece(supabaseClient);
        } else if (game === "lorcana") {
            await syncLorcanaSets(supabaseClient);
            return await syncLorcana(supabaseClient);
        }

        return new Response(JSON.stringify({ error: "Unsupported game type" }), {
            status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });

    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});

async function syncMtgSets(supabase: any) {
    console.log("Syncing MTG Sets from Scryfall...");
    const res = await fetch("https://api.scryfall.com/sets");
    const data = await res.json();
    const sets = data.data.map((set: any) => ({
        game: "mtg",
        code: set.code,
        name: set.name,
        release_date: set.released_at,
        total_cards: set.card_count,
        icon_url: set.icon_svg_uri,
        metadata: {
            set_type: set.set_type,
            scryfall_uri: set.scryfall_uri,
            digital: set.digital,
            foil_only: set.foil_only
        }
    }));

    const { error } = await supabase.from("reference_sets").upsert(sets, { onConflict: "game,code" });
    if (error) console.error("Error syncing MTG sets:", error);
}

async function syncMtg(supabase: any) {
    console.log("Starting MTG cards sync with granular parity...");
    const bulkDataRes = await fetch("https://api.scryfall.com/bulk-data");
    const bulkDataInfo = await bulkDataRes.json();
    const defaultCardsUrl = bulkDataInfo.data.find((d: any) => d.type === "default_cards")?.download_uri;

    if (!defaultCardsUrl) throw new Error("Could not find Scryfall bulk data URL");

    const cardsRes = await fetch(defaultCardsUrl);
    const cards = await cardsRes.json();

    const BATCH_SIZE = 500;
    for (let i = 0; i < cards.length; i += BATCH_SIZE) {
        const batch = cards.slice(i, i + BATCH_SIZE).map((card: any) => ({
            game: "mtg",
            external_id: card.id,
            name: card.name,
            image_url: card.image_uris?.normal || card.card_faces?.[0]?.image_uris?.normal || "",
            set_name: card.set_name,
            set_code: card.set,
            collector_number: card.collector_number,
            rarity: card.rarity,
            type_line: card.type_line,
            oracle_text: card.oracle_text || card.card_faces?.map((f: any) => f.oracle_text).join("\n---\n") || "",
            mana_cost: card.mana_cost || card.card_faces?.[0]?.mana_cost || "",
            cmc: card.cmc,
            colors: card.colors || card.card_faces?.[0]?.colors || [],
            color_identity: card.color_identity || [],
            market_price: card.prices?.usd || card.prices?.usd_foil || null,
            low_price: card.prices?.usd_low || null,
            mid_price: null, // Scryfall doesn't provide mid directly in bulk default
            high_price: null,
            tcgplayer_id: card.tcgplayer_id ? String(card.tcgplayer_id) : null,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            metadata: {
                layout: card.layout,
                released_at: card.released_at,
                keywords: card.keywords,
                produced_mana: card.produced_mana,
                power: card.power,
                toughness: card.toughness,
                loyalty: card.loyalty,
                oracle_id: card.oracle_id,
                card_faces: card.card_faces,
                edhrec_rank: card.edhrec_rank,
                prices: card.prices,
                legalities: card.legalities,
                is_foil: card.foil,
                is_nonfoil: card.nonfoil
            }
        }));

        const { error } = await supabase
            .from("reference_cards")
            .upsert(batch, { onConflict: "game,external_id" });

        if (error) console.error("Error upserting MTG batch:", error);
        console.log(`Synced MTG batch ${i / BATCH_SIZE + 1} of ${Math.ceil(cards.length / BATCH_SIZE)}`);
    }

    return new Response(JSON.stringify({ success: true, count: cards.length }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}

async function syncYugioh(supabase: any) {
    console.log("Starting Yu-Gi-Oh! cards sync with set extraction...");
    const res = await fetch("https://db.ygoprodeck.com/api/v7/cardinfo.php");
    const data = await res.json();
    const cards = data.data;

    // Extract unique sets from card data
    const setsMap = new Map();
    cards.forEach((card: any) => {
        card.card_sets?.forEach((set: any) => {
            if (!setsMap.has(set.set_code)) {
                setsMap.set(set.set_code, {
                    game: "yugioh",
                    code: set.set_code,
                    name: set.set_name,
                    rarity: set.set_rarity,
                    price: set.set_price
                });
            }
        });
    });

    const setsBatch = Array.from(setsMap.values()).map(s => ({
        game: "yugioh",
        code: s.code,
        name: s.name,
        metadata: { rarity: s.rarity, price: s.price }
    }));

    await supabase.from("reference_sets").upsert(setsBatch, { onConflict: "game,code" });

    const BATCH_SIZE = 500;
    for (let i = 0; i < cards.length; i += BATCH_SIZE) {
        const batch = cards.slice(i, i + BATCH_SIZE).map((card: any) => ({
            game: "yugioh",
            external_id: String(card.id),
            name: card.name,
            image_url: card.card_images?.[0]?.image_url || "",
            type_line: card.type,
            oracle_text: card.desc,
            atk: card.atk,
            def: card.def,
            level: card.level,
            attribute: card.attribute,
            race: card.race,
            market_price: card.card_prices?.[0]?.tcgplayer_price || null,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            metadata: {
                archetype: card.archetype,
                frameType: card.frameType,
                card_sets: card.card_sets,
                banlist_info: card.banlist_info,
                card_images: card.card_images,
                card_prices: card.card_prices,
                scale: card.scale,
                linkval: card.linkval,
                linkmarkers: card.linkmarkers
            }
        }));

        const { error } = await supabase
            .from("reference_cards")
            .upsert(batch, { onConflict: "game,external_id" });

        if (error) console.error("Error upserting YGO batch:", error);
    }

    return new Response(JSON.stringify({ success: true, count: cards.length }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}

async function syncPokemonSets(supabase: any) {
    console.log("Syncing Pokémon Sets...");
    const res = await fetch("https://api.pokemontcg.io/v2/sets");
    const data = await res.json();
    const sets = data.data.map((set: any) => ({
        game: "pokemon",
        code: set.id,
        name: set.name,
        release_date: set.releaseDate.replace(/\//g, "-"),
        total_cards: set.total,
        icon_url: set.images?.symbol,
        metadata: {
            series: set.series,
            printedTotal: set.printedTotal,
            ptcgoCode: set.ptcgoCode,
            updatedAt: set.updatedAt,
            images: set.images
        }
    }));

    const { error } = await supabase.from("reference_sets").upsert(sets, { onConflict: "game,code" });
    if (error) console.error("Error syncing Pokémon sets:", error);
}

async function syncPokemon(supabase: any) {
    console.log("Starting Pokémon cards sync with granular pricing...");
    let page = 1;
    let hasMore = true;
    let totalSynced = 0;
    const pageSize = 250;

    while (hasMore) {
        console.log(`Fetching Pokémon page ${page}...`);
        const res = await fetch(`https://api.pokemontcg.io/v2/cards?page=${page}&pageSize=${pageSize}`);
        const data = await res.json();
        const cards = data.data;

        if (!cards || cards.length === 0) {
            hasMore = false;
            break;
        }

        const batch = cards.map((card: any) => ({
            game: "pokemon",
            external_id: card.id,
            name: card.name,
            image_url: card.images?.large || card.images?.small || "",
            set_name: card.set?.name || "",
            set_code: card.set?.id || "",
            collector_number: card.number,
            rarity: card.rarity,
            type_line: card.supertype + (card.subtypes ? " - " + card.subtypes.join(", ") : ""),
            market_price: card.tcgplayer?.prices?.holofoil?.market || 
                          card.tcgplayer?.prices?.normal?.market || 
                          card.tcgplayer?.prices?.unlimitedHolofoil?.market || null,
            low_price: card.tcgplayer?.prices?.holofoil?.low || 
                       card.tcgplayer?.prices?.normal?.low || null,
            mid_price: card.tcgplayer?.prices?.holofoil?.mid || 
                       card.tcgplayer?.prices?.normal?.mid || null,
            high_price: card.tcgplayer?.prices?.holofoil?.high || 
                        card.tcgplayer?.prices?.normal?.high || null,
            tcgplayer_id: card.tcgplayer?.url ? card.tcgplayer.url.split("/").pop() : null,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            metadata: {
                hp: card.hp,
                types: card.types,
                attacks: card.attacks,
                weaknesses: card.weaknesses,
                retreatCost: card.retreatCost,
                rarity: card.rarity,
                artist: card.artist,
                flavorText: card.flavorText,
                rules: card.rules,
                regulationMark: card.regulationMark,
                tcgplayer: card.tcgplayer,
                cardmarket: card.cardmarket,
                evolvesFrom: card.evolvesFrom,
                evolvesTo: card.evolvesTo,
                abilities: card.abilities
            }
        }));

        const { error } = await supabase
            .from("reference_cards")
            .upsert(batch, { onConflict: "game,external_id" });

        if (error) {
            console.error(`Error upserting Pokémon batch for page ${page}:`, error);
        } else {
            totalSynced += cards.length;
            console.log(`Synced Pokémon page ${page} (${cards.length} cards)`);
        }

        if (cards.length < pageSize) {
            hasMore = false;
        } else {
            page++;
            // Small delay to respect rate limits if needed, though 250 per page is quite efficient
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }

    return new Response(JSON.stringify({ success: true, count: totalSynced }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}

async function syncOnepiece(supabase: any) {
    console.log("Starting One Piece sync from optcgapi.com...");
    try {
        const setCardsRes = await fetch("https://optcgapi.com/api/allSetCards/");
        const stCardsRes = await fetch("https://optcgapi.com/api/allSTCards/");
        
        const setCards = await setCardsRes.json();
        const stCards = await stCardsRes.json();
        const cards = [...setCards, ...stCards];

        const BATCH_SIZE = 500;
        let totalSynced = 0;

        for (let i = 0; i < cards.length; i += BATCH_SIZE) {
            const batch = cards.slice(i, i + BATCH_SIZE).map((card: any) => ({
                game: "onepiece",
                external_id: card.card_id || `op-${crypto.randomUUID()}`,
                name: card.card_name,
                image_url: card.card_image || "",
                set_name: card.card_set || "",
                set_code: card.set_id || "",
                rarity: card.rarity,
                type_line: card.card_type || "Character",
                oracle_text: card.card_text || "",
                mana_cost: String(card.cost || ""),
                colors: card.color ? [card.color] : [],
                atk: card.power || null,
                metadata: {
                    counter: card.counter,
                    attribute: card.attribute,
                    traits: card.traits,
                    rarity: card.rarity,
                    artist: card.artist,
                    category: card.category,
                    expansion: card.expansion,
                    ability_type: card.ability_type
                },
                market_price: card.market_price || null,
                price_updated_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            }));

            const { error } = await supabase
                .from("reference_cards")
                .upsert(batch, { onConflict: "game,external_id" });

            if (error) {
                console.error("Error upserting One Piece batch:", error);
            } else {
                totalSynced += batch.length;
                console.log(`Synced One Piece batch ${i / BATCH_SIZE + 1} of ${Math.ceil(cards.length / BATCH_SIZE)}`);
            }
        }

        return new Response(JSON.stringify({ success: true, count: totalSynced }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    } catch (error: any) {
        console.error("One Piece sync failed:", error);
        throw error;
    }
}

async function syncLorcanaSets(supabase: any) {
    console.log("Syncing Lorcana Sets...");
    const res = await fetch("https://api.lorcast.com/v0/sets");
    const data = await res.json();
    const sets = data.map((set: any) => ({
        game: "lorcana",
        code: set.code || set.id,
        name: set.name,
        release_date: set.released_at,
        total_cards: set.card_count,
        metadata: {
            set_type: set.set_type
        }
    }));

    const { error } = await supabase.from("reference_sets").upsert(sets, { onConflict: "game,code" });
    if (error) console.error("Error syncing Lorcana sets:", error);
}

async function syncLorcana(supabase: any) {
    console.log("Starting Lorcana cards sync with rich metadata...");
    try {
        // Lorcast provides a bulk-style cards endpoint
        const res = await fetch("https://api.lorcast.com/v0/cards");
        const cards = await res.json();

        const BATCH_SIZE = 500;
        let totalSynced = 0;

        for (let i = 0; i < cards.length; i += BATCH_SIZE) {
            const batch = cards.slice(i, i + BATCH_SIZE).map((card: any) => ({
                game: "lorcana",
                external_id: card.id || `${card.set}-${card.number}`,
                name: card.name,
                image_url: card.image_uris?.digital?.normal || card.image_uris?.digital?.large || "",
                set_name: card.set_name || card.set,
                set_code: card.set,
                collector_number: card.number,
                rarity: card.rarity,
                type_line: card.type?.join(" ") || "",
                oracle_text: card.rules_text || "",
                mana_cost: String(card.cost || ""),
                colors: card.color ? [card.color] : [],
                atk: card.strength || null,
                metadata: {
                    willpower: card.willpower,
                    lore: card.lore,
                    classifications: card.classifications,
                    rarity: card.rarity,
                    artist: card.illustrator,
                    franchise: card.franchise,
                    story: card.story,
                    abilities: card.abilities,
                    body_text: card.body_text,
                    flavor_text: card.flavor_text
                },
                market_price: card.prices?.usd || null,
                price_updated_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            }));

            const { error } = await supabase
                .from("reference_cards")
                .upsert(batch, { onConflict: "game,external_id" });

            if (error) {
                console.error("Error upserting Lorcana batch:", error);
            } else {
                totalSynced += batch.length;
                console.log(`Synced Lorcana batch ${i / BATCH_SIZE + 1} of ${Math.ceil(cards.length / BATCH_SIZE)}`);
            }
        }

        return new Response(JSON.stringify({ success: true, count: totalSynced }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    } catch (error: any) {
        console.error("Lorcana sync failed:", error);
        throw error;
    }
}
