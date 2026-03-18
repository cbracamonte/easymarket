import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { formatPEN, ORDER_STATUS_LABELS, VALID_TRANSITIONS } from "@/types";
import type { OrderStatus } from "@/types";
import { OrderStatusUpdater } from "./order-status-updater";
import { NavbarServer } from "@/components/navbar-server";

export default async function SellerOrdersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const supabase = createSupabaseAdmin();

  const { data: seller } = await supabase
    .from("seller_profiles")
    .select("id")
    .eq("user_id", session.user.id)
    .single();

  if (!seller) redirect("/seller/onboarding");

  const { data: orders } = await supabase
    .from("orders")
    .select(
      `
      *,
      product:products(title, images),
      buyer:next_auth.users!buyer_id(name, email)
    `
    )
    .eq("seller_id", seller.id)
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <NavbarServer />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Mis pedidos
        </h1>

        {orders?.length ? (
          <div className="space-y-4">
            {orders.map((order: Record<string, any>) => {
              const status = order.status as OrderStatus;
              const nextStatuses = VALID_TRANSITIONS[status];

              return (
                <div
                  key={order.id}
                  className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-zinc-900 dark:text-zinc-50">
                        {order.order_number}
                      </p>
                      <p className="mt-0.5 text-sm text-zinc-500">
                        {order.product?.title}
                      </p>
                      <p className="text-xs text-zinc-400">
                        Comprador: {order.buyer?.name || order.buyer?.email}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                        {formatPEN(order.seller_amount_cents)}
                      </p>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                          status === "paid"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : status === "delivered"
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                              : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                        }`}
                      >
                        {ORDER_STATUS_LABELS[status]}
                      </span>
                    </div>
                  </div>

                  {nextStatuses.length > 0 && (
                    <OrderStatusUpdater
                      orderId={order.id}
                      currentStatus={status}
                      nextStatuses={nextStatuses}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-500">Aún no tienes pedidos</p>
          </div>
        )}
      </div>
    </div>
  );
}
