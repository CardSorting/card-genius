
# AI Judge -- Rulings Assistant for Tournament Play

## Overview
Add a chat-based "AI Judge" feature where users can ask game-specific ruling questions and get accurate, sourced answers. This acts as a portable rules reference for all four supported TCGs (Pokemon, MTG, Yu-Gi-Oh!, One Piece).

## How It Works
- Users open a dedicated **Judge** tab from the bottom navigation bar (replacing or alongside existing tabs)
- A chat interface lets them type ruling questions (e.g., "Can I activate Mirror Force during the Damage Step?")
- The AI responds with the ruling, citing the relevant game rules section
- Conversation history persists per session so users can ask follow-ups
- The AI automatically adapts its knowledge base to the currently selected game

## Architecture

### 1. New Edge Function: `supabase/functions/judge-ruling/index.ts`
- Accepts `{ game, messages }` from the client
- Prepends a game-specific system prompt with comprehensive ruling knowledge:
  - **MTG**: Comprehensive Rules reference, stack/priority, layers, state-based actions, tournament shortcuts
  - **Yu-Gi-Oh!**: Chains, SEGOC, damage step timing, PSCT conjunctions, missing timing, fast effect chart
  - **Pokemon**: attack resolution, ability timing, Supporter rules, Prize mechanics, VSTAR/ex rules
  - **One Piece**: DON!! attachment timing, Counter steps, trigger resolution, blocker rules, Leader effects
- Streams response via SSE using the Lovable AI gateway (`google/gemini-3-flash-preview`)
- Handles 429/402 rate limit errors gracefully

### 2. New Page: `src/pages/Judge.tsx`
- Clean chat UI with message bubbles (user on right, AI judge on left)
- Game-aware header showing the current game's judge persona (e.g., "MTG Head Judge", "OPTCG Judge")
- Text input with send button at the bottom
- Streaming token-by-token rendering using `react-markdown` for formatted rulings
- Session-scoped message history (no database persistence needed -- keeps it lightweight)
- Loading indicator while AI responds

### 3. Navigation Update
- Add a new nav item in `AppLayout.tsx`: `{ to: "/dashboard/judge", icon: Gavel, label: "Judge" }`
- Add route in `App.tsx`: `<Route path="/dashboard/judge" element={<Judge />} />`

### 4. Game-Specific System Prompts
Each game gets a tailored system prompt stored in the edge function that instructs the AI to:
- Always cite the specific rule number or document section
- Distinguish between official rulings and interpretive guidance
- Flag when a ruling may vary by tournament policy (REL levels for MTG, etc.)
- Respond concisely in a "judge call" format suitable for mid-tournament use

## Technical Details

### Edge Function Structure
```
supabase/functions/judge-ruling/index.ts
```
- CORS headers for browser access
- `verify_jwt = false` in config.toml with manual auth check
- Uses `LOVABLE_API_KEY` (already configured) with streaming enabled
- Model: `google/gemini-3-flash-preview` for fast, accurate responses

### Files to Create
- `src/pages/Judge.tsx` -- Chat UI page
- `supabase/functions/judge-ruling/index.ts` -- Backend AI function

### Files to Modify
- `src/App.tsx` -- Add Judge route
- `src/components/AppLayout.tsx` -- Add Judge nav item (6 tabs total)

### No Database Changes Required
Conversations are session-only (in React state). No new tables needed.
