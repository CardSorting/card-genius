import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock Deno Server
vi.mock("https://deno.land/std@0.168.0/http/server.ts", () => ({
    serve: vi.fn((handler) => {
        (globalThis as any).logisticsHandler = handler;
    }),
}));

// Import the function (it will register the handler via serve)
import "./index.ts";

describe("logistics-handler edge function", () => {
    const handler = (globalThis as any).logisticsHandler;

    it("should validate valid address correctly", async () => {
        const req = new Request("https://base.url", {
            method: "POST",
            body: JSON.stringify({
                action: "validate-address",
                payload: { state: "CA", zip: "90210" },
            }),
        });

        const res = await handler(req);
        const data = await res.json();
        expect(data.isValid).toBe(true);
        expect(data.metadata.region).toBe("West");
    });

    it("should reject invalid zip for state", async () => {
        const req = new Request("https://base.url", {
            method: "POST",
            body: JSON.stringify({
                action: "validate-address",
                payload: { state: "NY", zip: "90210" },
            }),
        });

        const res = await handler(req);
        const data = await res.json();
        expect(data.isValid).toBe(false);
        expect(data.error).toContain("out of range");
    });

    it("should calculate tax correctly", async () => {
        const req = new Request("https://base.url", {
            method: "POST",
            body: JSON.stringify({
                action: "calculate-tax",
                payload: { subtotal: 100, state: "CA", zip: "90210" },
            }),
        });

        const res = await handler(req);
        const data = await res.json();
        // CA base rate is 0.0725, 90210 has a surcharge in the registry of 0.0125 = 0.085
        expect(data.amount).toBe(8.5);
        expect(data.isDistrictActive).toBe(true);
    });

    it("should calculate shipping cost correctly", async () => {
        const req = new Request("https://base.url", {
            method: "POST",
            body: JSON.stringify({
                action: "calculate-shipping",
                payload: { state: "CA", method: "express", country: "United States" },
            }),
        });

        const res = await handler(req);
        const data = await res.json();
        // West Express rate is 9.99
        expect(data.cost).toBe(9.99);
    });
});
