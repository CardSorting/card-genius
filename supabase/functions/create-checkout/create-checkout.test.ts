import { describe, it, expect, vi, beforeEach } from "vitest";

const createChainableMock = (finalResult: any) => {
    const mock: any = {
        select: vi.fn(),
        eq: vi.fn(),
        not: vi.fn(),
        in: vi.fn(),
        order: vi.fn(),
        limit: vi.fn(),
        single: vi.fn(),
        maybeSingle: vi.fn(),
        insert: vi.fn(),
        update: vi.fn(),
        upsert: vi.fn(),
        delete: vi.fn(),
    };

    const returnThis = () => mock;
    mock.select.mockImplementation(returnThis);
    mock.eq.mockImplementation(returnThis);
    mock.not.mockImplementation(returnThis);
    mock.in.mockImplementation(returnThis);
    mock.order.mockImplementation(returnThis);
    mock.limit.mockImplementation(returnThis);
    mock.insert.mockImplementation(returnThis);
    mock.update.mockImplementation(returnThis);
    mock.upsert.mockImplementation(returnThis);
    mock.delete.mockImplementation(returnThis);

    mock.single.mockImplementation(() => Promise.resolve(finalResult));
    mock.maybeSingle.mockImplementation(() => Promise.resolve(finalResult));
    mock.then = (cb: any) => Promise.resolve(cb(finalResult));

    return mock;
};

const mockSupabase = {
    auth: {
        getUser: vi.fn(() => Promise.resolve({ data: { user: { id: "user-123", email: "test@example.com" } }, error: null })),
    },
    from: vi.fn(),
    functions: {
        invoke: vi.fn(() => Promise.resolve({ data: { cost: 5, amount: 1 }, error: null }))
    }
};

// Mock Deno global
vi.stubGlobal('Deno', {
    env: {
        get: vi.fn((key: string) => {
            const env: Record<string, string> = {
                SUPABASE_URL: "https://test.supabase.co",
                SUPABASE_SERVICE_ROLE_KEY: "test-key",
                STRIPE_SECRET_KEY: "sk_test_123",
            };
            return env[key];
        }),
    },
});

// Mock Stripe
vi.mock("https://esm.sh/stripe@14.21.0?target=deno", () => ({
    default: vi.fn().mockImplementation(() => ({
        checkout: {
            sessions: {
                create: vi.fn().mockResolvedValue({ id: "sess_123", url: "https://stripe.com/checkout" }),
            },
        },
    })),
}));

// Mock Supabase JS
vi.mock("https://esm.sh/@supabase/supabase-js@2", () => ({
    createClient: vi.fn(() => mockSupabase),
}));

// Mock Deno Server
vi.mock("https://deno.land/std@0.168.0/http/server.ts", () => ({
    serve: vi.fn((handler) => {
        (globalThis as any).handler = handler;
    }),
}));

// Use dynamic import to ensure Deno global is available
await import("./index");

