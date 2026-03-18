"use client";

import { useState } from "react";

interface Props {
  productId: string;
  disabled?: boolean;
}

export function BuyButton({ productId, disabled }: Props) {
  const [loading, setLoading] = useState(false);

  async function handleBuy() {
    setLoading(true);

    const res = await fetch("/api/stripe/create-checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity: 1 }),
    });

    const data = await res.json();
    setLoading(false);

    if (data.error) {
      alert(data.error);
      return;
    }

    if (data.url) {
      window.location.href = data.url;
    }
  }

  return (
    <button
      onClick={handleBuy}
      disabled={disabled || loading}
      className="w-full rounded-lg bg-zinc-900 px-4 py-3 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
    >
      {loading ? "Procesando..." : "Comprar ahora"}
    </button>
  );
}
