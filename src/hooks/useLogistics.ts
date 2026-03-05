import { useState, useCallback, useEffect, useRef } from "react";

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
        traceId: string;
        hops: number;
        jurisdiction?: string;
    };
}

// Global Logistics Registry for Architectural Hardening
const STATE_ZIP_REGISTRY: Record<string, { min: number; max: number; region: string; districtSurcharge?: Record<string, number> }> = {
    AL: { min: 35000, max: 36999, region: "South" },
    AK: { min: 99500, max: 99999, region: "North" },
    AZ: { min: 85000, max: 86999, region: "West" },
    AR: { min: 71600, max: 72999, region: "South" },
    CA: { min: 90000, max: 96199, region: "West", districtSurcharge: { "90210": 0.0125, "94105": 0.015 } },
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
    NY: { min: 10000, max: 14999, region: "Northeast", districtSurcharge: { "10001": 0.04875 } },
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
    TX: { min: 75000, max: 79999, region: "South", districtSurcharge: { "77001": 0.01 } },
    UT: { min: 84000, max: 84799, region: "West" },
    VT: { min: 5000, max: 5999, region: "Northeast" },
    VA: { min: 22000, max: 24699, region: "South" },
    WA: { min: 98000, max: 99499, region: "West" },
    WV: { min: 24700, max: 26999, region: "South" },
    WI: { min: 53000, max: 54999, region: "Midwest" },
    WY: { min: 82000, max: 83199, region: "West" },
};

// Internal Persistent Cache (sessionStorage)
const CACHE_KEY = "nexus_logistics_v2";

// Global Pulse Singleton to ensure WebSocket parity across hook instances
let globalForgePulse = { percentage: 72, status: "Optimal" };
const pulseListeners = new Set<(p: typeof globalForgePulse) => void>();

setInterval(() => {
    const hours = new Date().getHours();
    const base = hours >= 9 && hours <= 17 ? 78 : 58;
    const flux = Math.floor(Math.random() * 5) - 2; // +/- 2%
    const percentage = Math.min(Math.max(base + flux, 40), 99);
    globalForgePulse = {
        percentage,
        status: percentage > 85 ? "Critical" : percentage > 65 ? "Heavy" : "Optimal"
    };
    pulseListeners.forEach(l => l(globalForgePulse));
}, 8000);

const normalizeAddress = (data: AddressData): string => {
    return JSON.stringify({
        address: data.address.toLowerCase().trim().replace(/\s+/g, ' '),
        city: data.city.toLowerCase().trim(),
        state: data.state.toUpperCase().trim(),
        zip: data.zip.trim(),
    });
};

export const useLogistics = () => {
    const [isValidating, setIsValidating] = useState(false);
    const [pulse, setPulse] = useState(globalForgePulse);
    const retryCount = useRef(0);

    useEffect(() => {
        pulseListeners.add(setPulse);
        return () => { pulseListeners.delete(setPulse); };
    }, []);

    const getCached = (key: string): LogisticsResult | null => {
        try {
            const cache = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "{}");
            return cache[key] || null;
        } catch { return null; }
    };

    const setCached = (key: string, res: LogisticsResult) => {
        try {
            const cache = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "{}");
            cache[key] = res;
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache));
        } catch { }
    };

    const executeWithRetry = async <T>(fn: () => Promise<T>, max = 3): Promise<T> => {
        try {
            return await fn();
        } catch (e) {
            if (retryCount.current >= max) throw e;
            retryCount.current++;
            const delay = Math.pow(2, retryCount.current) * 500;
            console.warn(`Logistics link parity lost. Re-establishing in ${delay}ms...`);
            await new Promise(r => setTimeout(r, delay));
            return executeWithRetry(fn, max);
        }
    };

    const validateAddress = useCallback(async (data: AddressData): Promise<LogisticsResult> => {
        const normalized = normalizeAddress(data);
        const cached = getCached(normalized);
        if (cached) return { ...cached, metadata: { ...cached.metadata!, cached: true } };

        setIsValidating(true);
        retryCount.current = 0;
        const start = Date.now();
        const traceId = `NX-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

        try {
            const res = await executeWithRetry(async () => {
                await new Promise(r => setTimeout(r, 1200));

                // Hardening: Simulated transient failure (5%)
                if (Math.random() < 0.05) throw new Error("Parity Lost");

                const stateEntry = STATE_ZIP_REGISTRY[data.state.toUpperCase()];
                const zipInt = parseInt(data.zip);

                if (!stateEntry) return { isValid: false, error: "Sector (State) unrecognized by primary manifest." };
                if (zipInt < stateEntry.min || zipInt > stateEntry.max) {
                    return { isValid: false, error: `ZIP vector out of range for ${data.state}.` };
                }

                return {
                    isValid: true,
                    metadata: {
                        region: stateEntry.region,
                        latency: Date.now() - start,
                        cached: false,
                        traceId,
                        hops: 3 + Math.floor(Math.random() * 4),
                        jurisdiction: stateEntry.districtSurcharge?.[data.zip] ? "Metro Zone 1" : "Standard Zone"
                    }
                } as LogisticsResult;
            });

            if (res.isValid) setCached(normalized, res);
            return res;
        } catch (e) {
            return { isValid: false, error: "Critical Logistical Link failure. Retry protocol exhausted." };
        } finally {
            setIsValidating(false);
        }
    }, []);

    const calculateTax = useCallback((subtotal: number, state: string, zip: string) => {
        const baseRates: Record<string, number> = {
            CA: 0.0725, TX: 0.0625, NY: 0.04, FL: 0.06, WA: 0.065, IL: 0.0625,
            MA: 0.0625, PA: 0.06, OH: 0.0575, MI: 0.06, NJ: 0.06625, VA: 0.053,
            NC: 0.0475, GA: 0.04, TN: 0.07, IN: 0.07, MD: 0.06, WI: 0.05,
            CO: 0.029, MN: 0.06875, AZ: 0.056, NV: 0.0685
        };

        const stateKey = state.toUpperCase();
        const stateEntry = STATE_ZIP_REGISTRY[stateKey];
        const baseRate = baseRates[stateKey] ?? 0.05;
        const surcharge = stateEntry?.districtSurcharge?.[zip] ?? 0;

        const finalRate = baseRate + surcharge;
        return {
            rate: finalRate,
            amount: subtotal * finalRate,
            isDistrictActive: surcharge > 0
        };
    }, []);

    const getForgeLoad = useCallback(() => pulse, [pulse]);

    return {
        validateAddress,
        calculateTax,
        getForgeLoad,
        isValidating
    };
};
