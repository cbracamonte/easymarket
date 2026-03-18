import { createSupabaseAdmin } from "@/lib/supabase/server";
import { formatPEN } from "@/types";
import { CONDITION_LABELS } from "@/lib/constants";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { Navbar } from "@/components/navbar";

export default async function HomePage() {
  const session = await auth();
  const supabase = createSupabaseAdmin();

  const { data: products } = await supabase
    .from("products")
    .select(
      `
      *,
      category:categories(name),
      city:cities(name),
      seller:seller_profiles(display_name)
    `
    )
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(6);

  const { data: categories } = await supabase
    .from("categories")
    .select("name, slug, icon")
    .order("name");

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <Navbar user={session?.user || null} />

      {/* Hero */}
      <section className="border-b border-zinc-200 bg-white px-4 py-20 text-center dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="mx-auto max-w-2xl text-4xl font-bold leading-tight tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
          Compra y vende en Trujillo
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-lg text-zinc-600 dark:text-zinc-400">
          El marketplace más simple para comprar y vender productos de segunda
          mano en tu ciudad. Pagos seguros con Stripe.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/products"
            className="rounded-lg bg-zinc-900 px-6 py-3 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Explorar productos
          </Link>
          <Link
            href="/seller/onboarding"
            className="rounded-lg border border-zinc-300 px-6 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Empezar a vender
          </Link>
        </div>
      </section>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="mb-6 text-xl font-bold text-zinc-900 dark:text-zinc-50">
            Categorías
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {categories.map((cat: { slug: string; icon: string | null; name: string }) => (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 transition-shadow hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {products && products.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-16">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
              Productos recientes
            </h2>
            <Link
              href="/products"
              className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              Ver todos &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product: Record<string, any>) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="group overflow-hidden rounded-xl border border-zinc-200 bg-white transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="aspect-square bg-zinc-100 dark:bg-zinc-800">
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
                <div className="p-4">
                  <p className="font-medium text-zinc-900 group-hover:text-zinc-700 dark:text-zinc-50">
                    {product.title}
                  </p>
                  <p className="mt-1 text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    {formatPEN(product.price_cents)}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
                    <span>{product.category?.name}</span>
                    <span>&middot;</span>
                    <span>{CONDITION_LABELS[product.condition]}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white px-4 py-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto max-w-6xl text-center">
          <p className="text-sm text-zinc-500">
            EasyMarket actúa como intermediario entre compradores y vendedores.
            Los precios están en Soles (PEN). Pagos procesados por Stripe.
          </p>
          <p className="mt-2 text-xs text-zinc-400">
            Trujillo, La Libertad, Perú
          </p>
        </div>
      </footer>
    </div>
  );
}
