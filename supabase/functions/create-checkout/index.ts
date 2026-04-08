import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// @ts-ignore: Deno is available in Supabase environment
const DenoEnv = (Deno as any).env;

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = DenoEnv.get("SUPABASE_URL")!;
    const supabaseServiceKey = DenoEnv.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const stripeKey = DenoEnv.get("STRIPE_SECRET_KEY");

    if (!stripeKey) {
      return new Response(JSON.stringify({ error: "Stripe not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const payload = await req.json();
    const { listing_id, cart_items, shipping_address, shipping_method, action, session_id } = payload;

    // Internal service retry wrapper
    const withRetry = async <T>(fn: () => Promise<T>, retries = 2): Promise<T> => {
        for (let i = 0; i < retries; i++) {
            try {
                return await fn();
            } catch (err) {
                if (i === retries - 1) throw err;
                console.warn(`Retry attempt ${i + 1} for internal service call...`);
                await new Promise(r => setTimeout(r, 1000 * Math.pow(2, i)));
            }
        }
        throw new Error("Retry exhausted");
    };

    if (action === "get-profile") {
      const { data: profile } = await supabase
        .from("shipping_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      return new Response(JSON.stringify({ profile }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "sync-profile") {
      const { profile } = payload;
      if (profile && (profile.firstName || profile.lastName || profile.address)) {
        await supabase.from("shipping_profiles").upsert({
          user_id: user.id,
          first_name: profile.firstName,
          last_name: profile.lastName,
          email: profile.email,
          address: profile.address,
          apartment: profile.apartment,
          city: profile.city,
          state: profile.state,
          zip: profile.zip,
          country: profile.country,
          updated_at: new Date().toISOString()
        });
      }
      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "validate-form") {
      const { email, phone, zip, cardNumber, expiry, cvc, billingZip } = payload;
      const errors: string[] = [];

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Invalid Transmission Address");
      if (zip && (zip.length < 5 || !/^\d+$/.test(zip))) errors.push("Invalid ZIP Manifest");
      if (phone && phone.length < 14) errors.push("Invalid Comm Link");

      if (cardNumber) {
        const digits = cardNumber.replace(/\D/g, "");
        if (digits.length < 13 || digits.length > 19) errors.push("Card Authorization Failed");
        else {
          let sum = 0;
          let shouldDouble = false;
          for (let i = digits.length - 1; i >= 0; i--) {
            let digit = parseInt(digits.charAt(i));
            if (shouldDouble) { digit *= 2; if (digit > 9) digit -= 9; }
            sum += digit;
            shouldDouble = !shouldDouble;
          }
          if (sum % 10 !== 0) errors.push("Card Authorization Failed");
        }
      }

      if (expiry) {
        const parts = expiry.split(" / ");
        if (parts.length === 2) {
          const month = parseInt(parts[0], 10);
          const year = parseInt(parts[1], 10);
          const now = new Date();
          const currentYear = now.getFullYear() % 100;
          const currentMonth = now.getMonth() + 1;
          if (!month || !year || month < 1 || month > 12 || year < currentYear || (year === currentYear && month < currentMonth)) {
            errors.push("Expired Cycle Detected");
          }
        } else {
          errors.push("Expired Cycle Detected");
        }
      }

      if (cvc && cvc.length < 3) errors.push("Incomplete Security Core");
      if (billingZip && (billingZip.length < 5 || !/^\d+$/.test(billingZip))) errors.push("Invalid Billing ZIP");

      return new Response(JSON.stringify({ isValid: errors.length === 0, errors }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "get-status") {
      const { data, error } = await supabase
        .from("orders")
        .select("status, id")
        .eq("stripe_session_id", session_id)
        .maybeSingle();

      if (error || !data) return new Response(JSON.stringify({ status: "pending", id: null }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      return new Response(JSON.stringify({ status: data.status, id: data.id }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }


    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    const origin = req.headers.get("origin") || "https://card-genius.lovable.app";

    const lineItems: any[] = [];
    const orderMetadata: Record<string, string> = {
      buyer_id: user.id,
      shipping_method: shipping_method || "standard",
    };

    let serverSubtotal = 0;
    const dbListings: Record<string, any> = {};

    if (listing_id) {
      // Single listing checkout: Fetch current price and status
      const { data: listing, error: listingError } = await supabase
        .from("shop_listings")
        .select("*, shops(name, user_id)")
        .eq("id", listing_id)
        .eq("status", "active")
        .single();

      if (listingError || !listing) {
        throw new Error("Listing not found or no longer available (inventory collision detected).");
      }

      if (listing.user_id === user.id) {
        throw new Error("Cannot buy your own listing (economic loop violation).");
      }

      serverSubtotal = listing.price;
      dbListings[listing.id] = listing;

      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: listing.card_name,
            description: `${listing.card_set || ""} · ${listing.condition.replace("_", " ")}`,
            images: listing.card_image_url ? [listing.card_image_url] : [],
          },
          unit_amount: Math.round(listing.price * 100),
        },
        quantity: 1,
      });

      orderMetadata["listing_id"] = listing.id;
      orderMetadata["seller_id"] = listing.user_id;

    } else if (cart_items && cart_items.length > 0) {
      // Multi-item cart checkout: Verify inventory and PRICES for all items
      const listingIds = cart_items
        .filter((item: any) => item.type === 'listing')
        .map((item: any) => item.listingId);

      if (listingIds.length > 0) {
        const { data: activeListings, error: inventoryError } = await supabase
          .from("shop_listings")
          .select("id, price, card_name, card_image_url, status")
          .in("id", listingIds);

        if (inventoryError) throw inventoryError;

        const activeCount = activeListings?.filter((l: any) => l.status === "active").length || 0;
        if (activeCount < listingIds.length) {
          throw new Error("One or more items in your cart are no longer available.");
        }

        activeListings?.forEach((l: any) => {
          dbListings[l.id] = l;
        });
      }

      for (const item of cart_items) {
        const finalPrice = item.type === 'listing' ? dbListings[item.listingId].price : item.price;
        const finalName = item.type === 'listing' ? dbListings[item.listingId].card_name : item.name;

        serverSubtotal += finalPrice * (item.quantity || 1);

        lineItems.push({
          price_data: {
            currency: "usd",
            product_data: {
              name: finalName,
              images: item.image ? [item.image] : [],
            },
            unit_amount: Math.round(finalPrice * 100),
          },
          quantity: item.quantity || 1,
        });
      }
      orderMetadata["is_cart"] = "true";
    } else {
      throw new Error("No items provided for checkout (empty manifest).");
    }

    // SERVER-SIDE LOGISTICS CALCULATION (Hardening)
    let serverShippingCost = 0;
    let serverTax = 0;

    if (shipping_address && shipping_address.state && shipping_address.country) {
      const logisticsData = await withRetry(async () => {
        const { data, error } = await supabase.functions.invoke("logistics-handler", {
            body: {
                action: "calculate-shipping",
                payload: {
                    state: shipping_address.state,
                    method: shipping_method || "standard",
                    country: shipping_address.country
                }
            }
        });
        if (error) throw error;
        return data;
      });

      serverShippingCost = logisticsData.cost;

      if (shipping_address.zip) {
        const taxData = await withRetry(async () => {
            const { data, error } = await supabase.functions.invoke("logistics-handler", {
                body: {
                    action: "calculate-tax",
                    payload: {
                        subtotal: serverSubtotal,
                        state: shipping_address.state,
                        zip: shipping_address.zip
                    }
                }
            });
            if (error) throw error;
            return data;
        });

        serverTax = taxData.amount;
      }
    }

    const serverTotal = serverSubtotal + serverShippingCost + serverTax;

    if (action === "preview") {
      return new Response(JSON.stringify({
        pricing: {
          subtotal: serverSubtotal,
          shippingCost: serverShippingCost,
          tax: serverTax,
          total: serverTotal
        }
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Add shipping cost to Stripe
    if (serverShippingCost > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: `Shipping (${shipping_method})`,
          },
          unit_amount: Math.round(serverShippingCost * 100),
        },
        quantity: 1,
      });
    }

    // Add tax to Stripe
    if (serverTax > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: "Tax",
          },
          unit_amount: Math.round(serverTax * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: `${origin}/order/{CHECKOUT_SESSION_ID}`,
      cancel_url: listing_id ? `${origin}/marketplace/card/${listing_id}?checkout=cancelled` : `${origin}/cart?checkout=cancelled`,
      metadata: orderMetadata,
    });

    // Create order record in DB using SERVER-CALCULATED values
    const { data: order, error: orderError } = await supabase.from("orders").insert({
      listing_id: listing_id || null,
      buyer_id: user.id,
      seller_id: orderMetadata["seller_id"] || null,
      amount: serverTotal,
      stripe_session_id: session.id,
      status: "pending",
      shipping_address,
      tax_amount: serverTax,
      shipping_amount: serverShippingCost,
    }).select().single();

    if (orderError) throw orderError;

    // Create order items
    if (cart_items) {
      const itemsToInsert = cart_items.map((item: any) => ({
        order_id: order.id,
        listing_id: item.listingId || null,
        product_type: item.type,
        product_name: item.type === 'listing' ? dbListings[item.listingId].card_name : item.name,
        quantity: item.quantity || 1,
        unit_price: item.type === 'listing' ? dbListings[item.listingId].price : item.price,
        variant_options: item.options || null
      }));
      await supabase.from("order_items").insert(itemsToInsert);
    } else if (listing_id) {
      // Single item case
      await supabase.from("order_items").insert({
        order_id: order.id,
        listing_id: listing_id,
        product_type: 'listing',
        product_name: lineItems[0].price_data.product_data.name,
        quantity: 1,
        unit_price: serverSubtotal
      });
    }

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("Checkout error:", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
