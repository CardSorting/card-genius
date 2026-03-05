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
        const id = Math.random().toString(36).substr(2, 9);
        const newItems = [...items, { ...item, id }];
        saveCart(newItems);
    };

    const removeItem = (id: string) => {
        const newItems = items.filter((item) => item.id !== id);
        saveCart(newItems);
    };

    const clearCart = () => {
        saveCart([]);
    };

    return {
        items,
        addItem,
        removeItem,
        clearCart,
        total: items.reduce((acc, item) => acc + item.price * item.quantity, 0),
        count: items.reduce((acc, item) => acc + item.quantity, 0),
    };
};
