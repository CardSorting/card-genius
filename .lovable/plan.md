

## Plan: Consolidate Visual Deck Scanner into Manual Builder

### Goal
When a user does a "visual deck scan" (camera/upload scan), instead of adding cards to the collection vault, it produces a new manual deck entry with the scanned cards. The scanner's deck-building mode gets merged into the Manual Builder page as an additional input method.

### Changes

**1. Add a "Scan" tab/mode to Manual Builder (`src/pages/ManualDeckBuilder.tsx`)**
- Add a camera/scan mode toggle (Camera icon) alongside the existing Import button in the header
- When activated, embed a lightweight scanner UI (camera viewfinder + upload button) inline within the manual builder
- Scanned cards get added directly to `manualDeck` state via `addToManualDeck` — same as API search results

**2. Create a lightweight scanner component (`src/components/deck-builder/DeckScanner.tsx`)**
- Extract the core scanning logic from `Scanner.tsx`: camera capture, image processing, `scan-card` edge function invocation, candidate selection
- Strip out all collection/vault/subcollection/deck-picker logic — scanned cards simply fire an `onCardScanned(card: ScanCandidate)` callback
- Reuse existing scanner sub-components: `ScannerViewfinder`, `ScannerFooter`, `ScannerCandidates`, `SuccessAnimation`, `ScannerStyles`
- Keep the camera hook (`useScannerCamera`), image processing utils, retry/caching logic

**3. Wire the callback in ManualDeckBuilder**
- `onCardScanned` maps the `ScanCandidate` to a `DeckCard` and calls `addToManualDeck`
- The deck list updates in real-time as cards are scanned, giving instant visual feedback

**4. Update Feature Hub navigation (`src/pages/FeatureHub.tsx`)**
- Update the Scanner entry description to mention it's now part of the Manual Builder, or redirect its "deck scan" action to `/dashboard/decks/manual-builder`
- Keep the standalone scanner route (`/dashboard/scanner`) for collection-only scanning (vault mode)

**5. Route and Scanner page cleanup**
- The standalone `Scanner.tsx` remains for vault/collection scanning
- Remove the deck-specific tabs (MTG/YGO/PKM deck picker) from the standalone scanner since deck building is now handled in Manual Builder
- Alternatively, add a quick link from Scanner's deck tabs → Manual Builder

### Architecture

```text
ManualDeckBuilder
├── Header (Back, Title, Import, Scan toggle)
├── [Scan Mode ON] → <DeckScanner onCardScanned={addToManualDeck} />
│   ├── ScannerViewfinder (camera)
│   ├── ScannerCandidates (pick card)
│   └── ScannerFooter (capture/upload)
├── [Scan Mode OFF] → <ManualBuildView /> (API search + deck list)
└── ResultView (on confirm)
```

### Files to Create/Modify
- **Create**: `src/components/deck-builder/DeckScanner.tsx` — extracted scan logic with `onCardScanned` callback
- **Modify**: `src/pages/ManualDeckBuilder.tsx` — add scan mode toggle, integrate `DeckScanner`
- **Modify**: `src/pages/FeatureHub.tsx` — update deck scan navigation/description
- **Modify**: `src/pages/Scanner.tsx` — remove deck-specific picker UI (simplify to vault-only)

