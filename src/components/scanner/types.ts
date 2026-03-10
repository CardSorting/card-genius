import { type Json } from "@/integrations/supabase/types";

export type CardPrices = {
  usd?: string;
  usd_foil?: string;
  eur?: string;
  eur_foil?: string;
  tix?: string;
  tcgplayer?: string;
  cardmarket?: string;
  ebay?: string;
  amazon?: string;
  coolstuffinc?: string;
};

export type ScanCandidate = {
  card_id: string;
  card_name: string;
  card_image_url: string;
  card_set: string;
  card_number: string;
  card_type: string;
  energy_type?: string;
  confidence: number;
  prices?: CardPrices;
  mana_cost?: string;
  color_identity?: string[];
  cmc?: number;
  rarity?: string;
  oracle_text?: string;
  atk?: number;
  def?: number;
  level?: number;
  attribute?: string;
  card_race?: string;
  hp?: string | number;
  abilities?: any[];
  attacks?: any[];
  weaknesses?: any[];
  retreat_cost?: number;
  evolves_from?: string;
  subtypes?: string[];
  archetype?: string;
  description?: string;
  power?: string;
  toughness?: string;
  flavor_text?: string;
  keywords?: string[];
  produced_mana?: string[];
  full_type_line?: string;
  pendulum_scale?: number;
  pendulum_text?: string;
  link_value?: number;
  link_markers?: string[];
  legalities?: Json;
  artist?: string;
  loyalty?: string;
  defense_stats?: string;
  watermark?: string;
  raw_type?: string;
  frame_type?: string;
  // Sports specific
  is_graded?: boolean;
  grade?: string;
  is_autograph?: boolean;
  is_memorabilia?: boolean;
  market_consensus?: string | null;
  trend?: "up" | "down" | "neutral";
  price_source?: string | null;
};

export type ScanHistoryEntry = {
  card_name: string;
  card_image_url: string;
  confidence: number;
  auto_added: boolean;
};
