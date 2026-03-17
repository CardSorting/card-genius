# Backend Resilience

The `scan-card` Edge Function is a production-hardened micro-service designed to withstand unreliable network conditions and upstream API instability.

## Circuit Breakers (`HealthManager`)

To prevent cascading failures when external TCG providers (Scryfall, TCGPlayer, etc.) experience outages, we implement a circuit breaker pattern.

-   **Monitoring**: The `HealthManager` tracks 5xx response codes and fetch timeouts per service.
-   **Failure Threshold**: 3 consecutive failures trip the breaker.
-   **Cool-off Period**: When tripped, all requests to that service are automatically bypassed for 5 minutes.

## Request Deduplication (`RequestDeduplicator`)

Identical scan requests (determined by image pHash) are deduplicated at the edge to save compute and prevent redundant AI calls.

-   **Mechanism**: A memory-backed `Set` tracks active pHashes.
-   **Cooldown**: Prevents the same image from being processed more than once every 1000ms.

## Smart Quotas (`checkUserQuota`)

A Supabase-backed distributed rate limiter prevents API abuse.

-   **Window-Based**: Tracks scans per user across rolling windows.
-   **Tier-Aware**: Different limits for Anonymous vs. Authenticated users.

## Expert Pass (Recursive Recovery)

For low-confidence scans (where the AI is unsure of the card variant), the system triggers an "Expert Pass."

-   **Workflow**: The request is re-queued with specialized prompt parameters and higher temperature to force variant disambiguation.
-   **Fallback**: If the expert pass still yields low confidence, the system falls back to a generic manual entry candidate.
