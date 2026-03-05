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

    const { listing_id, cart_items, shipping_address, shipping_method, pricing } = await req.json();

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    const origin = req.headers.get("origin") || "https://scan-craft-deck.lovable.app";

    let lineItems: any[] = [];
    let orderMetadata: Record<string, string> = {
      buyer_id: user.id,
      shipping_method: shipping_method || "standard",
    };

    if (listing_id) {
      // Single listing checkout
      const { data: listing, error: listingError } = await supabase
        .from("shop_listings")
        .select("*, shops(name, user_id)")
        .eq("id", listing_id)
        .eq("status", "active")
        .single();

      if (listingError || !listing) {
        throw new Error("Listing not found or no longer available");
      }

      if (listing.user_id === user.id) {
        throw new Error("Cannot buy your own listing");
      }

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
      // Multi-item cart checkout
      for (const item of cart_items) {
        lineItems.push({
          price_data: {
            currency: "usd",
            product_data: {
              name: item.name,
              images: item.image ? [item.image] : [],
            },
            unit_amount: Math.round(item.price * 100),
          },
          quantity: item.quantity || 1,
        });
      }
      // For cart checkout, seller_id might be null or a system account if multiple sellers
      orderMetadata["is_cart"] = "true";
    } else {
      throw new Error("No items provided for checkout");
    }

    // Add shipping cost if applicable
    if (pricing?.shippingCost > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: `Shipping (${shipping_method})`,
          },
          unit_amount: Math.round(pricing.shippingCost * 100),
        },
        quantity: 1,
      });
    }

    // Add tax if applicable
    if (pricing?.tax > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: "Tax",
          },
          unit_amount: Math.round(pricing.tax * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: `${origin}/dashboard/marketplace?checkout=success`,
      cancel_url: `${origin}/dashboard/marketplace?checkout=cancelled`,
      metadata: orderMetadata,
    });

    // Create order record in DB
    const { data: order, error: orderError } = await supabase.from("orders").insert({
      listing_id: listing_id || null,
      buyer_id: user.id,
      seller_id: orderMetadata["seller_id"] || null,
      amount: pricing?.total || lineItems.reduce((acc, item) => acc + (item.price_data.unit_amount * item.quantity), 0) / 100,
      stripe_session_id: session.id,
      status: "pending",
      shipping_address,
      tax_amount: pricing?.tax || 0,
      shipping_amount: pricing?.shippingCost || 0,
    }).select().single();

    if (orderError) throw orderError;

    // Create order items
    if (cart_items) {
      const itemsToInsert = cart_items.map((item: any) => ({
        order_id: order.id,
        listing_id: item.listingId || null,
        product_type: item.type,
        product_name: item.name,
        quantity: item.quantity || 1,
        unit_price: item.price,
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
        unit_price: lineItems[0].price_data.unit_amount / 100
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
