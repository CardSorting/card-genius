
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
            // Heuristic threshold: lower score = more blurry
            resolve({ blurry: score < 10, score });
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

            const detected = totalScore > 0.5 && distributionScore > 0.4;
            resolve({ detected, score: totalScore });
        };
        img.onerror = reject;
        img.src = imageDataUrl;
    });
};

// --- PRE-SCAN CACHE HELPERS ---

const CACHE_PREFIX = "card_scan_cache_v1_";
const CACHE_TTL = 1000 * 60 * 60 * 24; // 24 hours

export const getCachedScan = (game: string, hash: string): any | null => {
    try {
        const key = `${CACHE_PREFIX}${game}_${hash}`;
        const item = localStorage.getItem(key);
        if (!item) return null;

        const { data, timestamp } = JSON.parse(item);
        if (Date.now() - timestamp > CACHE_TTL) {
            localStorage.removeItem(key);
            return null;
        }
        return data;
    } catch (e) {
        return null;
    }
};

export const setCachedScan = (game: string, hash: string, data: any) => {
    try {
        const key = `${CACHE_PREFIX}${game}_${hash}`;
        localStorage.setItem(key, JSON.stringify({
            data,
            timestamp: Date.now()
        }));

        // Simple cleanup: remove oldest if localStorage is getting full (naive approach)
        if (localStorage.length > 200) {
            localStorage.clear(); // Or implement LRU
        }
    } catch (e) {
        console.warn("Storage full, failed to cache scan result");
    }
};

