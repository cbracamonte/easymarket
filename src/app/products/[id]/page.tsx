import { createSupabaseAdmin } from "@/lib/supabase/server";
import { formatPEN } from "@/types";
import { CONDITION_LABELS } from "@/lib/constants";
import { notFound } from "next/navigation";
import { BuyButton } from "./buy-button";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { NavbarServer } from "@/components/navbar-server";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createSupabaseAdmin();

  const { data: product } = await supabase
    .from("products")
    .select(
      `
      *,
      category:categories(name),
      city:cities(name),
      seller:seller_profiles(display_name, bio, stripe_charges_enabled)
    `
    )
    .eq("id", id)
    .eq("status", "active")
    .single();

  if (!product) notFound();

  const session = await auth();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <NavbarServer />
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Link
          href="/products"
          className="mb-4 inline-block text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
        >
          &larr; Volver a productos
        </Link>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Images */}
          <div className="space-y-3">
            <div className="aspect-square overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
              {product.images?.[0] ? (
                <img
                  src={product.images[0]}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-zinc-400">
                  Sin imagen
                </div>
              )}
            </div>
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.slice(1).map((img: string, i: number) => (
                  <img
                    key={i}
                    src={img}
                    alt={`${product.title} ${i + 2}`}
                    className="h-20 w-20 rounded-lg object-cover"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-zinc-500">
              <span>{product.category?.name}</span>
              <span>&middot;</span>
              <span>{CONDITION_LABELS[product.condition]}</span>
            </div>

            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {product.title}
            </h1>

            <p className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              {formatPEN(product.price_cents)}
            </p>

            <p className="mt-1 text-sm text-zinc-500">
              {product.city?.name}
            </p>

            <div className="mt-6 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                Vendedor: {product.seller?.display_name}
              </p>
              {product.seller?.bio && (
                <p className="mt-1 text-sm text-zinc-500">
                  {product.seller.bio}
                </p>
              )}
            </div>

            <div className="mt-6">
              {session?.user ? (
                <BuyButton
                  productId={product.id}
                  disabled={!product.seller?.stripe_charges_enabled}
                />
              ) : (
                <Link
                  href="/login"
                  className="block w-full rounded-lg bg-zinc-900 px-4 py-3 text-center text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  Inicia sesión para comprar
                </Link>
              )}
              {!product.seller?.stripe_charges_enabled && (
                <p className="mt-2 text-xs text-zinc-400">
                  Este vendedor aún no ha configurado sus pagos
                </p>
              )}
            </div>

            <div className="mt-6">
              <h2 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Descripción
              </h2>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {product.description}
              </p>
            </div>

            <p className="mt-6 text-xs text-zinc-400">
              EasyMarket actúa como intermediario. La transacción es entre
              comprador y vendedor. Pagos procesados de forma segura por Stripe.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
