"use server";

import { auth } from "@/lib/auth";
import { createSupabaseAdmin } from "@/lib/supabase/server";

export async function updateProfile(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "No autenticado" };
  }

  const name = (formData.get("name") as string)?.trim();
  if (!name || name.length < 2) {
    return { error: "El nombre debe tener al menos 2 caracteres" };
  }

  const supabase = createSupabaseAdmin();

  const { error } = await supabase
    .schema("next_auth" as any)
    .from("users")
    .update({ name })
    .eq("id", session.user.id);

  if (error) {
    console.error("Error updating profile:", error);
    return { error: "Error al actualizar el perfil" };
  }

  return { success: true };
}
