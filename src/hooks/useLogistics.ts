import { useState, useCallback, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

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

const CACHE_KEY = "nexus_logistics_v3";

let globalForgePulse = { percentage: 72, status: "Optimal" };
const pulseListeners = new Set<(p: typeof globalForgePulse) => void>();

setInterval(() => {
    const hours = new Date().getHours();
    const base = hours >= 9 && hours <= 17 ? 78 : 58;
    const flux = Math.floor(Math.random() * 5) - 2;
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

    const validateAddress = useCallback(async (data: AddressData): Promise<LogisticsResult> => {
        const normalized = normalizeAddress(data);
        const cached = getCached(normalized);
        if (cached) return { ...cached, metadata: { ...cached.metadata!, cached: true } };

        setIsValidating(true);
        const start = Date.now();
        const traceId = `NX-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

        try {
            const { data: res, error } = await supabase.functions.invoke("logistics-handler", {
                body: { action: "validate-address", payload: data }
            });

            if (error) throw error;

            const result = {
                ...res,
                metadata: {
                    ...res.metadata,
                    latency: Date.now() - start,
                    cached: false,
                    traceId
                }
            } as LogisticsResult;

            if (result.isValid) setCached(normalized, result);
            return result;
        } catch (e) {
            console.error("Logistics Service Error:", e);
            return { isValid: false, error: "Critical Logistical Link failure. Sector authentication unavailable." };
        } finally {
            setIsValidating(false);
        }
    }, []);

    const calculateTax = useCallback(async (subtotal: number, state: string, zip: string) => {
        try {
            const { data, error } = await supabase.functions.invoke("logistics-handler", {
                body: { action: "calculate-tax", payload: { subtotal, state, zip } }
            });
            if (error) throw error;
            return data;
        } catch (e) {
            console.error("Tax Calculation Error:", e);
            return { rate: 0.05, amount: subtotal * 0.05, isDistrictActive: false };
        }
    }, []);

    const getForgeLoad = useCallback(() => pulse, [pulse]);

    return {
        validateAddress,
        calculateTax,
        getForgeLoad,
        isValidating
    };
};
