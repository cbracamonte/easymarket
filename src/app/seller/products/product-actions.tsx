"use client";

import { useRouter } from "next/navigation";
import { toggleProductStatus, deleteProduct } from "./actions";
import Link from "next/link";

interface Props {
  productId: string;
  status: string;
}

export function ProductActions({ productId, status }: Props) {
  const router = useRouter();

  async function handleToggle() {
    const result = await toggleProductStatus(productId);
    if (result.success) router.refresh();
  }

  async function handleDelete() {
    if (!confirm("¿Estás seguro de eliminar este producto?")) return;
    const result = await deleteProduct(productId);
    if (result.success) router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href={`/seller/products/${productId}/edit`}
        className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        Editar
      </Link>
      {status !== "sold" && (
        <button
          onClick={handleToggle}
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          {status === "active" ? "Desactivar" : "Activar"}
        </button>
      )}
      <button
        onClick={handleDelete}
        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
      >
        Eliminar
      </button>
    </div>
  );
}
