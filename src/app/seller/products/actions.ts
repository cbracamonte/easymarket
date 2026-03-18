"use server";

import { auth } from "@/lib/auth";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { z } from "zod";
import { PROHIBITED_KEYWORDS } from "@/lib/constants";

const productSchema = z.object({
  title: z.string().min(3, "Título debe tener al menos 3 caracteres").max(120),
  description: z
    .string()
    .min(10, "Descripción debe tener al menos 10 caracteres")
    .max(2000),
  price_cents: z.number().int().positive("El precio debe ser mayor a 0"),
  category_id: z.string().uuid("Categoría inválida"),
  city_id: z.string().uuid("Ciudad inválida"),
  condition: z.enum(["new", "like_new", "good", "fair"]),
  images: z.array(z.string()).max(5, "Máximo 5 imágenes"),
});

function containsProhibitedContent(text: string): boolean {
  const lower = text.toLowerCase();
  return PROHIBITED_KEYWORDS.some((keyword) => lower.includes(keyword));
}

async function getSellerProfile(userId: string) {
  const supabase = createSupabaseAdmin();
  const { data } = await supabase
    .from("seller_profiles")
    .select("id")
    .eq("user_id", userId)
    .single();
  return data;
}

export async function createProduct(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "No autorizado" };

  const seller = await getSellerProfile(session.user.id);
  if (!seller) return { error: "No tienes perfil de vendedor" };

  const raw = {
    title: formData.get("title") as string,
    description: formData.get("description") as string,
    price_cents: Math.round(
      parseFloat(formData.get("price") as string) * 100
    ),
    category_id: formData.get("category_id") as string,
    city_id: formData.get("city_id") as string,
    condition: formData.get("condition") as string,
    images: JSON.parse((formData.get("images") as string) || "[]"),
  };

  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const data = parsed.data;

  if (
    containsProhibitedContent(data.title) ||
    containsProhibitedContent(data.description)
  ) {
    return { error: "El producto contiene contenido prohibido" };
  }

  const supabase = createSupabaseAdmin();
  const { data: product, error } = await supabase
    .from("products")
    .insert({
      seller_id: seller.id,
      ...data,
    })
    .select("id")
    .single();

  if (error) {
    console.error("Create product error:", error);
    return { error: "Error al crear el producto" };
  }

  return { success: true, productId: product.id };
}

export async function updateProduct(productId: string, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "No autorizado" };

  const seller = await getSellerProfile(session.user.id);
  if (!seller) return { error: "No tienes perfil de vendedor" };

  const raw = {
    title: formData.get("title") as string,
    description: formData.get("description") as string,
    price_cents: Math.round(
      parseFloat(formData.get("price") as string) * 100
    ),
    category_id: formData.get("category_id") as string,
    city_id: formData.get("city_id") as string,
    condition: formData.get("condition") as string,
    images: JSON.parse((formData.get("images") as string) || "[]"),
  };

  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const data = parsed.data;

  if (
    containsProhibitedContent(data.title) ||
    containsProhibitedContent(data.description)
  ) {
    return { error: "El producto contiene contenido prohibido" };
  }

  const supabase = createSupabaseAdmin();
  const { error } = await supabase
    .from("products")
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq("id", productId)
    .eq("seller_id", seller.id);

  if (error) {
    console.error("Update product error:", error);
    return { error: "Error al actualizar el producto" };
  }

  return { success: true };
}

export async function deleteProduct(productId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "No autorizado" };

  const seller = await getSellerProfile(session.user.id);
  if (!seller) return { error: "No tienes perfil de vendedor" };

  const supabase = createSupabaseAdmin();
  const { error } = await supabase
    .from("products")
    .update({ status: "deleted", updated_at: new Date().toISOString() })
    .eq("id", productId)
    .eq("seller_id", seller.id);

  if (error) {
    console.error("Delete product error:", error);
    return { error: "Error al eliminar el producto" };
  }

  return { success: true };
}

export async function toggleProductStatus(productId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "No autorizado" };

  const seller = await getSellerProfile(session.user.id);
  if (!seller) return { error: "No tienes perfil de vendedor" };

  const supabase = createSupabaseAdmin();

  const { data: product } = await supabase
    .from("products")
    .select("status")
    .eq("id", productId)
    .eq("seller_id", seller.id)
    .single();

  if (!product) return { error: "Producto no encontrado" };

  const newStatus = product.status === "active" ? "inactive" : "active";

  const { error } = await supabase
    .from("products")
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq("id", productId)
    .eq("seller_id", seller.id);

  if (error) {
    console.error("Toggle product status error:", error);
    return { error: "Error al cambiar el estado" };
  }

  return { success: true, newStatus };
}
