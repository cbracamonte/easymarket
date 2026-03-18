import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { formatPEN, ORDER_STATUS_LABELS } from "@/types";
import type { OrderStatus } from "@/types";
import Link from "next/link";
import { NavbarServer } from "@/components/navbar-server";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const supabase = createSupabaseAdmin();

  const { data: order } = await supabase
    .from("orders")
    .select(
      `
      *,
      product:products(title, images, description),
      seller:seller_profiles(display_name)
    `
    )
    .eq("id", id)
    .eq("buyer_id", session.user.id)
    .single();

  if (!order) notFound();

  const { data: history } = await supabase
    .from("order_status_history")
    .select("*")
    .eq("order_id", id)
    .order("created_at", { ascending: true });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <NavbarServer />
      <div className="mx-auto max-w-2xl px-4 py-8">
        <Link
          href="/orders"
          className="mb-4 inline-block text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
        >
          &larr; Mis compras
        </Link>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                Pedido {order.order_number}
              </h1>
              <p className="text-sm text-zinc-500">
                {new Date(order.created_at).toLocaleDateString("es-PE", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                order.status === "delivered"
                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
              }`}
            >
              {ORDER_STATUS_LABELS[order.status as OrderStatus]}
            </span>
          </div>

          <div className="mt-6 flex gap-4 border-t border-zinc-100 pt-6 dark:border-zinc-800">
            {order.product?.images?.[0] && (
              <img
                src={order.product.images[0]}
                alt={order.product.title}
                className="h-24 w-24 rounded-lg object-cover"
              />
            )}
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-50">
                {order.product?.title}
              </p>
              <p className="text-sm text-zinc-500">
                Vendedor: {order.seller?.display_name}
              </p>
              <p className="mt-2 text-lg font-bold text-zinc-900 dark:text-zinc-50">
                {formatPEN(order.total_cents)}
              </p>
            </div>
          </div>

          {/* Timeline */}
          {history && history.length > 0 && (
            <div className="mt-6 border-t border-zinc-100 pt-6 dark:border-zinc-800">
              <h2 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Historial
              </h2>
              <div className="space-y-3">
                {history.map((entry: { id: string; status: string; note: string | null; created_at: string }, i: number) => (
                  <div key={entry.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div
                        className={`h-3 w-3 rounded-full ${
                          i === history.length - 1
                            ? "bg-zinc-900 dark:bg-zinc-50"
                            : "bg-zinc-300 dark:bg-zinc-600"
                        }`}
                      />
                      {i < history.length - 1 && (
                        <div className="h-full w-px bg-zinc-200 dark:bg-zinc-700" />
                      )}
                    </div>
                    <div className="pb-3">
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                        {ORDER_STATUS_LABELS[entry.status as OrderStatus]}
                      </p>
                      {entry.note && (
                        <p className="text-xs text-zinc-500">{entry.note}</p>
                      )}
                      <p className="text-xs text-zinc-400">
                        {new Date(entry.created_at).toLocaleString("es-PE")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
