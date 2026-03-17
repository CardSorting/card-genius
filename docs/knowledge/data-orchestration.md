# Data Orchestration & Search

Card Genius reduces LLM reliance by utilizing a tiered search strategy, moving from cheap local checks to expensive AI-based identification.

## Tiered Matching Strategy

1.  **pHash (Instant)**: Hamming distance check against the user's scan history. If the image is a near-match, the card is resolved in ~10ms.
2.  **Semantic OCR (Local-First)**: OCR strings are fuzzy-matched against a local "Hot Cache" of the most recently scanned sets.
3.  **Vector-Lite Search (Edge)**: OCR tokens are used to query a search index in Supabase before invoking the LLM.
4.  **AI Scrutiny (Fallback)**: Full Gemini-flash analysis for complex variants and unknown cards.

## pHash (Hamming Distance)

Images are represented as 64-bit integer perceptual hashes.

-   **Precision**: We use a threshold of `10` (Hamming distance) for a match.
-   **Storage**: pHashes are stored in the `global_scans` table, allowing for cross-user "Global Scan History" matches.

## Unified Telemetry System

Implemented in the `scan_telemetry` table, this system merges scan logs, error reports, and pricing consensus.

### Column Specification:
-   **`user_id`**: For user-specific auditing and quota enforcement.
-   **`method`**: Identifying which tier of the search strategy resolved the card.
-   **`latency_ms`**: End-to-end processing time for bottleneck identification.
-   **`metadata`**: Storing variant-specific JSON or circuit breaker trip logs.

## Session-Aware Batch Hydration

When a specific set (e.g., "Crown Zenith") is identified, the application proactively fetches common metadata for the entire set.

-   **Hot Cache**: Stored in LocalStorage/SQLite.
-   **Precision**: Metadata is sharded by set to keep the local memory footprint minimal.
