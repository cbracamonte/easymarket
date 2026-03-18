import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { ProductForm } from "../product-form";
import { NavbarServer } from "@/components/navbar-server";

export default async function NewProductPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const supabase = createSupabaseAdmin();

  const { data: seller } = await supabase
    .from("seller_profiles")
    .select("id")
    .eq("user_id", session.user.id)
    .single();

  if (!seller) redirect("/seller/onboarding");

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  const { data: cities } = await supabase
    .from("cities")
    .select("id, name")
    .order("name");

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <NavbarServer />
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Nuevo producto
        </h1>
        <ProductForm categories={categories || []} cities={cities || []} />
      </div>
    </div>
  );
}
