import Link from "next/link";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 dark:bg-black">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl dark:bg-green-900/30">
          ✓
        </div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Pago exitoso
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Tu pedido{" "}
          {params.order && (
            <span className="font-mono font-semibold">{params.order}</span>
          )}{" "}
          ha sido confirmado. El vendedor será notificado por email y WhatsApp.
        </p>
        <div className="flex flex-col gap-3">
          <Link
            href="/orders"
            className="rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Ver mis pedidos
          </Link>
          <Link
            href="/products"
            className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            Seguir comprando
          </Link>
        </div>
      </div>
    </div>
  );
}
