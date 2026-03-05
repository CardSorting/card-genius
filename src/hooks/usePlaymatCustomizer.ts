import { useState } from "react";

export interface PlaymatOptions {
    image: string | null;
    stitching: boolean;
    texture: "standard" | "satin" | "rough";
    premiumRubber: boolean;
    resolution: { width: number; height: number } | null;
    quality: "low" | "good" | "excellent" | null;
    dpi: number | null;
    brightness: number;
    contrast: number;
    showSafeZone: boolean;
    thermalMap: boolean;
    scene: "desk" | "tournament" | "minimal";
}

const BASE_PRICE = 24.99;
const STITCHING_PRICE = 5.00;
const SATIN_PRICE = 3.00;
const PREMIUM_RUBBER_PRICE = 4.00;

const RECOMMENDED_WIDTH = 3675;
const RECOMMENDED_HEIGHT = 2175;
const PHYSICAL_WIDTH = 24.5;
const PHYSICAL_HEIGHT = 14.5;

export const usePlaymatCustomizer = () => {
    const [options, setOptions] = useState<PlaymatOptions>({
        image: null,
        stitching: false,
        texture: "standard",
        premiumRubber: false,
        resolution: null,
        quality: null,
        dpi: null,
        brightness: 100,
        contrast: 100,
        showSafeZone: false,
        thermalMap: false,
        scene: "minimal",
    });

    const updateOptions = (updates: Partial<PlaymatOptions>) => {
        setOptions((prev) => ({ ...prev, ...updates }));
    };

    const calculateQuality = (width: number, height: number) => {
        const dpiX = Math.round(width / PHYSICAL_WIDTH);
        const dpiY = Math.round(height / PHYSICAL_HEIGHT);
        const avgDpi = Math.min(dpiX, dpiY);

        let quality: PlaymatOptions["quality"] = "low";
        if (avgDpi >= 300) quality = "excellent";
        else if (avgDpi >= 150) quality = "good";

        return { quality, dpi: avgDpi };
    };

    const handleImageUpload = (imageUrl: string, width: number, height: number) => {
        const { quality, dpi } = calculateQuality(width, height);
        updateOptions({
            image: imageUrl,
            resolution: { width, height },
            quality,
            dpi,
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
