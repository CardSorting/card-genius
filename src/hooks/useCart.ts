import { useState, useEffect, useCallback } from "react";
import { PlaymatOptions } from "./usePlaymatCustomizer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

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
    const { user } = useAuth();
    const [items, setItems] = useState<CartItem[]>([]);
    const [savedItems, setSavedItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true);

    // Load cart from DB if user exists, else localStorage
    useEffect(() => {
        const fetchCart = async () => {
            if (user) {
                try {
                    const { data, error } = await supabase
                        .from("user_carts" as any)
                        .select("items, saved_items")
                        .eq("user_id", user.id)
                        .maybeSingle();

                    if (data && !error) {
                        setItems((data as any).items as CartItem[] || []);
                        setSavedItems((data as any).saved_items as CartItem[] || []);
                    } else if (!data && !error) {
                        // No cart found, check localStorage for migration
                        const savedCart = localStorage.getItem("playmore_cart");
                        if (savedCart) {
                            try {
                                const localItems = JSON.parse(savedCart);
                                if (Array.isArray(localItems) && localItems.length > 0) {
                                    setItems(localItems);
                                    // Upsert to DB
                                    await supabase
                                        .from("user_carts" as any)
                                        .upsert({ user_id: user.id, items: localItems });
                                }
                            } catch (e) {
                                console.error("Failed to parse local cart for migration", e);
                            }
                        }
                    }
                } catch (err) {
                    console.error("Critical error fetching cart:", err);
                }
            } else {
                const savedCart = localStorage.getItem("playmore_cart");
                const savedLater = localStorage.getItem("playmore_saved");
                if (savedCart) {
                    try { setItems(JSON.parse(savedCart)); } catch (e) { console.error(e); }
                }
                if (savedLater) {
                    try { setSavedItems(JSON.parse(savedLater)); } catch (e) { console.error(e); }
                }
            }
            setLoading(false);
        };

        fetchCart();
    }, [user]);

    const saveCart = useCallback(async (newItems: CartItem[], newSaved?: CartItem[]) => {
        setItems(newItems);
        const finalSaved = newSaved !== undefined ? newSaved : savedItems;
        if (newSaved !== undefined) setSavedItems(newSaved);

        localStorage.setItem("playmore_cart", JSON.stringify(newItems));
        localStorage.setItem("playmore_saved", JSON.stringify(finalSaved));

        if (user) {
            try {
                await supabase
                    .from("user_carts" as any)
                    .upsert({
                        user_id: user.id,
                        items: newItems,
                        saved_items: finalSaved,
                        updated_at: new Date().toISOString()
                    });
            } catch (err) {
                console.error("Failed to sync cart to database:", err);
            }
        }
    }, [user, savedItems]);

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

    const moveToSaved = (id: string) => {
        const item = items.find(i => i.id === id);
        if (item) {
            const newItems = items.filter(i => i.id !== id);
            const newSaved = [...savedItems, item];
            saveCart(newItems, newSaved);
        }
    };

    const moveToCart = (id: string) => {
        const item = savedItems.find(i => i.id === id);
        if (item) {
            const newSaved = savedItems.filter(i => i.id !== id);
            const newItems = [...items, item];
            saveCart(newItems, newSaved);
        }
    };

    const removeSavedItem = (id: string) => {
        const newSaved = savedItems.filter(i => i.id !== id);
        saveCart(items, newSaved);
    };

    const replaceItem = (id: string, newItem: CartItem) => {
        const newItems = items.map(i => i.id === id ? newItem : i);
        saveCart(newItems);
    };

    return {
        items,
        savedItems,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        moveToSaved,
        moveToCart,
        removeSavedItem,
        replaceItem,
        loading,
        total: items.reduce((acc, item) => acc + item.price * item.quantity, 0),
        count: items.reduce((acc, item) => acc + item.quantity, 0),
    };
};
