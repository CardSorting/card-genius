import { useState } from "react";

export interface PlaymatOptions {
    image: string | null;
    stitching: boolean;
    texture: "standard" | "satin" | "rough";
    premiumRubber: boolean;
    resolution: { width: number; height: number } | null;
    quality: "low" | "good" | "excellent" | null;
}

const BASE_PRICE = 24.99;
const STITCHING_PRICE = 5.00;
const SATIN_PRICE = 3.00;
const PREMIUM_RUBBER_PRICE = 4.00;

const RECOMMENDED_WIDTH = 3675;
const RECOMMENDED_HEIGHT = 2175;

export const usePlaymatCustomizer = () => {
    const [options, setOptions] = useState<PlaymatOptions>({
        image: null,
        stitching: false,
        texture: "standard",
        premiumRubber: false,
        resolution: null,
        quality: null,
    });

    const updateOptions = (updates: Partial<PlaymatOptions>) => {
        setOptions((prev) => ({ ...prev, ...updates }));
    };

    const calculateQuality = (width: number, height: number): PlaymatOptions["quality"] => {
        const totalPixels = width * height;
        const recommendedPixels = RECOMMENDED_WIDTH * RECOMMENDED_HEIGHT;

        if (totalPixels >= recommendedPixels) return "excellent";
        if (totalPixels >= recommendedPixels * 0.5) return "good";
        return "low";
    };

    const handleImageUpload = (imageUrl: string, width: number, height: number) => {
        const quality = calculateQuality(width, height);
        updateOptions({
            image: imageUrl,
            resolution: { width, height },
            quality,
        });
    };

    let totalPrice = BASE_PRICE;
    if (options.stitching) totalPrice += STITCHING_PRICE;
    if (options.texture === "satin") totalPrice += SATIN_PRICE;
    if (options.premiumRubber) totalPrice += PREMIUM_RUBBER_PRICE;

    return {
        options,
        updateOptions,
        handleImageUpload,
        totalPrice,
    };
};
