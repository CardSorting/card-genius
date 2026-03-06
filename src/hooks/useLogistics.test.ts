import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { useLogistics } from "./useLogistics";
import { supabase } from "@/integrations/supabase/client";

// Mock Supabase
vi.mock("@/integrations/supabase/client", () => ({
    supabase: {
        functions: {
            invoke: vi.fn(),
        },
    },
}));

describe("useLogistics", () => {
    beforeEach(() => {
        sessionStorage.clear();
        vi.clearAllMocks();
    });

    it("should initialize with default forge pulse", () => {
        const { result } = renderHook(() => useLogistics());
        expect(result.current.getForgeLoad()).toBeDefined();
        expect(result.current.isValidating).toBe(false);
    });

    it("should validate an address and cache the result", async () => {
        const mockResponse = {
            isValid: true,
            metadata: { region: "West", latency: 10, traceId: "TEST-ID", hops: 3 },
        };

        (supabase.functions.invoke as any).mockResolvedValue({
            data: mockResponse,
            error: null,
        });

        const { result } = renderHook(() => useLogistics());
        const addressData = {
            address: "123 Main St",
            city: "Los Angeles",
            state: "CA",
            zip: "90001",
            country: "United States",
        };

        let validationResult;
        await act(async () => {
            validationResult = await result.current.validateAddress(addressData);
        });

        expect(validationResult.isValid).toBe(true);
        expect(validationResult.metadata.region).toBe("West");
        expect(supabase.functions.invoke).toHaveBeenCalledTimes(1);

        // Second call should use cache
        await act(async () => {
            await result.current.validateAddress(addressData);
        });

        expect(supabase.functions.invoke).toHaveBeenCalledTimes(1); // Still 1
    });

    it("should handle logistics service errors", async () => {
        (supabase.functions.invoke as any).mockRejectedValue(new Error("Service Unavailable"));

        const { result } = renderHook(() => useLogistics());
        const addressData = {
            address: "123 Main St",
            city: "Los Angeles",
            state: "CA",
            zip: "90001",
            country: "United States",
        };

        let validationResult;
        await act(async () => {
            validationResult = await result.current.validateAddress(addressData);
        });

        expect(validationResult.isValid).toBe(false);
        expect(validationResult.error).toContain("Link failure");
    });
});
