"use client";

import { useRouter } from "next/navigation";
import { updateOrderStatus } from "./actions";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/types";
import { useState } from "react";

interface Props {
  orderId: string;
  currentStatus: OrderStatus;
  nextStatuses: OrderStatus[];
}

export function OrderStatusUpdater({
  orderId,
  currentStatus,
  nextStatuses,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleUpdate(newStatus: OrderStatus) {
    if (
      newStatus === "cancelled" &&
      !confirm("¿Estás seguro de cancelar este pedido?")
    ) {
      return;
    }

    setLoading(true);
    const result = await updateOrderStatus(orderId, newStatus);
    setLoading(false);

    if (result.error) {
      alert(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="mt-3 flex gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
      {nextStatuses.map((status) => (
        <button
          key={status}
          onClick={() => handleUpdate(status)}
          disabled={loading}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${
            status === "cancelled" || status === "refunded"
              ? "border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400"
              : "border border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
        >
          {ORDER_STATUS_LABELS[status]}
        </button>
      ))}
    </div>
  );
}
