import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { notifySeller } from "@/lib/notifications";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = createSupabaseAdmin();

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.order_id;
        const orderNumber = session.metadata?.order_number;

        if (!orderId) {
          console.error("No order_id in checkout session metadata");
          break;
        }

        // Update order status
        await supabase
          .from("orders")
          .update({
            status: "paid",
            stripe_payment_intent_id: session.payment_intent as string,
            updated_at: new Date().toISOString(),
          })
          .eq("id", orderId);

        // Record status change
        await supabase.from("order_status_history").insert({
          order_id: orderId,
          status: "paid",
          note: "Pago confirmado vía Stripe",
        });

        // Fetch order with product and seller info for notifications
        const { data: order } = await supabase
          .from("orders")
          .select(
            `
            *,
            product:products(title),
            seller:seller_profiles(
              display_name,
              whatsapp_number,
              user_id
            )
          `
          )
          .eq("id", orderId)
          .single();

        if (order) {
          // Mark product as sold
          await supabase
            .from("products")
            .update({ status: "sold", updated_at: new Date().toISOString() })
            .eq("id", order.product_id);

          // Get seller email from users table
          const { data: sellerUser } = await supabase
            .schema("next_auth")
            .from("users")
            .select("email")
            .eq("id", order.seller.user_id)
            .single();

          // Notify seller (email + WhatsApp)
          if (sellerUser?.email) {
            await notifySeller({
              sellerEmail: sellerUser.email,
              sellerName: order.seller.display_name,
              sellerWhatsApp: order.seller.whatsapp_number,
              orderNumber: orderNumber || order.order_number,
              productTitle: order.product.title,
              totalCents: order.total_cents,
            });
          }
        }

        break;
      }

      case "account.updated": {
        const account = event.data.object as Stripe.Account;

        // Update seller profile with Stripe account status
        await supabase
          .from("seller_profiles")
          .update({
            stripe_charges_enabled: account.charges_enabled,
            stripe_onboarding_complete: account.details_submitted,
            updated_at: new Date().toISOString(),
          })
          .eq("stripe_account_id", account.id);

        break;
      }

      default:
        console.log(`Unhandled webhook event: ${event.type}`);
    }
  } catch (err) {
    console.error(`Error processing webhook ${event.type}:`, err);
    return NextResponse.json(
      { error: "Webhook processing error" },
      { status: 500 }
    );
  }

  return NextResponse.json({ received: true });
}
