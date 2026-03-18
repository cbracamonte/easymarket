import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { formatPEN, ORDER_STATUS_LABELS } from "@/types";
import type { OrderStatus } from "@/types";
import Link from "next/link";
import { NavbarServer } from "@/components/navbar-server";

export default async function BuyerOrdersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const supabase = createSupabaseAdmin();

  const { data: orders } = await supabase
    .from("orders")
    .select(
      `
      *,
      product:products(title, images),
      seller:seller_profiles(display_name)
    `
    )
    .eq("buyer_id", session.user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <NavbarServer />
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Mis compras
        </h1>

        {orders?.length ? (
          <div className="space-y-4">
            {orders.map((order: Record<string, any>) => {
              const status = order.status as OrderStatus;
              return (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="block rounded-xl border border-zinc-200 bg-white p-4 transition-shadow hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex items-center gap-4">
                    {order.product?.images?.[0] ? (
                      <img
                        src={order.product.images[0]}
                        alt={order.product.title}
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-zinc-100 text-xs text-zinc-400 dark:bg-zinc-800">
                        Sin img
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-zinc-900 dark:text-zinc-50">
                        {order.product?.title}
                      </p>
                      <p className="text-sm text-zinc-500">
                        {order.order_number} &middot;{" "}
                        {order.seller?.display_name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-zinc-900 dark:text-zinc-50">
                        {formatPEN(order.total_cents)}
                      </p>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                          status === "delivered"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : status === "cancelled" || status === "refunded"
                              ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                              : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                        }`}
                      >
                        {ORDER_STATUS_LABELS[status]}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-500">Aún no tienes compras</p>
            <Link
              href="/products"
              className="mt-4 inline-block text-sm font-medium text-zinc-900 underline dark:text-zinc-50"
            >
              Explorar productos
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
