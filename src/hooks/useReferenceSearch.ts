import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { type Game } from "./useGameContext";

export type ReferenceCard = {
    id: string;
    game: Game;
    external_id: string;
    name: string;
    image_url: string | null;
    set_name: string | null;
    set_code: string | null;
    collector_number: string | null;
    rarity: string | null;
    type_line: string | null;
    oracle_text: string | null;
    mana_cost: string | null;
    cmc: number | null;
    colors: string[] | null;
    color_identity: string[] | null;
    atk: number | null;
    def: number | null;
    level: number | null;
    attribute: string | null;
    race: string | null;
    market_price: number | null;
    low_price: number | null;
    mid_price: number | null;
    high_price: number | null;
    direct_low_price: number | null;
    is_foil: boolean;
    metadata: any;
};

export type SearchOptions = {
    game?: Game;
    set?: string;
    rarity?: string;
    sortBy?: "relevance" | "price_desc" | "price_asc";
    limit?: number;
    offset?: number;
};

export const useReferenceSearch = (query: string, options: SearchOptions = {}) => {
    const { game, set, rarity, sortBy = "relevance", limit = 40, offset = 0 } = options;

    return useQuery({
        queryKey: ["reference-search", query, game, set, rarity, sortBy, limit, offset],
        queryFn: async () => {
            const { data, error } = await supabase.rpc("search_reference_cards_v2" as any, {
                search_query: query,
                game_filter: game,
                set_filter: set,
                rarity_filter: rarity,
                sort_by: sortBy,
                limit_count: limit,
                offset_count: offset,
            });

            if (error) throw error;
            return data as unknown as ReferenceCard[];
        },
        enabled: query.length >= 2 || !!set || !!game,
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
};
