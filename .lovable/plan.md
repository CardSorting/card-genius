

# Pokémon TCG Collection Manager & AI Deck Builder

## Overview
A camera-first app for scanning physical Pokémon cards, building a digital collection, and generating legal 60-card decks using only owned cards. Utility-first design — scan to deck in under 5 minutes.

---

## Pages & Navigation

### 1. **Auth (Login / Sign Up)**
- Email + password authentication
- Clean, minimal login screen with the app logo
- Redirects to Collection after login

### 2. **Collection (Home)**
- Grid view of all owned cards with quantities
- Search and filter by type, set, energy type, evolution stage
- Card detail view showing full card info from the Pokémon TCG API
- "Scan Card" floating action button always visible
- Badge showing total unique cards and total card count

### 3. **Card Scanner**
- Full-screen camera view with card-frame overlay
- Captures photo → sends to AI vision (Lovable AI) for identification
- AI extracts card name, set, and number from the image
- Cross-references against Pokémon TCG API for canonical match
- If confidence is low: shows top 3 candidates for user confirmation
- If match is confident: shows card preview with "Add to Collection" button
- Supports adding multiple copies (quantity selector)

### 4. **Deck Builder**
- Choose from 5+ predefined deck archetypes:
  - **Fire Aggro** — fast damage with Fire-type attackers
  - **Water Control** — defensive Water-type strategy
  - **Electric Rush** — speed-based Electric-type deck
  - **Grass Stall** — healing and tanking with Grass types
  - **Psychic Combo** — ability-based Psychic-type synergy
  - **Colorless Balanced** — flexible multi-type build
- AI generates a legal 60-card deck using only owned cards
- Enforces Pokémon TCG rules: max 4 copies of any card (except basic Energy), must include Pokémon + Trainer + Energy balance
- Shows the complete decklist grouped by Pokémon / Trainers / Energy
- Empty slots clearly shown if collection lacks cards — never invents or suggests purchases
- 1–3 bullet explanation of the deck strategy

### 5. **Saved Decks**
- List of all previously generated decks
- Each deck shows name, archetype, card count, and date created
- Tap to view full decklist
- Export as copyable text format
- Re-generate option to rebuild with updated collection

---

## Backend (Lovable Cloud + Supabase)

### Database Tables
- **profiles** — user info linked to auth
- **collections** — user_id, card_id (from API), quantity
- **decks** — user_id, name, archetype, strategy_notes, created_at
- **deck_cards** — deck_id, card_id, quantity

### Edge Functions
- **scan-card** — receives card image, sends to Lovable AI (Gemini) for OCR/identification, queries Pokémon TCG API for canonical match, returns candidates
- **build-deck** — receives archetype + user's collection, uses Lovable AI to compose a legal 60-card deck from owned cards only, returns decklist + explanation

### Auth
- Supabase Auth with email/password
- Row Level Security on all tables so users only access their own data

---

## Design Direction
- Dark theme with subtle Pokémon energy-type color accents
- Card-centric UI — cards displayed as visual thumbnails wherever possible
- Minimal chrome, generous whitespace, utility-first typography
- Camera scanner feels native and responsive
- Calm, trustworthy tone throughout — no gamification, no flashy animations

