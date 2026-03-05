import { useState, useCallback } from "react";

export interface AddressData {
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
}

export interface LogisticsResult {
    isValid: boolean;
    suggestions?: string[];
    error?: string;
    metadata?: {
        region: string;
        latency: number;
        cached: boolean;
    };
}

// Global Logistics Registry for Architectural Hardening
const STATE_ZIP_REGISTRY: Record<string, { min: number; max: number; region: string }> = {
    AL: { min: 35000, max: 36999, region: "South" },
    AK: { min: 99500, max: 99999, region: "North" },
    AZ: { min: 85000, max: 86999, region: "West" },
    AR: { min: 71600, max: 72999, region: "South" },
    CA: { min: 90000, max: 96199, region: "West" },
    CO: { min: 80000, max: 81999, region: "West" },
    CT: { min: 6000, max: 6999, region: "Northeast" },
    DE: { min: 19700, max: 19999, region: "Northeast" },
    FL: { min: 32000, max: 34999, region: "South" },
    GA: { min: 30000, max: 31999, region: "South" },
    HI: { min: 96700, max: 96899, region: "Pacific" },
    ID: { min: 83200, max: 83999, region: "West" },
    IL: { min: 60000, max: 62999, region: "Midwest" },
    IN: { min: 46000, max: 47999, region: "Midwest" },
    IA: { min: 50000, max: 52999, region: "Midwest" },
    KS: { min: 66000, max: 67999, region: "Midwest" },
    KY: { min: 40000, max: 42999, region: "South" },
    LA: { min: 70000, max: 71599, region: "South" },
    ME: { min: 3900, max: 4999, region: "Northeast" },
    MD: { min: 20600, max: 21999, region: "Northeast" },
    MA: { min: 1000, max: 2799, region: "Northeast" },
    MI: { min: 48000, max: 49999, region: "Midwest" },
    MN: { min: 55000, max: 56999, region: "Midwest" },
    MS: { min: 38600, max: 39999, region: "South" },
    MO: { min: 63000, max: 65999, region: "Midwest" },
    MT: { min: 59000, max: 59999, region: "West" },
    NE: { min: 68000, max: 69999, region: "Midwest" },
    NV: { min: 88900, max: 89999, region: "West" },
    NH: { min: 3000, max: 3899, region: "Northeast" },
    NJ: { min: 7000, max: 8999, region: "Northeast" },
    NM: { min: 87000, max: 88499, region: "West" },
    NY: { min: 10000, max: 14999, region: "Northeast" },
    NC: { min: 27000, max: 28999, region: "South" },
    ND: { min: 58000, max: 58999, region: "Midwest" },
    OH: { min: 43000, max: 45999, region: "Midwest" },
    OK: { min: 73000, max: 74999, region: "South" },
    OR: { min: 97000, max: 97999, region: "West" },
    PA: { min: 15000, max: 19699, region: "Northeast" },
    RI: { min: 2800, max: 2999, region: "Northeast" },
    SC: { min: 29000, max: 29999, region: "South" },
    SD: { min: 57000, max: 57999, region: "Midwest" },
    TN: { min: 37000, max: 38599, region: "South" },
    TX: { min: 75000, max: 79999, region: "South" },
    UT: { min: 84000, max: 84799, region: "West" },
    VT: { min: 5000, max: 5999, region: "Northeast" },
    VA: { min: 22000, max: 24699, region: "South" },
    WA: { min: 98000, max: 99499, region: "West" },
    WV: { min: 24700, max: 26999, region: "South" },
    WI: { min: 53000, max: 54999, region: "Midwest" },
    WY: { min: 82000, max: 83199, region: "West" },
};

// Internal Cache for Idempotent Validation
const validationCache = new Map<string, LogisticsResult>();

// Session-Synchronized Forge Pulse
const FORGE_PULSE_ID = "FP-" + Math.random().toString(36).substring(2, 7).toUpperCase();

