export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      admin_emails: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      art_submissions: {
        Row: {
          admin_notes: string | null
          assigned_to: string | null
          created_at: string
          customer_email: string | null
          id: string
          image_url: string
          notes: string | null
          playmat_size: string
          playmat_stitching: string | null
          playmat_thickness: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          assigned_to?: string | null
          created_at?: string
          customer_email?: string | null
          id?: string
          image_url: string
          notes?: string | null
          playmat_size?: string
          playmat_stitching?: string | null
          playmat_thickness?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          assigned_to?: string | null
          created_at?: string
          customer_email?: string | null
          id?: string
          image_url?: string
          notes?: string | null
          playmat_size?: string
          playmat_stitching?: string | null
          playmat_thickness?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      collections: {
        Row: {
          abilities: Json | null
          ancient_trait: Json | null
          archetype: string | null
          artist: string | null
          atk: number | null
          attacks: Json | null
          attribute: string | null
          card_id: string
          card_image_url: string | null
          card_name: string
          card_number: string | null
          card_race: string | null
          card_set: string | null
          card_type: string | null
          cmc: number | null
          color_identity: string[] | null
          created_at: string
          def: number | null
          defense_stats: string | null
          description: string | null
          energy_type: string | null
          evolves_from: string | null
          flavor_text: string | null
          frame_type: string | null
          game: string
          hp: string | null
          id: string
          legalities: Json | null
          level: number | null
          link_markers: string[] | null
          link_value: number | null
          loyalty: string | null
          mana_cost: string | null
          market_price: number | null
          oracle_text: string | null
          pendulum_scale: number | null
          pendulum_text: string | null
          power: string | null
          price_source: string | null
          price_updated_at: string | null
          quantity: number
          rarity: string | null
          raw_type: string | null
          regulation_mark: string | null
          resistances: Json | null
          retreat_cost: number | null
          rules: string[] | null
          subcollection_id: string | null
          subtypes: string[] | null
          toughness: string | null
          updated_at: string
          user_id: string
          user_photo_url: string | null
          user_price: number | null
          watermark: string | null
          weaknesses: Json | null
        }
        Insert: {
          abilities?: Json | null
          ancient_trait?: Json | null
          archetype?: string | null
          artist?: string | null
          atk?: number | null
          attacks?: Json | null
          attribute?: string | null
          card_id: string
          card_image_url?: string | null
          card_name: string
          card_number?: string | null
          card_race?: string | null
          card_set?: string | null
          card_type?: string | null
          cmc?: number | null
          color_identity?: string[] | null
          created_at?: string
          def?: number | null
          defense_stats?: string | null
          description?: string | null
          energy_type?: string | null
          evolves_from?: string | null
          flavor_text?: string | null
          frame_type?: string | null
          game?: string
          hp?: string | null
          id?: string
          legalities?: Json | null
          level?: number | null
          link_markers?: string[] | null
          link_value?: number | null
          loyalty?: string | null
          mana_cost?: string | null
          market_price?: number | null
          oracle_text?: string | null
          pendulum_scale?: number | null
          pendulum_text?: string | null
          power?: string | null
          price_source?: string | null
          price_updated_at?: string | null
          quantity?: number
          rarity?: string | null
          raw_type?: string | null
          regulation_mark?: string | null
          resistances?: Json | null
          retreat_cost?: number | null
          rules?: string[] | null
          subcollection_id?: string | null
          subtypes?: string[] | null
          toughness?: string | null
          updated_at?: string
          user_id: string
          user_photo_url?: string | null
          user_price?: number | null
          watermark?: string | null
          weaknesses?: Json | null
        }
        Update: {
          abilities?: Json | null
          ancient_trait?: Json | null
          archetype?: string | null
          artist?: string | null
          atk?: number | null
          attacks?: Json | null
          attribute?: string | null
          card_id?: string
          card_image_url?: string | null
          card_name?: string
          card_number?: string | null
          card_race?: string | null
          card_set?: string | null
          card_type?: string | null
          cmc?: number | null
          color_identity?: string[] | null
          created_at?: string
          def?: number | null
          defense_stats?: string | null
          description?: string | null
          energy_type?: string | null
          evolves_from?: string | null
          flavor_text?: string | null
          frame_type?: string | null
          game?: string
          hp?: string | null
          id?: string
          legalities?: Json | null
          level?: number | null
          link_markers?: string[] | null
          link_value?: number | null
          loyalty?: string | null
          mana_cost?: string | null
          market_price?: number | null
          oracle_text?: string | null
          pendulum_scale?: number | null
          pendulum_text?: string | null
          power?: string | null
          price_source?: string | null
          price_updated_at?: string | null
          quantity?: number
          rarity?: string | null
          raw_type?: string | null
          regulation_mark?: string | null
          resistances?: Json | null
          retreat_cost?: number | null
          rules?: string[] | null
          subcollection_id?: string | null
          subtypes?: string[] | null
          toughness?: string | null
          updated_at?: string
          user_id?: string
          user_photo_url?: string | null
          user_price?: number | null
          watermark?: string | null
          weaknesses?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "collections_subcollection_id_fkey"
            columns: ["subcollection_id"]
            isOneToOne: false
            referencedRelation: "subcollections"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_items: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          listing_id: string
        }
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          listing_id: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          listing_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_items_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_items_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "shop_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          buyer_id: string
          created_at: string
          id: string
          seller_id: string
          updated_at: string
        }
        Insert: {
          buyer_id: string
          created_at?: string
          id?: string
          seller_id: string
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          created_at?: string
          id?: string
          seller_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      deck_cards: {
        Row: {
          atk: number | null
          attribute: string | null
          card_id: string
          card_image_url: string | null
          card_name: string
          card_number: string | null
          card_race: string | null
          card_set: string | null
          card_type: string | null
          cmc: number | null
          color_identity: string[] | null
          created_at: string
          deck_id: string
          def: number | null
          energy_type: string | null
          game: string
          id: string
          level: number | null
          mana_cost: string | null
          oracle_text: string | null
          quantity: number
          rarity: string | null
        }
        Insert: {
          atk?: number | null
          attribute?: string | null
          card_id: string
          card_image_url?: string | null
          card_name: string
          card_number?: string | null
          card_race?: string | null
          card_set?: string | null
          card_type?: string | null
          cmc?: number | null
          color_identity?: string[] | null
          created_at?: string
          deck_id: string
          def?: number | null
          energy_type?: string | null
          game?: string
          id?: string
          level?: number | null
          mana_cost?: string | null
          oracle_text?: string | null
          quantity?: number
          rarity?: string | null
        }
        Update: {
          atk?: number | null
          attribute?: string | null
          card_id?: string
          card_image_url?: string | null
          card_name?: string
          card_number?: string | null
          card_race?: string | null
          card_set?: string | null
          card_type?: string | null
          cmc?: number | null
          color_identity?: string[] | null
          created_at?: string
          deck_id?: string
          def?: number | null
          energy_type?: string | null
          game?: string
          id?: string
          level?: number | null
          mana_cost?: string | null
          oracle_text?: string | null
          quantity?: number
          rarity?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deck_cards_deck_id_fkey"
            columns: ["deck_id"]
            isOneToOne: false
            referencedRelation: "decks"
            referencedColumns: ["id"]
          },
        ]
      }
      deck_votes: {
        Row: {
          created_at: string
          deck_id: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          deck_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          deck_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deck_votes_deck_id_fkey"
            columns: ["deck_id"]
            isOneToOne: false
            referencedRelation: "decks"
            referencedColumns: ["id"]
          },
        ]
      }
      decks: {
        Row: {
          archetype: string
          created_at: string
          format: string | null
          game: string
          id: string
          is_published: boolean
          name: string
          strategy_notes: string | null
          user_id: string
        }
        Insert: {
          archetype: string
          created_at?: string
          format?: string | null
          game?: string
          id?: string
          is_published?: boolean
          name: string
          strategy_notes?: string | null
          user_id: string
        }
        Update: {
          archetype?: string
          created_at?: string
          format?: string | null
          game?: string
          id?: string
          is_published?: boolean
          name?: string
          strategy_notes?: string | null
          user_id?: string
        }
        Relationships: []
      }
      global_scans: {
        Row: {
          card_image_url: string | null
          card_name: string
          card_number: string | null
          card_set: string | null
          created_at: string
          estimated_usd: number | null
          game: Database["public"]["Enums"]["game_type"]
          id: string
          rarity: string | null
          scanned_by: string | null
        }
        Insert: {
          card_image_url?: string | null
          card_name: string
          card_number?: string | null
          card_set?: string | null
          created_at?: string
          estimated_usd?: number | null
          game: Database["public"]["Enums"]["game_type"]
          id?: string
          rarity?: string | null
          scanned_by?: string | null
        }
        Update: {
          card_image_url?: string | null
          card_name?: string
          card_number?: string | null
          card_set?: string | null
          created_at?: string
          estimated_usd?: number | null
          game?: Database["public"]["Enums"]["game_type"]
          id?: string
          rarity?: string | null
          scanned_by?: string | null
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          read_at: string | null
          sender_id: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      muted_conversations: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "muted_conversations_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          listing_id: string | null
          order_id: string
          product_name: string
          product_type: string
          quantity: number
          unit_price: number
          variant_options: Json | null
        }
        Insert: {
          created_at?: string
          id?: string
          listing_id?: string | null
          order_id: string
          product_name: string
          product_type: string
          quantity?: number
          unit_price: number
          variant_options?: Json | null
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string | null
          order_id?: string
          product_name?: string
          product_type?: string
          quantity?: number
          unit_price?: number
          variant_options?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "shop_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          amount: number
          buyer_id: string
          created_at: string
          currency: string | null
          id: string
          listing_id: string | null
          seller_id: string
          shipping_address: Json | null
          shipping_amount: number | null
          status: string
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          tax_amount: number | null
          updated_at: string
        }
        Insert: {
          amount: number
          buyer_id: string
          created_at?: string
          currency?: string | null
          id?: string
          listing_id?: string | null
          seller_id: string
          shipping_address?: Json | null
          shipping_amount?: number | null
          status?: string
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          tax_amount?: number | null
          updated_at?: string
        }
        Update: {
          amount?: number
          buyer_id?: string
          created_at?: string
          currency?: string | null
          id?: string
          listing_id?: string | null
          seller_id?: string
          shipping_address?: Json | null
          shipping_amount?: number | null
          status?: string
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          tax_amount?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "shop_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          created_at: string
          id: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      shipping_profiles: {
        Row: {
          address: string | null
          apartment: string | null
          city: string | null
          country: string | null
          created_at: string
          email: string | null
          first_name: string | null
          id: string
          last_name: string | null
          state: string | null
          updated_at: string
          user_id: string
          zip: string | null
        }
        Insert: {
          address?: string | null
          apartment?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          state?: string | null
          updated_at?: string
          user_id: string
          zip?: string | null
        }
        Update: {
          address?: string | null
          apartment?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          state?: string | null
          updated_at?: string
          user_id?: string
          zip?: string | null
        }
        Relationships: []
      }
      shop_listings: {
        Row: {
          card_image_url: string | null
          card_name: string
          card_number: string | null
          card_set: string | null
          collection_id: string
          condition: string
          created_at: string
          game: string
          id: string
          notes: string | null
          price: number
          rarity: string | null
          shop_id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          card_image_url?: string | null
          card_name: string
          card_number?: string | null
          card_set?: string | null
          collection_id: string
          condition?: string
          created_at?: string
          game?: string
          id?: string
          notes?: string | null
          price: number
          rarity?: string | null
          shop_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          card_image_url?: string | null
          card_name?: string
          card_number?: string | null
          card_set?: string | null
          collection_id?: string
          condition?: string
          created_at?: string
          game?: string
          id?: string
          notes?: string | null
          price?: number
          rarity?: string | null
          shop_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_listings_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_listings_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shops: {
        Row: {
          banner_url: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          slug: string
          updated_at: string
          user_id: string
        }
        Insert: {
          banner_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug: string
          updated_at?: string
          user_id: string
        }
        Update: {
          banner_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sports_card_prices: {
        Row: {
          brand: string | null
          card_key: string
          card_number: string | null
          confidence: number
          created_at: string
          estimated_usd: number
          grade: string | null
          id: string
          image_url: string | null
          is_autograph: boolean | null
          is_graded: boolean | null
          is_memorabilia: boolean | null
          player: string
          scanned_by: string | null
          set_name: string | null
          source: string
          sport: string | null
          team: string | null
          variant: string | null
          year: string | null
        }
        Insert: {
          brand?: string | null
          card_key: string
          card_number?: string | null
          confidence?: number
          created_at?: string
          estimated_usd: number
          grade?: string | null
          id?: string
          image_url?: string | null
          is_autograph?: boolean | null
          is_graded?: boolean | null
          is_memorabilia?: boolean | null
          player: string
          scanned_by?: string | null
          set_name?: string | null
          source?: string
          sport?: string | null
          team?: string | null
          variant?: string | null
          year?: string | null
        }
        Update: {
          brand?: string | null
          card_key?: string
          card_number?: string | null
          confidence?: number
          created_at?: string
          estimated_usd?: number
          grade?: string | null
          id?: string
          image_url?: string | null
          is_autograph?: boolean | null
          is_graded?: boolean | null
          is_memorabilia?: boolean | null
          player?: string
          scanned_by?: string | null
          set_name?: string | null
          source?: string
          sport?: string | null
          team?: string | null
          variant?: string | null
          year?: string | null
        }
        Relationships: []
      }
      subcollections: {
        Row: {
          created_at: string
          game: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          game?: string
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          game?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
          id: string
        }
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
          id?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      user_carts: {
        Row: {
          created_at: string
          id: string
          items: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          items?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          items?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_reports: {
        Row: {
          admin_notes: string | null
          created_at: string
          details: string | null
          id: string
          reason: string
          reported_message_id: string | null
          reported_user_id: string
          reporter_id: string
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reported_message_id?: string | null
          reported_user_id: string
          reporter_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reported_message_id?: string | null
          reported_user_id?: string
          reporter_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_reports_reported_message_id_fkey"
            columns: ["reported_message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      reference_cards: {
        Row: {
          id: string
          game: Database["public"]["Enums"]["game_type"]
          external_id: string
          name: string
          image_url: string | null
          set_name: string | null
          set_code: string | null
          collector_number: string | null
          rarity: string | null
          type_line: string | null
          oracle_text: string | null
          mana_cost: string | null
          cmc: number | null
          colors: string[] | null
          color_identity: string[] | null
          atk: number | null
          def: number | null
          level: number | null
          attribute: string | null
          race: string | null
          market_price: number | null
          low_price: number | null
          mid_price: number | null
          high_price: number | null
          direct_low_price: number | null
          is_foil: boolean
          tcgplayer_id: string | null
          set_id: string | null
          sub_type: string | null
          metadata: Json
          price_updated_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          game: Database["public"]["Enums"]["game_type"]
          external_id: string
          name: string
          image_url?: string | null
          set_name?: string | null
          set_code?: string | null
          collector_number?: string | null
          rarity?: string | null
          type_line?: string | null
          oracle_text?: string | null
          mana_cost?: string | null
          cmc?: number | null
          colors?: string[] | null
          color_identity?: string[] | null
          atk?: number | null
          def?: number | null
          level?: number | null
          attribute?: string | null
          race?: string | null
          market_price?: number | null
          low_price?: number | null
          mid_price?: number | null
          high_price?: number | null
          direct_low_price?: number | null
          is_foil?: boolean
          tcgplayer_id?: string | null
          set_id?: string | null
          sub_type?: string | null
          metadata?: Json
          price_updated_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          game?: Database["public"]["Enums"]["game_type"]
          external_id?: string
          name?: string
          image_url?: string | null
          set_name?: string | null
          set_code?: string | null
          collector_number?: string | null
          rarity?: string | null
          type_line?: string | null
          oracle_text?: string | null
          mana_cost?: string | null
          cmc?: number | null
          colors?: string[] | null
          color_identity?: string[] | null
          atk?: number | null
          def?: number | null
          level?: number | null
          attribute?: string | null
          race?: string | null
          market_price?: number | null
          low_price?: number | null
          mid_price?: number | null
          high_price?: number | null
          direct_low_price?: number | null
          is_foil?: boolean
          tcgplayer_id?: string | null
          set_id?: string | null
          sub_type?: string | null
          metadata?: Json
          price_updated_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      reference_price_history: {
        Row: {
          id: string
          reference_card_id: string
          market_price: number | null
          low_price: number | null
          mid_price: number | null
          high_price: number | null
          recorded_at: string
        }
        Insert: {
          id?: string
          reference_card_id: string
          market_price?: number | null
          low_price?: number | null
          mid_price?: number | null
          high_price?: number | null
          recorded_at?: string
        }
        Update: {
          id?: string
          reference_card_id?: string
          market_price?: number | null
          low_price?: number | null
          mid_price?: number | null
          high_price?: number | null
          recorded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reference_price_history_reference_card_id_fkey"
            columns: ["reference_card_id"]
            isOneToOne: false
            referencedRelation: "reference_cards"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      sports_card_price_index: {
        Row: {
          avg_confidence: number | null
          avg_price_usd: number | null
          brand: string | null
          card_key: string | null
          card_number: string | null
          estimate_count: number | null
          grade: string | null
          image_url: string | null
          is_autograph: boolean | null
          is_graded: boolean | null
          is_memorabilia: boolean | null
          last_updated: string | null
          max_price_usd: number | null
          min_price_usd: number | null
          player: string | null
          set_name: string | null
          sport: string | null
          team: string | null
          variant: string | null
          year: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_sports_breakdown: {
        Args: never
        Returns: {
          count: number
          sport: string
        }[]
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      normalize_sports_key: { Args: { val: string }; Returns: string }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      game_type: "mtg" | "pokemon" | "yugioh" | "onepiece" | "sports"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      game_type: ["mtg", "pokemon", "yugioh", "onepiece", "sports"],
    },
  },
} as const
