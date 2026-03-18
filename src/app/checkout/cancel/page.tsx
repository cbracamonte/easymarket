import Link from "next/link";

export default async function CheckoutCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 dark:bg-black">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-zinc-100 text-4xl dark:bg-zinc-800">
          ✕
        </div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Pago cancelado
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          El pago fue cancelado. No se realizó ningún cargo.
        </p>
        <div className="flex flex-col gap-3">
          <Link
            href="/products"
            className="rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Volver a productos
          </Link>
        </div>
      </div>
    </div>
  );
}