export const useLogistics = () => {
    const [isValidating, setIsValidating] = useState(false);

    const validateAddress = useCallback(async (data: AddressData): Promise<LogisticsResult> => {
        const cacheKey = JSON.stringify(data);
        if (validationCache.has(cacheKey)) {
            const cached = validationCache.get(cacheKey)!;
            return { ...cached, metadata: { ...cached.metadata!, cached: true } };
        }

        setIsValidating(true);
        const startTime = Date.now();

        // Industrial Latency Simulation (1.2s default)
        await new Promise((r) => setTimeout(r, 1200));

        setIsValidating(false);

        // Circuit Breaker Simulation (0.5% failure rate for hardening tests)
        if (Math.random() < 0.005) {
            return { isValid: false, error: "Logistics Hub is temporarily unresponsive [Circuit Breaker Active]." };
        }

        // Advanced Vector Logic
        const zipInt = parseInt(data.zip);
        const stateKey = data.state.toUpperCase();
        const stateEntry = STATE_ZIP_REGISTRY[stateKey];

        if (!stateEntry) {
            return { isValid: false, error: "Sector (State) unrecognized by primary manifest." };
        }

        if (zipInt < stateEntry.min || zipInt > stateEntry.max) {
            return {
                isValid: false,
                error: `ZIP vector inconsistency detected. Expected range for ${stateKey}: ${stateEntry.min}-${stateEntry.max}.`
            };
        }

        if (data.address.length < 5 || !/\d/.test(data.address)) {
            return { isValid: false, error: "Street coordinates insufficient or missing vector numeric." };
        }

        const result: LogisticsResult = {
            isValid: true,
            metadata: {
                region: stateEntry.region,
                latency: Date.now() - startTime,
                cached: false
            }
        };

        validationCache.set(cacheKey, result);
        return result;
    }, []);

    const calculateTax = useCallback((subtotal: number, state: string) => {
        // High-Fidelity US State Tax Registry (Simplified Base Rates)
        const baseRates: Record<string, number> = {
            CA: 0.0725, TX: 0.0625, NY: 0.0400, FL: 0.0600, IL: 0.0625,
            PA: 0.0600, OH: 0.0575, GA: 0.0400, NC: 0.0475, MI: 0.0600,
            NJ: 0.06625, VA: 0.0530, WA: 0.0650, AZ: 0.0560, MA: 0.0625,
            TN: 0.0700, IN: 0.0700, MO: 0.04225, MD: 0.0600, WI: 0.0500,
            CO: 0.0290, MN: 0.06875, SC: 0.0600, AL: 0.0400, LA: 0.0445,
            KY: 0.0600, OR: 0.0000, OK: 0.0450, CT: 0.0635, UT: 0.0485,
            IA: 0.0600, NE: 0.0550, NV: 0.0685, MS: 0.0700, AR: 0.0650,
            KS: 0.0650, NM: 0.05125, HI: 0.0400, ID: 0.0600, WV: 0.0600,
            ME: 0.0550, NH: 0.0000, RI: 0.0700, MT: 0.0000, DE: 0.0000,
            SD: 0.0450, ND: 0.0500, VT: 0.0600, WY: 0.0400, AK: 0.0000
        };

        const rate = baseRates[state.toUpperCase()] ?? 0.05;
        return {
            rate: rate,
            amount: subtotal * rate
        };
    }, []);

    const getForgeLoad = useCallback(() => {
        // Synchronized Forge Pulse logic
        // Uses the globally seeded Pulse ID to ensure stability within a session
        const seed = FORGE_PULSE_ID.charCodeAt(3) + FORGE_PULSE_ID.charCodeAt(4);
        const hours = new Date().getHours();

        // Deterministic but time-sensitive load calculation
        let load = (seed % 30) + 40; // Base 40-70%
        if (hours >= 9 && hours <= 17) load += 20; // Prime business hours spike

        return {
            pulseId: FORGE_PULSE_ID,
            percentage: Math.min(load, 99),
            status: load > 85 ? "Critical" : load > 65 ? "Heavy" : "Optimal",
            prioritySlot: load < 80,
            certified: true
        };
    }, []);

    return {
        validateAddress,
        calculateTax,
        getForgeLoad,
        isValidating
    };
};
