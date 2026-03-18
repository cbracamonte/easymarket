"use server";

import { auth } from "@/lib/auth";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { VALID_TRANSITIONS, type OrderStatus } from "@/types";

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  note?: string
) {
  const session = await auth();
  if (!session?.user?.id) return { error: "No autorizado" };

  const supabase = createSupabaseAdmin();

  // Verify seller owns this order
  const { data: order } = await supabase
    .from("orders")
    .select("id, status, seller:seller_profiles!inner(user_id)")
    .eq("id", orderId)
    .single();

  if (!order || order.seller.user_id !== session.user.id) {
    return { error: "Pedido no encontrado" };
  }

  const currentStatus = order.status as OrderStatus;
  const allowed = VALID_TRANSITIONS[currentStatus];

  if (!allowed.includes(newStatus)) {
    return {
      error: `No se puede cambiar de "${currentStatus}" a "${newStatus}"`,
    };
  }

  const { error } = await supabase
    .from("orders")
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq("id", orderId);

  if (error) {
    console.error("Update order status error:", error);
    return { error: "Error al actualizar el estado" };
  }

  await supabase.from("order_status_history").insert({
    order_id: orderId,
    status: newStatus,
    note: note || null,
  });

  return { success: true };
}
