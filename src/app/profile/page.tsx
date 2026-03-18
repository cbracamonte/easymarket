import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { NavbarServer } from "@/components/navbar-server";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const supabase = createSupabaseAdmin();

  // Get user data from next_auth.users
  const { data: userData } = await supabase
    .schema("next_auth" as any)
    .from("users")
    .select("id, name, email, image")
    .eq("id", session.user.id)
    .single();

  // Check if user has a seller profile
  const { data: sellerProfile } = await supabase
    .from("seller_profiles")
    .select("id, display_name, bio, whatsapp_number, stripe_charges_enabled")
    .eq("user_id", session.user.id)
    .single();

  // Get order counts
  const { count: purchaseCount } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("buyer_id", session.user.id);

  let salesCount = 0;
  if (sellerProfile) {
    const { count } = await supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("seller_id", sellerProfile.id);
    salesCount = count || 0;
  }

  const user = userData || {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <NavbarServer />

      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-8 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Mi perfil
        </h1>

        {/* Profile Card */}
        <div className="mb-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-start gap-5">
            {/* Avatar */}
            <div className="shrink-0">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name || "Avatar"}
                  className="h-20 w-20 rounded-full object-cover ring-4 ring-zinc-100 dark:ring-zinc-800"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-zinc-900 text-2xl font-bold text-white ring-4 ring-zinc-100 dark:bg-zinc-200 dark:text-zinc-900 dark:ring-zinc-800">
                  {(user.name?.[0] || user.email?.[0] || "U").toUpperCase()}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                {user.name || "Sin nombre"}
              </h2>
              <p className="mt-0.5 text-sm text-zinc-500">{user.email}</p>

              <div className="mt-4 flex flex-wrap gap-3">
                <div className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-800">
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Compras</p>
                  <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                    {purchaseCount || 0}
                  </p>
                </div>
                {sellerProfile && (
                  <div className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-800">
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Ventas</p>
                    <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                      {salesCount}
                    </p>
                  </div>
                )}
                {sellerProfile && (
                  <div className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-800">
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Stripe</p>
                    <p className="text-lg font-semibold">
                      {sellerProfile.stripe_charges_enabled ? (
                        <span className="text-green-600 dark:text-green-400">Activo</span>
                      ) : (
                        <span className="text-amber-600 dark:text-amber-400">Pendiente</span>
                      )}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="mb-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Información personal
          </h3>
          <ProfileForm
            userId={user.id}
            defaultName={user.name || ""}
            defaultEmail={user.email || ""}
          />
        </div>

        {/* Seller Profile Section */}
        {sellerProfile ? (
          <div className="mb-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Perfil de vendedor
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Nombre de tienda</p>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  {sellerProfile.display_name}
                </p>
              </div>
              {sellerProfile.bio && (
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Bio</p>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                    {sellerProfile.bio}
                  </p>
                </div>
              )}
              {sellerProfile.whatsapp_number && (
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">WhatsApp</p>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                    {sellerProfile.whatsapp_number}
                  </p>
                </div>
              )}
              <a
                href="/seller/dashboard"
                className="mt-2 inline-block text-sm font-medium text-zinc-900 underline dark:text-zinc-50"
              >
                Ir al panel de vendedor
              </a>
            </div>
          </div>
        ) : (
          <div className="mb-6 rounded-xl border border-dashed border-zinc-300 bg-white p-6 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              ¿Quieres vender productos?
            </p>
            <a
              href="/seller/onboarding"
              className="mt-2 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Empezar a vender
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
