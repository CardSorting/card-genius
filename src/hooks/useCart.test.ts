import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { useCart } from "./useCart";
import { supabase } from "@/integrations/supabase/client";

// Mock Supabase
vi.mock("@/integrations/supabase/client", () => ({
    supabase: {
        from: vi.fn(() => ({
            select: vi.fn(() => ({
                eq: vi.fn(() => ({
                    maybeSingle: vi.fn(() => Promise.resolve({ data: null, error: null })),
                })),
            })),
            upsert: vi.fn(() => Promise.resolve({ error: null })),
        })),
    },
}));

// Mock useAuth
vi.mock("./useAuth", () => ({
    useAuth: vi.fn(() => ({ user: null })),
}));

describe("useCart", () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
        vi.clearAllMocks();
    });

    it("should initialize with an empty cart", () => {
        const { result } = renderHook(() => useCart());
        expect(result.current.items).toEqual([]);
        expect(result.current.total).toBe(0);
        expect(result.current.count).toBe(0);
    });

    it("should add a listing item to the cart", () => {
        const { result } = renderHook(() => useCart());
        const item = {
            type: "listing" as const,
            name: "Charizard",
            price: 100,
            listingId: "listing-123",
            quantity: 1,
        };

        act(() => {
            result.current.addItem(item);
        });

        expect(result.current.items).toHaveLength(1);
        expect(result.current.items[0]).toMatchObject(item);
        expect(result.current.total).toBe(100);
        expect(result.current.count).toBe(1);
    });

    it("should increment quantity when adding the same item", () => {
        const { result } = renderHook(() => useCart());
        const item = {
            type: "listing" as const,
            name: "Charizard",
            price: 100,
            listingId: "listing-123",
            quantity: 1,
        };

        act(() => {
            result.current.addItem(item);
        });
        act(() => {
            result.current.addItem(item);
        });

        expect(result.current.items).toHaveLength(1);
        expect(result.current.items[0].quantity).toBe(2);
        expect(result.current.total).toBe(200);
    });

    it("should update item quantity", () => {
        const { result } = renderHook(() => useCart());
        act(() => {
            result.current.addItem({
                type: "listing",
                name: "Charizard",
                price: 100,
                listingId: "listing-123",
                quantity: 1,
            });
        });
        act(() => {
            result.current.updateQuantity("listing-123", 5);
        });

        expect(result.current.items[0].quantity).toBe(5);
        expect(result.current.total).toBe(500);
    });

    it("should remove an item from the cart", () => {
        const { result } = renderHook(() => useCart());
        act(() => {
            result.current.addItem({
                type: "listing",
                name: "Charizard",
                price: 100,
                listingId: "listing-123",
                quantity: 1,
            });
        });
        act(() => {
            result.current.removeItem("listing-123");
        });

        expect(result.current.items).toHaveLength(0);
        expect(result.current.total).toBe(0);
    });

    it("should clear the cart", () => {
        const { result } = renderHook(() => useCart());
        act(() => {
            result.current.addItem({ type: "listing", name: "Item 1", price: 10, quantity: 1 });
            result.current.addItem({ type: "listing", name: "Item 2", price: 20, quantity: 1 });
            result.current.clearCart();
        });

        expect(result.current.items).toHaveLength(0);
        expect(result.current.total).toBe(0);
    });

    it("should persist cart to localStorage", () => {
        const { result } = renderHook(() => useCart());
        act(() => {
            result.current.addItem({
                type: "listing",
                name: "Charizard",
                price: 100,
                listingId: "listing-123",
                quantity: 1,
            });
        });

        const savedCart = JSON.parse(localStorage.getItem("playmore_cart") || "[]");
        expect(savedCart).toHaveLength(1);
        expect(savedCart[0].listingId).toBe("listing-123");
    });
    it("should initialize from existing localStorage data", () => {
        const preExistingItem = {
            type: "listing",
            name: "Mewtwo",
            price: 150,
            listingId: "listing-999",
            quantity: 2,
        };
        localStorage.setItem("playmore_cart", JSON.stringify([preExistingItem]));

        const { result } = renderHook(() => useCart());

        expect(result.current.items).toHaveLength(1);
        expect(result.current.items[0]).toMatchObject(preExistingItem);
        expect(result.current.total).toBe(300);
        expect(result.current.count).toBe(2);
    });
});
