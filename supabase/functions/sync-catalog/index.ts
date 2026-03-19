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
            return await syncMtg(supabaseClient);
        } else if (game === "yugioh") {
            return await syncYugioh(supabaseClient);
        } else if (game === "pokemon") {
            return await syncPokemon(supabaseClient);
        } else if (game === "onepiece") {
            return await syncOnepiece(supabaseClient);
        } else if (game === "sports") {
            return await syncSports(supabaseClient);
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

async function syncMtg(supabase: any) {
    console.log("Starting MTG sync from Scryfall bulk data...");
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
            oracle_text: card.oracle_text || card.card_faces?.[0]?.oracle_text || "",
            mana_cost: card.mana_cost || card.card_faces?.[0]?.mana_cost || "",
            cmc: card.cmc,
            colors: card.colors || [],
            color_identity: card.color_identity || [],
            market_price: card.prices?.usd || null,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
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
    console.log("Starting Yu-Gi-Oh! sync from YGOPRODeck API...");
    const res = await fetch("https://db.ygoprodeck.com/api/v7/cardinfo.php");
    const data = await res.json();
    const cards = data.data;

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

async function syncPokemon(supabase: any) {
    console.log("Starting Pokémon sync from PokemonTCG.io API...");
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

async function syncSports(supabase: any) {
    console.log("Seeding comprehensive Sports cards...");
    const sampleCards = [
        // Basketball
        {
            game: "sports",
            external_id: "MJ-1986-FLEER-57",
            name: "Michael Jordan",
            image_url: "https://images.tcdb.com/i/cache/RR/1113.jpg",
            set_name: "1986 Fleer",
            set_code: "1986-FLEER",
            collector_number: "57",
            rarity: "Rookie",
            type_line: "Base",
            metadata: { sport: "basketball", player: "Michael Jordan", year: "1986", brand: "Fleer", team: "Chicago Bulls" },
            market_price: 150000.00,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        {
            game: "sports",
            external_id: "LBJ-2003-TOPPS-CHROME-111",
            name: "LeBron James",
            image_url: "https://images.tcdb.com/i/cache/RR/14234.jpg",
            set_name: "2003 Topps Chrome",
            set_code: "2003-TOPPS-CHROME",
            collector_number: "111",
            rarity: "Rookie",
            type_line: "Base",
            metadata: { sport: "basketball", player: "LeBron James", year: "2003", brand: "Topps Chrome", team: "Cleveland Cavaliers" },
            market_price: 15000.00,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        {
            game: "sports",
            external_id: "KB-1996-TOPPS-CHROME-138",
            name: "Kobe Bryant",
            image_url: "https://images.tcdb.com/i/cache/RR/2345.jpg",
            set_name: "1996 Topps Chrome",
            set_code: "1996-TOPPS-CHROME",
            collector_number: "138",
            rarity: "Rookie",
            type_line: "Base",
            metadata: { sport: "basketball", player: "Kobe Bryant", year: "1996", brand: "Topps Chrome", team: "Los Angeles Lakers" },
            market_price: 8000.00,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        // Baseball
        {
            game: "sports",
            external_id: "MM-1952-TOPPS-311",
            name: "Mickey Mantle",
            image_url: "https://images.tcdb.com/i/cache/RR/10134.jpg",
            set_name: "1952 Topps",
            set_code: "1952-TOPPS",
            collector_number: "311",
            rarity: "Legendary",
            type_line: "Base",
            metadata: { sport: "baseball", player: "Mickey Mantle", year: "1952", brand: "Topps", team: "New York Yankees" },
            market_price: 12600000.00,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        {
            game: "sports",
            external_id: "HW-1909-T206",
            name: "Honus Wagner",
            image_url: "https://images.tcdb.com/i/cache/RR/1.jpg",
            set_name: "1909-11 T206",
            set_code: "T206",
            collector_number: "N/A",
            rarity: "Mythic",
            type_line: "Tobacco Card",
            metadata: { sport: "baseball", player: "Honus Wagner", year: "1909", brand: "American Tobacco Co", team: "Pittsburgh Pirates" },
            market_price: 7250000.00,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        {
            game: "sports",
            external_id: "BR-1933-GOUDEY-144",
            name: "Babe Ruth",
            image_url: "https://images.tcdb.com/i/cache/RR/555.jpg",
            set_name: "1933 Goudey",
            set_code: "1933-GOUDEY",
            collector_number: "144",
            rarity: "Legendary",
            type_line: "Base",
            metadata: { sport: "baseball", player: "Babe Ruth", year: "1933", brand: "Goudey", team: "New York Yankees" },
            market_price: 500000.00,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        // Football
        {
            game: "sports",
            external_id: "TB-2000-PLAYOFF-CONTENDERS-144",
            name: "Tom Brady",
            image_url: "https://images.tcdb.com/i/cache/RR/18413.jpg",
            set_name: "2000 Playoff Contenders",
            set_code: "2000-PLAYOFF-CONTENDERS",
            collector_number: "144",
            rarity: "Rookie Autograph",
            type_line: "Autograph",
            metadata: { sport: "football", player: "Tom Brady", year: "2000", brand: "Playoff Contenders", team: "New England Patriots" },
            market_price: 2000000.00,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        {
            game: "sports",
            external_id: "JM-1986-TOPPS-161",
            name: "Jerry Rice",
            image_url: "https://images.tcdb.com/i/cache/RR/888.jpg",
            set_name: "1986 Topps",
            set_code: "1986-TOPPS",
            collector_number: "161",
            rarity: "Rookie",
            type_line: "Base",
            metadata: { sport: "football", player: "Jerry Rice", year: "1986", brand: "Topps", team: "San Francisco 49ers" },
            market_price: 5000.00,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        // Soccer
        {
            game: "sports",
            external_id: "PELE-1958-ALIFABOLAGET-71",
            name: "Pelé",
            image_url: "https://images.tcdb.com/i/cache/RR/10.jpg",
            set_name: "1958 Alifabolaget",
            set_code: "1958-ALIFABOLAGET",
            collector_number: "71",
            rarity: "Rookie",
            type_line: "Base",
            metadata: { sport: "soccer", player: "Pelé", year: "1958", brand: "Alifabolaget", team: "Brazil" },
            market_price: 1300000.00,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        {
            game: "sports",
            external_id: "LM-2004-PANINI-MEGA-CRACKS-71",
            name: "Lionel Messi",
            image_url: "https://images.tcdb.com/i/cache/RR/99.jpg",
            set_name: "2004 Panini Mega Cracks",
            set_code: "2004-PANINI",
            collector_number: "71Bis",
            rarity: "Rookie",
            type_line: "Base",
            metadata: { sport: "soccer", player: "Lionel Messi", year: "2004", brand: "Panini", team: "FC Barcelona" },
            market_price: 300000.00,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        // Hockey
        {
            game: "sports",
            external_id: "WG-1979-OPC-18",
            name: "Wayne Gretzky",
            image_url: "https://images.tcdb.com/i/cache/RR/18.jpg",
            set_name: "1979 O-Pee-Chee",
            set_code: "1979-OPC",
            collector_number: "18",
            rarity: "Rookie",
            type_line: "Base",
            metadata: { sport: "hockey", player: "Wayne Gretzky", year: "1979", brand: "O-Pee-Chee", team: "Edmonton Oilers" },
            market_price: 3750000.00,
            price_updated_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        }
    ];

    const BATCH_SIZE = 100;
    for (let i = 0; i < sampleCards.length; i += BATCH_SIZE) {
        const batch = sampleCards.slice(i, i + BATCH_SIZE);
        const { error } = await supabase
            .from("reference_cards")
            .upsert(batch, { onConflict: "game,external_id" });

        if (error) console.error("Error upserting Sports batch:", error);
    }

    return new Response(JSON.stringify({ success: true, count: sampleCards.length }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}
