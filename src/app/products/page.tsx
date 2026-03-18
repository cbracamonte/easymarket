import { createSupabaseAdmin } from "@/lib/supabase/server";
import { formatPEN } from "@/types";
import { CONDITION_LABELS } from "@/lib/constants";
import Link from "next/link";
import { NavbarServer } from "@/components/navbar-server";

interface SearchParams {
  category?: string;
  condition?: string;
  min_price?: string;
  max_price?: string;
  q?: string;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = createSupabaseAdmin();

  let query = supabase
    .from("products")
    .select(
      `
      *,
      category:categories(name, slug),
      city:cities(name),
      seller:seller_profiles(display_name)
    `
    )
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (params.category) {
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", params.category)
      .single();
    if (cat) query = query.eq("category_id", cat.id);
  }

  if (params.condition) {
    query = query.eq("condition", params.condition);
  }

  if (params.min_price) {
    query = query.gte("price_cents", parseInt(params.min_price) * 100);
  }

  if (params.max_price) {
    query = query.lte("price_cents", parseInt(params.max_price) * 100);
  }

  if (params.q) {
    query = query.ilike("title", `%${params.q}%`);
  }

  const { data: products } = await query;
  const { data: categories } = await supabase
    .from("categories")
    .select("name, slug")
    .order("name");

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <NavbarServer />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Productos en Trujillo
        </h1>

        {/* Filters */}
        <form className="mb-6 flex flex-wrap gap-3">
          <input
            name="q"
            type="text"
            defaultValue={params.q}
            placeholder="Buscar productos..."
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm sm:w-64 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
          />
          <select
            name="category"
            defaultValue={params.category}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
          >
            <option value="">Todas las categorías</option>
            {categories?.map((cat: { slug: string; name: string }) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
          <select
            name="condition"
            defaultValue={params.condition}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
          >
            <option value="">Cualquier condición</option>
            {Object.entries(CONDITION_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Buscar
          </button>
        </form>

        {/* Product Grid */}
        {products?.length ? (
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
                    <span>&middot;</span>
                    <span>{product.city?.name}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    {product.seller?.display_name}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-500">
              No se encontraron productos
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