describe("create-checkout edge function", () => {
    const handler = (globalThis as any).handler;

    beforeEach(() => {
        vi.clearAllMocks();
        mockSupabase.from.mockImplementation((table: string) => {
            if (table === "shop_listings") {
                return createChainableMock({
                    data: { id: "listing-123", price: 10, status: "active", user_id: "other", card_name: "Test", condition: "near_mint" },
                    error: null
                });
            }
            if (table === "orders") {
                return createChainableMock({ data: { id: "order-123" }, error: null });
            }
            if (table === "order_items") {
                return createChainableMock({ error: null });
            }
            return createChainableMock({ data: null, error: null });
        });
    });

    it("should return 401 if no authorization header", async () => {
        const req = new Request("https://base.url", {
            method: "POST",
            body: JSON.stringify({}),
        });

        const res = await handler(req);
        expect(res.status).toBe(401);
    });

    it("should validate a form correctly", async () => {
        const req = new Request("https://base.url", {
            method: "POST",
            headers: { Authorization: "Bearer test-token" },
            body: JSON.stringify({
                action: "validate-form",
                email: "invalid-email",
                zip: "123",
            }),
        });

        const res = await handler(req);
        const data = await res.json();
        expect(data.isValid).toBe(false);
        expect(data.errors).toContain("Invalid Transmission Address");
        expect(data.errors).toContain("Invalid ZIP Manifest");
    });

    it("should create a checkout session for a single listing", async () => {
        const req = new Request("https://base.url", {
            method: "POST",
            headers: {
                Authorization: "Bearer test-token",
                origin: "https://test.com"
            },
            body: JSON.stringify({
                listing_id: "listing-123",
                shipping_address: { state: "CA", country: "United States", zip: "90001" },
                shipping_method: "standard",
            }),
        });

        const res = await handler(req);
        const data = await res.json();
        expect(res.status).toBe(200);
        expect(data.url).toBe("https://stripe.com/checkout");
    });

    it("should reject self-buying attempts", async () => {
        mockSupabase.from.mockImplementation((table: string) => {
            if (table === "shop_listings") {
                return createChainableMock({
                    data: { id: "listing-123", price: 10, user_id: "user-123", status: "active", condition: "near_mint" },
                    error: null
                });
            }
            return createChainableMock({ data: null, error: null });
        });

        const req = new Request("https://base.url", {
            method: "POST",
            headers: { Authorization: "Bearer test-token" },
            body: JSON.stringify({
                listing_id: "listing-123",
                shipping_address: { state: "CA", country: "United States", zip: "90001" },
            }),
        });

        const res = await handler(req);
        const data = await res.json();
        expect(res.status).toBe(500);
        expect(data.error).toContain("economic loop violation");
    });

    it("should reject inventory collisions (listing not active)", async () => {
        mockSupabase.from.mockImplementation((table: string) => {
            if (table === "shop_listings") {
                return createChainableMock({ data: null, error: { message: "Not found" } });
            }
            return createChainableMock({ data: null, error: null });
        });

        const req = new Request("https://base.url", {
            method: "POST",
            headers: { Authorization: "Bearer test-token" },
            body: JSON.stringify({
                listing_id: "listing-123",
            }),
        });

        const res = await handler(req);
        const data = await res.json();
        expect(res.status).toBe(500);
        expect(data.error).toContain("inventory collision detected");
    });

    it("should reject empty manifests", async () => {
        const req = new Request("https://base.url", {
            method: "POST",
            headers: { Authorization: "Bearer test-token" },
            body: JSON.stringify({}),
        });

        const res = await handler(req);
        const data = await res.json();
        expect(res.status).toBe(500);
        expect(data.error).toContain("empty manifest");
    });

    it("should skip tax calculation if zip code is not provided", async () => {
        const req = new Request("https://base.url", {
            method: "POST",
            headers: {
                Authorization: "Bearer test-token",
                origin: "https://test.com"
            },
            body: JSON.stringify({
                listing_id: "listing-123",
                shipping_address: { state: "CA", country: "United States" }, // No Zip
                shipping_method: "standard",
            }),
        });

        const res = await handler(req);
        const data = await res.json();
        expect(res.status).toBe(200);
        expect(data.url).toBe("https://stripe.com/checkout");
    });

    it("should handle multi-item cart checkout with valid inventory", async () => {
        mockSupabase.from.mockImplementation((table: string) => {
            if (table === "shop_listings") {
                // Simulate 2 items being active in the DB
                return createChainableMock({
                    data: [
                        { id: "listing-1", price: 10, status: "active", card_name: "Item 1" },
                        { id: "listing-2", price: 20, status: "active", card_name: "Item 2" }
                    ],
                    error: null
                });
            }
            if (table === "orders" || table === "order_items") {
                return createChainableMock({ data: { id: "order-123" }, error: null });
            }
            return createChainableMock({ data: null, error: null });
        });

        const req = new Request("https://base.url", {
            method: "POST",
            headers: { Authorization: "Bearer test-token" },
            body: JSON.stringify({
                cart_items: [
                    { type: 'listing', listingId: "listing-1", quantity: 1 },
                    { type: 'listing', listingId: "listing-2", quantity: 2 }
                ],
                shipping_address: { state: "CA", country: "United States", zip: "90001" },
            }),
        });

        const res = await handler(req);
        expect(res.status).toBe(200);
    });

    it("should fail if one or more items in the cart are no longer active", async () => {
        mockSupabase.from.mockImplementation((table: string) => {
            if (table === "shop_listings") {
                // Return only 1 active item, while cart expects 2
                return createChainableMock({
                    data: [
                        { id: "listing-1", price: 10, status: "active", card_name: "Item 1" }
                    ],
                    error: null
                });
            }
            return createChainableMock({ data: null, error: null });
        });

        const req = new Request("https://base.url", {
            method: "POST",
            headers: { Authorization: "Bearer test-token" },
            body: JSON.stringify({
                cart_items: [
                    { type: 'listing', listingId: "listing-1", quantity: 1 },
                    { type: 'listing', listingId: "listing-2", quantity: 1 } // This one fails check
                ],
            }),
        });

        const res = await handler(req);
        const data = await res.json();
        expect(res.status).toBe(500);
        expect(data.error).toContain("no longer available");
    });
});
