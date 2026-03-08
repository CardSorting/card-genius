

## Plan: Inline Manual Deck Builder (Remove Modal)

### Problem
On mobile, the manual deck builder's deck list appears as a fixed overlay modal (`fixed inset-0 z-[60]`). The user wants this as an inline, scrollable section within the page flow.

### Changes

**`src/components/deck-builder/ManualBuildView.tsx`**

1. **Remove the fixed bottom bar** (lines 319-338) and the **fixed overlay deck panel** (lines 342-407)
2. **Replace with inline layout**: Restructure as a single scrollable column:
   - Source toggle (collection/API)
   - Card search/grid area
   - Inline deck list section below the search results (always visible, collapsible)
   - Finish button at the bottom of the deck list
3. **Deck summary bar**: Replace the fixed sticky bar with an inline collapsible header showing card count + expand/collapse toggle
4. **Remove `fixed`, `z-50`, `z-[60]`, overlay backdrop** classes entirely
5. **Remove `h-[calc(100vh-...)]` and `overflow-hidden`** from the root container — let the whole view scroll naturally within AppLayout's scrollable `<main>`

### Layout (mobile)
```text
┌─────────────────────────────┐
│ [My Collection] [Search All]│  source toggle
├─────────────────────────────┤
│ 🔍 Search...    [A-Z] [⚙]  │  search bar
├─────────────────────────────┤
│ ┌───┐ ┌───┐ ┌───┐          │
│ │   │ │   │ │   │          │  card grid (scrolls naturally)
│ └───┘ └───┘ └───┘          │
├─────────────────────────────┤
│ ▼ Your Deck (12/60)  [Clear]│  collapsible header
│  Card Name 1        2x [+-]│
│  Card Name 2        1x [+-]│
│  [ ✓ Finish Deck ]         │  inline button
└─────────────────────────────┘
```

**Files to modify:**
- `src/components/deck-builder/ManualBuildView.tsx` — Remove modal/overlay, restructure as inline scrollable layout

