# Frontend Computer Vision (CV) Pipeline

The Card Genius scanning engine utilizes a distributed CV architecture to achieve real-time performance on mobile devices while maintaining high accuracy.

## WebWorker Offloading (`scanner.worker.ts`)

To prevent main-thread jank and ensure a responsive 60FPS UI, all heavy math is offloaded to a dedicated WebWorker.

### Key Offloaded Operations:
1.  **Perspective Rectification**: Calculating homography matrices to flatten the card image.
2.  **Corner Detection**: Real-time tracking of the four card corners.
3.  **pHash Matching**: Generation of perceptual hashes for local history comparison.
4.  **Signal Analysis**: Calculating frame-level metrics:
    - **Blur Detection**: Using Laplacian variance.
    - **Glare Detection**: Identifying peak intensity clusters.
    - **Glint Detection**: Matching rapid intensity shifts between frames to identify foil cards.

## Temporal Stability (OCR Voting)

The "Temporal OCR Voting" algorithm ensures that transient camera movements don't trigger false identifications.

### Logic:
1.  **Accumulation**: The engine collects OCR results into a 150ms buffer.
2.  **Voting**: A "Winner" is determined by finding the most common card name in the buffer.
3.  **Confidence Check**: A scan is only officially registered if the same candidate wins for 3 consecutive buffer cycles.

## User Interface Feedback
- **Viewfinder Pulse**: The corner indicators pulse when a card is detected but "unstable" (low confidence).
- **Proactive Warnings**: Immediate UI overlays if the environment is too dark or the movement is too rapid (blur).
