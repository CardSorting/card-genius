
/**
 * Calculates a perceptual hash (pHash) for an image data URL.
 * It resizes the image to 32x32, converts to grayscale, and computes a hash based on average pixel value.
 */
export const calculatePhash = async (imageDataUrl: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) {
                reject(new Error("Could not get canvas context"));
                return;
            }

            // Resize to 32x32 for hash calculation
            canvas.width = 32;
            canvas.height = 32;
            ctx.drawImage(img, 0, 0, 32, 32);

            const imageData = ctx.getImageData(0, 0, 32, 32);
            const data = imageData.data;
            let total = 0;

            // Calculate total brightness (grayscale)
            for (let i = 0; i < data.length; i += 4) {
                const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                total += avg;
            }

            const average = total / (32 * 32);
            let hash = "";

            // Generate hash: 1 if pixel >= average, 0 if < average
            for (let i = 0; i < data.length; i += 4) {
                const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                hash += avg >= average ? "1" : "0";
            }

            resolve(hash);
        };
        img.onerror = (err) => reject(err);
        img.src = imageDataUrl;
    });
};

/**
 * Compares two pHashes and returns a similarity score between 0 and 1.
 */
export const compareHashes = (hash1: string, hash2: string): number => {
    if (hash1.length !== hash2.length) return 0;
    let matchingBits = 0;
    for (let i = 0; i < hash1.length; i++) {
        if (hash1[i] === hash2[i]) matchingBits++;
    }
    return matchingBits / hash1.length;
};

/**
 * Checks if an image is likely too blurry for scanning.
 * Uses a simplified Laplacian variance check by comparing neighboring pixel differences.
 */
export const isBlurry = async (imageDataUrl: string): Promise<{ blurry: boolean; score: number }> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) return reject(new Error("No context"));

            // Smaller sample for performance
            canvas.width = 64;
            canvas.height = 64;
            ctx.drawImage(img, 0, 0, 64, 64);

            const { data } = ctx.getImageData(0, 0, 64, 64);
            let diffSum = 0;

            // Simple edge detection: sum of differences between adjacent pixels
            for (let i = 0; i < data.length - 4; i += 4) {
                const current = (data[i] + data[i + 1] + data[i + 2]) / 3;
                const next = (data[i + 4] + data[i + 5] + data[i + 6]) / 3;
                diffSum += Math.abs(current - next);
            }

            const score = diffSum / (64 * 64);
            // Heuristic threshold: lower score = more blurry. Relaxed from 10 to 5.
            resolve({ blurry: score < 5, score });
        };
        img.onerror = reject;
        img.src = imageDataUrl;
    });
};

/**
 * Checks average brightness of the image (0-255).
 */
export const getBrightness = async (imageDataUrl: string): Promise<number> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) return reject(new Error("No context"));

            canvas.width = 32;
            canvas.height = 32;
            ctx.drawImage(img, 0, 0, 32, 32);

            const { data } = ctx.getImageData(0, 0, 32, 32);
            let total = 0;
            for (let i = 0; i < data.length; i += 4) {
                total += (data[i] + data[i + 1] + data[i + 2]) / 3;
            }
            resolve(total / (32 * 32));
        };
        img.onerror = reject;
        img.src = imageDataUrl;
    });
};

/**
 * Resizes an image to fit within a maximum dimension while maintaining aspect ratio.
 */
export const resizeImage = async (imageDataUrl: string, maxDim: number = 800): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > maxDim) {
                    height *= maxDim / width;
                    width = maxDim;
                }
            } else {
                if (height > maxDim) {
                    width *= maxDim / height;
                    height = maxDim;
                }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            if (!ctx) return reject(new Error("No context"));
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", 0.8));
        };
        img.onerror = reject;
        img.src = imageDataUrl;
    });
};

/**
 * Checks if there's a card-like rectangular object in the frame.
 * Analysis: Checks edge density and centralization.
 */
