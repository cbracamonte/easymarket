import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { generateOrderNumber } from "@/types";
import { PLATFORM_FEE_PERCENT } from "@/lib/constants";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { productId, quantity = 1 } = await req.json();

    if (!productId) {
      return NextResponse.json(
        { error: "Producto requerido" },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdmin();

    // Fetch product with seller info
    const { data: product, error: productError } = await supabase
      .from("products")
      .select(
        `
        *,
        seller:seller_profiles(
          id,
          stripe_account_id,
          stripe_charges_enabled,
          user_id
        )
      `
      )
      .eq("id", productId)
      .eq("status", "active")
      .single();

    if (productError || !product) {
      return NextResponse.json(
        { error: "Producto no encontrado o no disponible" },
        { status: 404 }
      );
    }

    // Can't buy own product
    if (product.seller.user_id === session.user.id) {
      return NextResponse.json(
        { error: "No puedes comprar tu propio producto" },
        { status: 400 }
      );
    }

    if (!product.seller.stripe_account_id || !product.seller.stripe_charges_enabled) {
      return NextResponse.json(
        { error: "El vendedor no ha completado su configuración de pagos" },
        { status: 400 }
      );
    }

    const totalCents = product.price_cents * quantity;
    const platformFeeCents = Math.round(
      totalCents * (PLATFORM_FEE_PERCENT / 100)
    );
    const sellerAmountCents = totalCents - platformFeeCents;
    const orderNumber = generateOrderNumber();

    // Create order in DB
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        buyer_id: session.user.id,
        seller_id: product.seller.id,
        product_id: productId,
        quantity,
        total_cents: totalCents,
        platform_fee_cents: platformFeeCents,
        seller_amount_cents: sellerAmountCents,
        status: "pending_payment",
      })
      .select("id")
      .single();

    if (orderError || !order) {
      console.error("Order creation error:", orderError);
      return NextResponse.json(
        { error: "Error al crear el pedido" },
        { status: 500 }
      );
    }

    // Record initial status
    await supabase.from("order_status_history").insert({
      order_id: order.id,
      status: "pending_payment",
      note: "Pedido creado",
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

    // Create Stripe Checkout Session with destination charge
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "pen",
            product_data: {
              name: product.title,
              images: product.images?.length ? [product.images[0]] : [],
            },
            unit_amount: product.price_cents,
          },
          quantity,
        },
      ],
      payment_intent_data: {
        application_fee_amount: platformFeeCents,
        transfer_data: {
          destination: product.seller.stripe_account_id,
        },
      },
      metadata: {
        order_id: order.id,
        order_number: orderNumber,
      },
      success_url: `${appUrl}/checkout/success?order=${orderNumber}`,
      cancel_url: `${appUrl}/checkout/cancel?order=${orderNumber}`,
    });

    // Save checkout session ID
    await supabase
      .from("orders")
      .update({ stripe_checkout_session_id: checkoutSession.id })
      .eq("id", order.id);

    return NextResponse.json({ url: checkoutSession.url });
  } catch (err) {
    console.error("Create checkout error:", err);
    return NextResponse.json(
      { error: "Error al crear la sesión de pago" },
      { status: 500 }
    );
  }
}
