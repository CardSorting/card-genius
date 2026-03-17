# Card Genius Knowledge Base

Welcome to the internal engineering knowledge base for Card Genius. This documentation covers the architecture, algorithms, and infrastructure hardening implemented during the "Invincible Scanner" project.

## Core Pillars

### [Frontend Computer Vision](frontend-cv.md)
Detailed breakdown of the real-time scanning pipeline, WebWorker offloading, and temporal stability algorithms.

### [Backend Resilience](backend-resilience.md)
Exploration of the circuit breaker patterns, request deduplication, and distributed rate limiting that protect our Edge Functions.

### [Data Orchestration & Search](data-orchestration.md)
Technical details on pHash matching, semantic OCR search (Vector-Lite), and our unified telemetry system.

### [Entity Resolution Engine](entity-resolution.md)
Deep dive into our complex sports card normalization and multi-TCG entity mapping logic.

---

## Technical Debt & Future Vision
- **Recursive Expert Pass**: Currently implemented via AI, but could move to a specialized local model.
- **Session Hydration**: Enhancing the "Hot Cache" with edge-side pre-warming.
- **Sovereign Infrastructure**: Reducing dependency on external TCG APIs through local metadata sharding.
