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

    const { data: seller } = await supabase
      .from("seller_profiles")
      .select("stripe_account_id")
      .eq("user_id", session.user.id)
      .single();

    if (!seller?.stripe_account_id) {
      return NextResponse.json(
        { error: "No tienes cuenta de Stripe" },
        { status: 400 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

    const accountLink = await stripe.accountLinks.create({
      account: seller.stripe_account_id,
      refresh_url: `${appUrl}/seller/onboarding`,
      return_url: `${appUrl}/seller/dashboard`,
      type: "account_onboarding",
    });

    return NextResponse.json({ url: accountLink.url });
  } catch (err) {
    console.error("Onboarding link error:", err);
    return NextResponse.json(
      { error: "Error al generar enlace de onboarding" },
      { status: 500 }
    );
  }
}
