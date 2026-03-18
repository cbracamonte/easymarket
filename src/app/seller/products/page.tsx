import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { formatPEN } from "@/types";
import { CONDITION_LABELS } from "@/lib/constants";
import Link from "next/link";
import { ProductActions } from "./product-actions";
import { NavbarServer } from "@/components/navbar-server";

export default async function SellerProductsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const supabase = createSupabaseAdmin();

  const { data: seller } = await supabase
    .from("seller_profiles")
    .select("id")
    .eq("user_id", session.user.id)
    .single();

  if (!seller) redirect("/seller/onboarding");

  const { data: products } = await supabase
    .from("products")
    .select("*, category:categories(name)")
    .eq("seller_id", seller.id)
    .neq("status", "deleted")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <NavbarServer />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Mis productos
          </h1>
          <Link
            href="/seller/products/new"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            + Nuevo producto
          </Link>
        </div>

        {products?.length ? (
          <div className="space-y-3">
            {products.map((product: Record<string, any>) => (
              <div
                key={product.id}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-center gap-4">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="h-16 w-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-zinc-100 text-zinc-400 dark:bg-zinc-800">
                      Sin img
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-zinc-50">
                      {product.title}
                    </p>
                    <p className="text-sm text-zinc-500">
                      {product.category?.name} &middot;{" "}
                      {CONDITION_LABELS[product.condition]}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                        {formatPEN(product.price_cents)}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          product.status === "active"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : product.status === "sold"
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                              : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                        }`}
                      >
                        {product.status === "active"
                          ? "Activo"
                          : product.status === "sold"
                            ? "Vendido"
                            : "Inactivo"}
                      </span>
                    </div>
                  </div>
                </div>
                <ProductActions
                  productId={product.id}
                  status={product.status}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-500">Aún no tienes productos</p>
            <Link
              href="/seller/products/new"
              className="mt-4 inline-block text-sm font-medium text-zinc-900 underline dark:text-zinc-50"
            >
              Crear tu primer producto
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
