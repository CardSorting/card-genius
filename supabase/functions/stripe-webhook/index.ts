import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";

// @ts-ignore: Deno is available in Supabase environment
const DenoEnv = (Deno as any).env;

const stripe = new Stripe(DenoEnv.get("STRIPE_SECRET_KEY") || "", {
    apiVersion: "2023-10-16",
    httpClient: Stripe.createFetchHttpClient(),
});

const cryptoProvider = Stripe.createSubtleCryptoProvider();

serve(async (req: Request) => {
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
        return new Response("No signature", { status: 400 });
    }

    try {
        const body = await req.text();
        const webhookSecret = DenoEnv.get("STRIPE_WEBHOOK_SECRET");

        if (!webhookSecret) {
            console.error("CRITICAL: STRIPE_WEBHOOK_SECRET is not configured. Webhook integrity compromised.");
            return new Response("Webhook configuration error", { status: 500 });
        }

        const event = await stripe.webhooks.constructEventAsync(
            body, signature, webhookSecret, undefined, cryptoProvider
        );

        const supabase = createClient(
            DenoEnv.get("SUPABASE_URL") || "",
            DenoEnv.get("SUPABASE_SERVICE_ROLE_KEY") || ""
        );

        console.log(`Processing Stripe event: ${event.type}`);

        if (event.type === "checkout.session.completed") {
            const session = event.data.object as any;

            // Update order status to paid
            const { data: order, error: orderError } = await supabase
                .from("orders")
                .update({
                    status: "paid",
                    stripe_payment_intent_id: session.payment_intent
                })
                .eq("stripe_session_id", session.id)
                .select()
                .single();

            if (orderError) throw orderError;

            // Update inventory: mark listings as sold
            const { data: orderItems, error: itemsError } = await supabase
                .from("order_items")
                .select("listing_id")
                .eq("order_id", order.id)
                .not("listing_id", "is", null);

            if (itemsError) throw itemsError;

            if (orderItems && orderItems.length > 0) {
                const listingIds = orderItems.map((item: any) => item.listing_id);
                const { error: updateError } = await supabase
                    .from("shop_listings")
                    .update({ status: "sold" })
                    .in("id", listingIds);

                if (updateError) throw updateError;
            }

            console.log(`Order ${order.id} finalized and inventory updated.`);
        } else if (event.type === "checkout.session.expired" || event.type === "payment_intent.payment_failed") {
            const sessionOrIntent = event.data.object as any;
            const sessionId = event.type === "checkout.session.expired" ? sessionOrIntent.id : null;
            const paymentIntentId = event.type === "payment_intent.payment_failed" ? sessionOrIntent.id : null;

            const query = supabase.from("orders").update({ status: "cancelled" });

            if (sessionId) query.eq("stripe_session_id", sessionId);
            if (paymentIntentId) query.eq("stripe_payment_intent_id", paymentIntentId);

            const { error: updateError } = await query;
            if (updateError) throw updateError;

            console.log(`Order related to ${sessionId || paymentIntentId} marked as cancelled due to ${event.type}.`);
        }

        return new Response(JSON.stringify({ received: true }), {
            headers: { "Content-Type": "application/json" },
            status: 200,
        });
    } catch (err: any) {
        console.error(`Webhook Error: ${err instanceof Error ? err.message : String(err)}`);
        return new Response(`Webhook Error: ${err instanceof Error ? err.message : String(err)}`, { status: 400 });
    }
});
