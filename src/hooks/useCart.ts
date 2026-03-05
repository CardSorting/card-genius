import { useState, useEffect } from "react";
import { PlaymatOptions } from "./usePlaymatCustomizer";

export interface CartItem {
    id: string;
    type: "playmat" | "listing";
    name: string;
    price: number;
    image?: string | null;
    options?: PlaymatOptions;
    listingId?: string;
    quantity: number;
}

export const useCart = () => {
    const [items, setItems] = useState<CartItem[]>([]);

    useEffect(() => {
        const savedCart = localStorage.getItem("playmore_cart");
        if (savedCart) {
            try {
                setItems(JSON.parse(savedCart));
            } catch (e) {
                console.error("Failed to parse cart", e);
            }
        }
    }, []);

    const saveCart = (newItems: CartItem[]) => {
        setItems(newItems);
        localStorage.setItem("playmore_cart", JSON.stringify(newItems));
    };

    const addItem = (item: Omit<CartItem, "id">) => {
        if (!item.name || item.price < 0) {
            console.error("Invalid item entry:", item);
            return;
        }

        // Use listingId if present as the core ID, otherwise generate a random one
        const id = item.listingId || Math.random().toString(36).substring(2, 11);

        const existingItem = items.find(i => i.id === id);
        if (existingItem) {
            updateQuantity(id, existingItem.quantity + 1);
            return;
        }

        const newItems = [...items, { ...item, id }];
        saveCart(newItems);
    };

    const removeItem = (id: string) => {
        const newItems = items.filter((item) => item.id !== id);
        saveCart(newItems);
    };

    const updateQuantity = (id: string, quantity: number) => {
        const validatedQuantity = Math.max(1, Math.min(99, quantity));
        const newItems = items.map(item =>
            item.id === id ? { ...item, quantity: validatedQuantity } : item
        );
        saveCart(newItems);
    };

    const clearCart = () => {
        saveCart([]);
    };

    return {
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        total: items.reduce((acc, item) => acc + item.price * item.quantity, 0),
        count: items.reduce((acc, item) => acc + item.quantity, 0),
    };
};
