import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";
import { OnboardingForm } from "./onboarding-form";
import { NavbarServer } from "@/components/navbar-server";

export default async function SellerOnboardingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const supabase = createSupabaseAdmin();

  const { data: existingSeller } = await supabase
    .from("seller_profiles")
    .select("id, stripe_charges_enabled, stripe_account_id")
    .eq("user_id", session.user.id)
    .single();

  // If DB says charges enabled, redirect
  if (existingSeller?.stripe_charges_enabled) {
    redirect("/seller/dashboard");
  }

  // Fallback: check directly with Stripe if webhook hasn't arrived yet
  if (existingSeller?.stripe_account_id && !existingSeller.stripe_charges_enabled) {
    try {
      const account = await stripe.accounts.retrieve(existingSeller.stripe_account_id);
      if (account.charges_enabled) {
        await supabase
          .from("seller_profiles")
          .update({
            stripe_charges_enabled: true,
            stripe_onboarding_complete: account.details_submitted,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existingSeller.id);
        redirect("/seller/dashboard");
      }
    } catch (err) {
      console.error("Error checking Stripe account:", err);
    }
  }

  const { data: cities } = await supabase
    .from("cities")
    .select("id, name")
    .order("name");

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <NavbarServer />
      <div className="flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Empieza a vender
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Completa tu perfil de vendedor y conecta con Stripe para recibir
            pagos
          </p>
        </div>
        <OnboardingForm
          cities={cities || []}
          existingSeller={existingSeller}
          userId={session.user.id}
        />
      </div>
      </div>
    </div>
  );
}
