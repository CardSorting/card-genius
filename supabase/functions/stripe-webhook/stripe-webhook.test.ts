import { describe, it, expect, vi, beforeEach } from "vitest";

const createChainableMock = (finalResult: any) => {
    const mock: any = {
        select: vi.fn(),
        eq: vi.fn(),
        not: vi.fn(),
        in: vi.fn(),
        single: vi.fn(),
        maybeSingle: vi.fn(),
        update: vi.fn(),
    };
    const returnThis = () => mock;
    mock.select.mockImplementation(returnThis);
    mock.eq.mockImplementation(returnThis);
    mock.not.mockImplementation(returnThis);
    mock.in.mockImplementation(returnThis);
    mock.update.mockImplementation(returnThis);
    mock.single.mockResolvedValue(finalResult);
    mock.maybeSingle.mockResolvedValue(finalResult);
    mock.then = (cb: any) => Promise.resolve(cb(finalResult));
    return mock;
};

const mockSupabase = {
    from: vi.fn(),
};

// Mock Deno global
vi.stubGlobal('Deno', {
    env: {
        get: vi.fn((key: string) => {
            const env: Record<string, string> = {
                SUPABASE_URL: "https://test.supabase.co",
                SUPABASE_SERVICE_ROLE_KEY: "test-key",
                STRIPE_SECRET_KEY: "sk_test_123",
                STRIPE_WEBHOOK_SECRET: "whsec_test",
            };
            return env[key];
        }),
    },
});

// Mock Stripe
vi.mock("https://esm.sh/stripe@14.21.0?target=deno", () => {
    const mockStripe = {
        webhooks: {
            constructEventAsync: vi.fn(),
        },
    };
    const StripeMock = vi.fn().mockImplementation(() => mockStripe);
    (StripeMock as any).createFetchHttpClient = vi.fn();
    (StripeMock as any).createSubtleCryptoProvider = vi.fn();

    return {
        default: StripeMock,
    };
});

// Mock Supabase JS
vi.mock("https://esm.sh/@supabase/supabase-js@2", () => ({
    createClient: vi.fn(() => mockSupabase),
}));

// Mock Deno Server
vi.mock("https://deno.land/std@0.168.0/http/server.ts", () => ({
    serve: vi.fn((handler) => {
        (globalThis as any).stripeWebhookHandler = handler;
    }),
}));

// Use dynamic import to ensure Deno global is available
await import("./index");

describe("stripe-webhook edge function", () => {
    const handler = (globalThis as any).stripeWebhookHandler;

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should return 400 if no signature is provided", async () => {
        const req = new Request("https://base.url", { method: "POST" });
        const res = await handler(req);
        expect(res.status).toBe(400);
        expect(await res.text()).toBe("No signature");
    });

    it("should process checkout.session.completed and update order/inventory", async () => {
        const stripeModule = await import("https://esm.sh/stripe@14.21.0?target=deno");
        const stripe = (stripeModule.default as any)();

        const mockEvent = {
            type: "checkout.session.completed",
            data: {
                object: {
                    id: "sess_123",
                    payment_intent: "pi_123",
                },
            },
        };

        stripe.webhooks.constructEventAsync.mockResolvedValue(mockEvent);

        mockSupabase.from.mockImplementation((table: string) => {
            if (table === "orders") {
                return createChainableMock({ data: { id: "order-123" }, error: null });
            }
            if (table === "order_items") {
                return createChainableMock({ data: [{ listing_id: "listing-1" }], error: null });
            }
            if (table === "shop_listings") {
                return createChainableMock({ error: null });
            }
            return createChainableMock({ data: null, error: null });
        });

        const req = new Request("https://base.url", {
            method: "POST",
            headers: { "stripe-signature": "test-sig" },
            body: JSON.stringify(mockEvent),
        });

        const res = await handler(req);
        expect(res.status).toBe(200);

        // Verify order update
        expect(mockSupabase.from).toHaveBeenCalledWith("orders");
        // Verify inventory update
        expect(mockSupabase.from).toHaveBeenCalledWith("shop_listings");
    });

    it("should handle checkout.session.expired and cancel the order", async () => {
        const stripeModule = await import("https://esm.sh/stripe@14.21.0?target=deno");
        const stripe = (stripeModule.default as any)();

        const mockEvent = {
            type: "checkout.session.expired",
            data: {
                object: {
                    id: "sess_123",
                },
            },
        };

        stripe.webhooks.constructEventAsync.mockResolvedValue(mockEvent);
        mockSupabase.from.mockReturnValue(createChainableMock({ error: null }));

        const req = new Request("https://base.url", {
            method: "POST",
            headers: { "stripe-signature": "test-sig" },
            body: JSON.stringify(mockEvent),
        });

        const res = await handler(req);
        expect(res.status).toBe(200);
    });

    it("should process payment_intent.payment_failed and cancel the order", async () => {
        const stripeModule = await import("https://esm.sh/stripe@14.21.0?target=deno");
        const stripe = (stripeModule.default as any)();

        const mockEvent = {
            type: "payment_intent.payment_failed",
            data: {
                object: {
                    id: "pi_123",
                },
            },
        };

        stripe.webhooks.constructEventAsync.mockResolvedValue(mockEvent);
        mockSupabase.from.mockReturnValue(createChainableMock({ error: null }));

        const req = new Request("https://base.url", {
            method: "POST",
            headers: { "stripe-signature": "test-sig" },
            body: JSON.stringify(mockEvent),
        });

        const res = await handler(req);
        expect(res.status).toBe(200);
        // Verifying it correctly queries supabase for cancellation
        expect(mockSupabase.from).toHaveBeenCalledWith("orders");
    });

    it("should handle unhandled event types by returning 200 OK", async () => {
        const stripeModule = await import("https://esm.sh/stripe@14.21.0?target=deno");
        const stripe = (stripeModule.default as any)();

        const mockEvent = {
            type: "payment_intent.succeeded", // An event we don't explicitly listen to in the handler
            data: {
                object: {
                    id: "pi_123",
                },
            },
        };

        stripe.webhooks.constructEventAsync.mockResolvedValue(mockEvent);

        const req = new Request("https://base.url", {
            method: "POST",
            headers: { "stripe-signature": "test-sig" },
            body: JSON.stringify(mockEvent),
        });

        const res = await handler(req);
        expect(res.status).toBe(200);
    });
});
