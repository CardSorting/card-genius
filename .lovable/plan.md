

## Plan: Mobile-Optimized Deck Builder + Fix Build Errors

### Build Error Fixes (Prerequisites)
1. **Collection.tsx Missing Imports** (lines 331, 343)
   - Add `Input` import from `@/components/ui/input`
   - Add `Check` icon import from `lucide-react`

2. **logistics-handler.test.ts Import Error**
   - Update the import to use proper module path with `.ts` extension

---

### Mobile Deck Builder Optimization

#### Target: Very small viewports (< 400px width)

**1. BuildSelection.tsx Changes**
- **Header**: Compress to single line, smaller text (`text-lg` → `text-base`)
- **Tab Triggers**: Text-only, remove icons on mobile, use `text-xs`
- **Mode Selection Cards**: 
  - Stack vertically on very small screens
  - Reduce padding (`p-4` → `p-2`)
  - Single-line title with inline description
  - Hide "Active" badge, use border only
- **Beginner Strategy Cards**: 
  - Horizontal layout with icon inline
  - Remove description on very small screens
  - Single-row text-only list option

**2. ManualBuildView.tsx Changes**
- **Search Bar**: Compact inline layout
- **Filter Panel**: Collapsible single row with icon-only toggles
- **Card Grid**: 2-column layout on smallest screens
- **Deck Sidebar**: Convert to sticky bottom bar on mobile showing count only

**3. SuggestionsView.tsx Changes**
- **Cards**: Compress metrics to inline badges
- **Key Cards**: Reduce to 3 visible with "+N more"

---

### Technical Implementation

```text
┌─────────────────────────────────────┐
│  Deck Builder  ·  60 cards         │  <- Inline header
├─────────────────────────────────────┤
│ [Auto] [Manual] [Beginner]         │  <- Text-only tabs
├─────────────────────────────────────┤
│ ○ Creative    ○ Max Win            │  <- Inline radio-style
├─────────────────────────────────────┤
│ [ Auto Build Full Deck ]           │  <- Full-width button
└─────────────────────────────────────┘
```

**Files to modify:**
- `src/pages/Collection.tsx` — Fix missing imports
- `src/components/deck-builder/BuildSelection.tsx` — Mobile compression
- `src/components/deck-builder/ManualBuildView.tsx` — Mobile stacking
- `src/components/deck-builder/SuggestionsView.tsx` — Inline metrics
- `supabase/functions/logistics-handler/logistics-handler.test.ts` — Fix import