export const detectCardShape = async (imageDataUrl: string): Promise<{ detected: boolean; score: number }> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) return reject(new Error("No context"));

            canvas.width = 100;
            canvas.height = 100;
            ctx.drawImage(img, 0, 0, 100, 100);

            const { data } = ctx.getImageData(0, 0, 100, 100);
            let edgeCounter = 0;
            let centerEdgeCounter = 0;

            // Simple edge detection: Laplacian filter approx
            for (let y = 1; y < 99; y++) {
                for (let x = 1; x < 99; x++) {
                    const idx = (y * 100 + x) * 4;
                    const current = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
                    const left = (data[idx - 4] + data[idx - 3] + data[idx - 2]) / 3;
                    const top = (data[idx - 400] + data[idx - 399] + data[idx - 398]) / 3;

                    const edgeValue = Math.abs(current - left) + Math.abs(current - top);
                    if (edgeValue > 30) {
                        edgeCounter++;
                        // Check if edge is in the central 60% of the image
                        if (x > 20 && x < 80 && y > 20 && y < 80) {
                            centerEdgeCounter++;
                        }
                    }
                }
            }

            // Heuristic: Card should have a decent amount of edges, mostly centralized
            const totalScore = edgeCounter / 1000;
            const distributionScore = centerEdgeCounter / (edgeCounter || 1);

            // Relaxed thresholds: totalScore 0.35, distributionScore 0.2 (was 0.3)
            const detected = totalScore > 0.35 && distributionScore > 0.2;
            resolve({ detected, score: totalScore });
        };
        img.onerror = reject;
        img.src = imageDataUrl;
    });
};

/**
 * Compares a list of image data URLs and returns the best one based on sharpness and glare.
 */
export const getBestFrame = async (frames: string[]): Promise<string> => {
    const results = await Promise.all(frames.map(async (f) => {
        const { score: sharpness } = await isBlurry(f);
        const glare = await detectGlare(f);
        // Weighted score: higher sharpness is good, lower glare is good.
        // Glare is 0-1 (percentage of blown pixels), so (1 - glare) is better.
        const totalScore = (sharpness * 0.7) + ((1 - glare) * 10 * 0.3);
        return { frame: f, totalScore };
    }));

    // Sort by totalScore descending
    results.sort((a, b) => b.totalScore - a.totalScore);
    return results[0].frame;
};

/**
 * Finds the bounding box of a card-like object with improved robustness.
 * Considers edge density, centralization, and typical TCG aspect ratios.
 * Returns {x, y, w, h} in 0-1 scale.
 */
export const findCardBoundingBox = async (imageDataUrl: string): Promise<{ x: number, y: number, w: number, h: number } | null> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            if (!ctx) return resolve(null);

            // Use slightly higher resolution for better edge detection
            const size = 120;
            canvas.width = size;
            canvas.height = size;
            ctx.drawImage(img, 0, 0, size, size);

            const { data } = ctx.getImageData(0, 0, size, size);
            let minX = size, minY = size, maxX = 0, maxY = 0;
            let foundEdges = 0;

            // Simple Sobel-like edge detection
            for (let y = 5; y < size - 5; y++) {
                for (let x = 5; x < size - 5; x++) {
                    const idx = (y * size + x) * 4;
                    const val = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114);
                    const right = (data[idx + 4] * 0.299 + data[idx + 5] * 0.587 + data[idx + 6] * 0.114);
                    const down = (data[idx + size * 4] * 0.299 + data[idx + size * 4 + 1] * 0.587 + data[idx + size * 4 + 2] * 0.114);

                    const diff = Math.sqrt(Math.pow(val - right, 2) + Math.pow(val - down, 2));

                    if (diff > 30) {
                        minX = Math.min(minX, x);
                        minY = Math.min(minY, y);
                        maxX = Math.max(maxX, x);
                        maxY = Math.max(maxY, y);
                        foundEdges++;
                    }
                }
            }

            // Validation: Must have enough edges and a minimum area
            const w = (maxX - minX);
            const h = (maxY - minY);
            const area = (w * h) / (size * size);

            if (foundEdges < 150 || area < 0.05) {
                return resolve(null);
            }

            // Aspect ratio validation (TCG cards are ~1.4 ratio)
            const aspectRatio = h / (w || 1);
            if (aspectRatio < 0.5 || aspectRatio > 2.5) {
                // Too thin or too wide to be a card
                return resolve(null);
            }

            // Add adaptive padding
            const padding = Math.min(w, h) * 0.08;
            minX = Math.max(0, minX - padding);
            minY = Math.max(0, minY - padding);
            maxX = Math.min(size, maxX + padding);
            maxY = Math.min(size, maxY + padding);

            resolve({
                x: minX / size,
                y: minY / size,
                w: (maxX - minX) / size,
                h: (maxY - minY) / size
            });
        };
        img.onerror = () => resolve(null);
        img.src = imageDataUrl;
    });
};

/**
 * Crops an image to a bounding box.
 */
