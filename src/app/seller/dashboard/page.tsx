import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { formatPEN, ORDER_STATUS_LABELS } from "@/types";
import Link from "next/link";
import { NavbarServer } from "@/components/navbar-server";

export default async function SellerDashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const supabase = createSupabaseAdmin();

  const { data: seller } = await supabase
    .from("seller_profiles")
    .select("*")
    .eq("user_id", session.user.id)
    .single();

  if (!seller) redirect("/seller/onboarding");

  // Fetch stats
  const { count: totalProducts } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("seller_id", seller.id)
    .neq("status", "deleted");

  const { count: activeProducts } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("seller_id", seller.id)
    .eq("status", "active");

  const { data: recentOrders } = await supabase
    .from("orders")
    .select("*, product:products(title)")
    .eq("seller_id", seller.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const { data: salesData } = await supabase
    .from("orders")
    .select("seller_amount_cents")
    .eq("seller_id", seller.id)
    .neq("status", "pending_payment")
    .neq("status", "cancelled");

  const totalEarnings =
    salesData?.reduce((sum: number, o: { seller_amount_cents: number }) => sum + o.seller_amount_cents, 0) || 0;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <NavbarServer />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Dashboard
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">
              Hola, {seller.display_name}
            </p>
          </div>
          <Link
            href="/seller/products/new"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            + Nuevo producto
          </Link>
        </div>

        {!seller.stripe_charges_enabled && (
          <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
            <p className="text-sm text-amber-800 dark:text-amber-200">
              Tu cuenta de Stripe no está configurada. No podrás recibir pagos
              hasta completar el onboarding.{" "}
              <Link
                href="/seller/onboarding"
                className="font-medium underline"
              >
                Completar ahora
              </Link>
            </p>
          </div>
        )}

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            {
              label: "Ganancias",
              value: formatPEN(totalEarnings),
            },
            {
              label: "Ventas",
              value: salesData?.length || 0,
            },
            { label: "Productos activos", value: activeProducts || 0 },
            { label: "Total productos", value: totalProducts || 0 },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {stat.label}
              </p>
              <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Quick links */}
        <div className="mb-8 flex gap-3">
          <Link
            href="/seller/products"
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Mis productos
          </Link>
          <Link
            href="/seller/orders"
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Mis pedidos
          </Link>
        </div>

        {/* Recent orders */}
        <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">
              Pedidos recientes
            </h2>
          </div>
          {recentOrders?.length ? (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {recentOrders.map((order: Record<string, any>) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                      {order.order_number}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {order.product?.title}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                      {formatPEN(order.seller_amount_cents)}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {
                        ORDER_STATUS_LABELS[
                          order.status as keyof typeof ORDER_STATUS_LABELS
                        ]
                      }
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="px-4 py-8 text-center text-sm text-zinc-500">
              Aún no tienes pedidos
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
