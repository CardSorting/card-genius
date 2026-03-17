# Entity Resolution Engine

Entity resolution is the process of mapping messy real-world OCR and AI data to clean, canonical card records.

## Sports Card Normalization

Sports cards present a unique challenge due to the lack of "Set Codes" (unlike MTG or Pokemon) and the variety of player name formats.

### Normalization Logics:
1.  **Name Reversa**: Automatically maps "Ohtani, Shohei" to "Shohei Ohtani" and vice versa.
2.  **Initial Expansion**: Matches "R. Acuna Jr." with "Ronald Acuna Jr" using fuzzy tokenization.
3.  **Variant Extraction**: Identifies "Refractor," "Prizm," or "Numbered" variants by parsing the card background and text tokens simultaneously.

## Multi-TCG Entity Mapping

The system uses a unified identification interface to normalize data from Scryfall, TCGPlayer, Pokemontcg.io, and YGOPRODeck.

### Unified Interface:
-   **`card_id`**: Vendor-neutral UUID or a prefixed vendor ID.
-   **`energy_type`**: Maps "Colorless" (Pokemon) to "Generic" (MTG) conceptually for the UI.
-   **`price_source`**: Transparently logs whether a price came from a direct API or our "Market Consensus" index.

## High-Contrast Logic

For cards with gold foil or unusual textures (common in Japanese Pokemon SARs), the standard OCR often fails.

-   **Image Pre-processing**: The engine applies adaptive thresholding before OCR if a "Premium" glint is detected.
-   **Variant Mapping**: Heuristics are used to prioritize "Full Art" or "Alternate Art" candidates when the image dimensions and holographic data suggest a high-rarity card.
