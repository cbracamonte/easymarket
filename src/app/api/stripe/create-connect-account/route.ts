import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { createSupabaseAdmin } from "@/lib/supabase/server";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const supabase = createSupabaseAdmin();

    // Check if seller profile already has a Stripe account
    const { data: seller } = await supabase
      .from("seller_profiles")
      .select("id, stripe_account_id")
      .eq("user_id", session.user.id)
      .single();

    if (!seller) {
      return NextResponse.json(
        { error: "Primero crea tu perfil de vendedor" },
        { status: 400 }
      );
    }

    if (seller.stripe_account_id) {
      return NextResponse.json(
        { error: "Ya tienes una cuenta de Stripe conectada" },
        { status: 400 }
      );
    }

    // Create Express connected account (Standard not supported in PE)
    const account = await stripe.accounts.create({
      type: "express",
      country: "PE",
      email: session.user.email!,
      capabilities: {
        transfers: { requested: true },
      },
      tos_acceptance: {
        service_agreement: "recipient",
      },
      metadata: {
        seller_profile_id: seller.id,
        user_id: session.user.id,
      },
    });

    // Save Stripe account ID
    await supabase
      .from("seller_profiles")
      .update({ stripe_account_id: account.id })
      .eq("id", seller.id);

    return NextResponse.json({ accountId: account.id });
  } catch (err: any) {
    console.error("Create connect account error:", err);
    const message = err?.message || "Error al crear cuenta de Stripe";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
