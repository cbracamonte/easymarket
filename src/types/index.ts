export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type ProductStatus = "active" | "inactive" | "sold" | "deleted";
export type ProductCondition = "new" | "like_new" | "good" | "fair";

export interface City {
  id: string;
  name: string;
  department: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  created_at: string;
}

export interface SellerProfile {
  id: string;
  user_id: string;
  display_name: string;
  bio: string | null;
  whatsapp_number: string | null;
  city_id: string;
  stripe_account_id: string | null;
  stripe_charges_enabled: boolean;
  stripe_onboarding_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  seller_id: string;
  category_id: string;
  city_id: string;
  title: string;
  description: string;
  price_cents: number;
  condition: ProductCondition;
  images: string[];
  status: ProductStatus;
  created_at: string;
  updated_at: string;
  // Joined fields
  seller?: SellerProfile;
  category?: Category;
  city?: City;
}

export interface Order {
  id: string;
  order_number: string;
  buyer_id: string;
  seller_id: string;
  product_id: string;
  quantity: number;
  total_cents: number;
  platform_fee_cents: number;
  seller_amount_cents: number;
  status: OrderStatus;
  stripe_checkout_session_id: string | null;
  stripe_payment_intent_id: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  product?: Product;
  seller?: SellerProfile;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string | null;
  created_at: string;
}

// Helpers
export function formatPEN(cents: number): string {
  return `S/ ${(cents / 100).toFixed(2)}`;
}

export function generateOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `EM-${ts}-${rand}`;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Pendiente de pago",
  paid: "Pagado",
  preparing: "Preparando",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
  refunded: "Reembolsado",
};

export const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ["paid", "cancelled"],
  paid: ["preparing", "cancelled", "refunded"],
  preparing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
  refunded: [],
};
