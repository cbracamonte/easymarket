"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  cities: { id: string; name: string }[];
  existingSeller: { id: string; stripe_charges_enabled: boolean } | null;
  userId: string;
}

export function OnboardingForm({ cities, existingSeller }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"profile" | "stripe">(
    existingSeller ? "stripe" : "profile"
  );

  async function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);

    const res = await fetch("/api/seller/create-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        display_name: formData.get("display_name"),
        bio: formData.get("bio"),
        whatsapp_number: formData.get("whatsapp_number"),
        city_id: formData.get("city_id"),
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (data.error) {
      setError(data.error);
      return;
    }

    setStep("stripe");
  }

  async function handleStripeConnect() {
    setLoading(true);
    setError("");

    // Create Stripe Connect account
    let res = await fetch("/api/stripe/create-connect-account", {
      method: "POST",
    });
    let data = await res.json();

    if (data.error && data.error !== "Ya tienes una cuenta de Stripe conectada") {
      setError(data.error);
      setLoading(false);
      return;
    }

    // Get onboarding link
    res = await fetch("/api/stripe/onboarding-link", { method: "POST" });
    data = await res.json();

    if (data.error) {
      setError(data.error);
      setLoading(false);
      return;
    }

    // Redirect to Stripe onboarding
    window.location.href = data.url;
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      {step === "profile" ? (
        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Nombre de vendedor
            </label>
            <input
              name="display_name"
              required
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
              placeholder="Tu nombre o nombre de tu tienda"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Bio (opcional)
            </label>
            <textarea
              name="bio"
              rows={3}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
              placeholder="Cuéntanos sobre ti o tu negocio"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              WhatsApp (para notificaciones)
            </label>
            <input
              name="whatsapp_number"
              type="tel"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
              placeholder="+51987654321"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Ciudad
            </label>
            <select
              name="city_id"
              required
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
            >
              <option value="">Selecciona una ciudad</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {loading ? "Guardando..." : "Continuar"}
          </button>
        </form>
      ) : (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 text-2xl dark:bg-zinc-800">
            💳
          </div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Conecta tu cuenta de pagos
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Usamos Stripe para procesar pagos de forma segura. Recibirás el 95%
            de cada venta directamente en tu cuenta.
          </p>
          <button
            onClick={handleStripeConnect}
            disabled={loading}
            className="w-full rounded-lg bg-[#635bff] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#5851db] disabled:opacity-50"
          >
            {loading ? "Conectando..." : "Conectar con Stripe"}
          </button>
          <button
            onClick={() => router.push("/seller/dashboard")}
            className="w-full text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            Hacer esto después
          </button>
        </div>
      )}
    </div>
  );
}