export const cropToBoundingBox = async (imageDataUrl: string, bbox: { x: number, y: number, w: number, h: number }): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) return resolve(imageDataUrl);

            const sourceX = img.width * bbox.x;
            const sourceY = img.height * bbox.y;
            const sourceW = img.width * bbox.w;
            const sourceH = img.height * bbox.h;

            canvas.width = sourceW;
            canvas.height = sourceH;
            ctx.drawImage(img, sourceX, sourceY, sourceW, sourceH, 0, 0, sourceW, sourceH);
            resolve(canvas.toDataURL("image/jpeg", 0.85));
        };
        img.src = imageDataUrl;
    });
};

/**
 * Detects glare hotspots in the image center.
 * Returns a score between 0 and 1 (percentage of blown-out pixels in center).
 */
export const detectGlare = async (imageDataUrl: string): Promise<number> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) return resolve(0);

            canvas.width = 40;
            canvas.height = 40;
            ctx.drawImage(img, 0, 0, 40, 40);

            const { data } = ctx.getImageData(10, 10, 20, 20); // Center area
            let glareCount = 0;
            const totalPixels = 20 * 20;
            for (let i = 0; i < data.length; i += 4) {
                // Highly saturated white/bright pixels
                if (data[i] > 240 && data[i + 1] > 240 && data[i + 2] > 240) {
                    glareCount++;
                }
            }
            resolve(glareCount / totalPixels);
        };
        img.src = imageDataUrl;
    });
};

/**
 * Adaptive normalization of brightness and contrast.
 * Analyzes the image first, then applies corrective filters.
 */
export const enhanceImage = async (imageDataUrl: string): Promise<string> => {
    const brightness = await getBrightness(imageDataUrl);

    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) return resolve(imageDataUrl);

            canvas.width = img.width;
            canvas.height = img.height;

            // Adaptive filters
            let contrast = 1.2;
            let targetBrightness = 1.1;

            if (brightness < 80) { // Too dark
                targetBrightness = 1.4;
                contrast = 1.3;
            } else if (brightness > 180) { // Too bright
                targetBrightness = 0.9;
                contrast = 1.1;
            }

            ctx.filter = `contrast(${contrast}) brightness(${targetBrightness}) saturate(1.1)`;
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL("image/jpeg", 0.85));
        };
        img.src = imageDataUrl;
    });
};

/**
 * Applies a high-contrast grayscale filter for adaptive retries.
 */
export const applyHighContrastFilter = async (imageDataUrl: string): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) return resolve(imageDataUrl);

            canvas.width = img.width;
            canvas.height = img.height;
            ctx.filter = "grayscale(1) contrast(1.5) brightness(1.2)";
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL("image/jpeg", 0.9));
        };
        img.src = imageDataUrl;
    });
};

// --- PRE-SCAN CACHE HELPERS ---

const CACHE_PREFIX = "card_scan_cache_v2_"; // Incremented version for hardening
const CACHE_TTL = 1000 * 60 * 60 * 24 * 7; // Increased to 7 days for production

/**
 * Robust caching with versioning and automatic cleanup
 */
export const getCachedScan = (game: string, hash: string): any | null => {
    try {
        const key = `${CACHE_PREFIX}${game}_${hash}`;
        const item = localStorage.getItem(key);
        if (!item) return null;

        const entry = JSON.parse(item);

        // Basic TTL check
        if (Date.now() - entry.timestamp > CACHE_TTL) {
            localStorage.removeItem(key);
            return null;
        }

        // Verify schema/integrity (v2 hardening)
        if (!entry.data || !entry.data.candidates) {
            localStorage.removeItem(key);
            return null;
        }

        return entry.data;
    } catch (e) {
        return null;
    }
};

export const setCachedScan = (game: string, hash: string, data: unknown) => {
    try {
        const key = `${CACHE_PREFIX}${game}_${hash}`;

        // Don't cache poor results
        const res = data as any;
        if (!res?.candidates || res.candidates.length === 0) return;

        localStorage.setItem(key, JSON.stringify({
            data,
            timestamp: Date.now(),
            version: "v2"
        }));

        // Smarter cleanup: only clear our own cache prefix if full
        if (localStorage.length > 300) {
            const keys = Object.keys(localStorage).filter(k => k.startsWith(CACHE_PREFIX));
            if (keys.length > 100) {
                // Remove oldest 50
                keys.sort((a, b) => {
                    const ta = JSON.parse(localStorage.getItem(a) || "{}").timestamp || 0;
                    const tb = JSON.parse(localStorage.getItem(b) || "{}").timestamp || 0;
                    return ta - tb;
                }).slice(0, 50).forEach(k => localStorage.removeItem(k));
            }
        }
    } catch (e) {
        console.warn("Storage full, failed to cache scan result");
    }
};

