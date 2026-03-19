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
    // Note: PokemonTCG.io bulk sync usually requires multiple paginated calls or a specific bulk endpoint
    // For now, let's pull the first 1000 to demonstrate functionality
    const res = await fetch("https://api.pokemontcg.io/v2/cards?pageSize=250");
    const data = await res.json();
    const cards = data.data;

    const batch = cards.map((card: any) => ({
        game: "pokemon",
        external_id: card.id,
        name: card.name,
        image_url: card.images?.large || "",
        set_name: card.set?.name || "",
        set_code: card.set?.id || "",
        collector_number: card.number,
        rarity: card.rarity,
        type_line: card.supertype + " - " + (card.subtypes?.join(", ") || ""),
        market_price: card.tcgplayer?.prices?.holofoil?.market || card.tcgplayer?.prices?.normal?.market || null,
        price_updated_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        metadata: {
            hp: card.hp,
            types: card.types,
            attacks: card.attacks,
            weaknesses: card.weaknesses,
            retreatCost: card.retreatCost
        }
    }));

    const { error } = await supabase
        .from("reference_cards")
        .upsert(batch, { onConflict: "game,external_id" });

    if (error) throw error;

    return new Response(JSON.stringify({ success: true, count: cards.length }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}
