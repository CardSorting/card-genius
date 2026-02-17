import { type Json } from "@/integrations/supabase/types";

export type ScanCandidate = {
  card_id: string;
  card_name: string;
  card_image_url: string;
  card_set: string;
  card_number: string;
  card_type: string;
  energy_type: string;
  confidence: number;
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
  archetype?: string;
  description?: string;
  // MTG fields
  power?: string;
  toughness?: string;
  flavor_text?: string;
  keywords?: string[];
  produced_mana?: string[];
  full_type_line?: string;
  // YGO fields
  pendulum_scale?: number;
  pendulum_text?: string;
  link_value?: number;
  link_markers?: string[];
  // Global
  legalities?: Json;
  artist?: string;
  // MTG fields (Tier 4)
  loyalty?: string;
  defense_stats?: string;
  watermark?: string;
  // YGO fields (Tier 4)
  raw_type?: string;
  frame_type?: string;
};

export type ScanHistoryEntry = {
  card_name: string;
  card_image_url: string;
  confidence: number;
  auto_added: boolean;
};
