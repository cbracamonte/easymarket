import { sendSaleNotificationEmail } from "@/lib/resend";
import { sendSaleWhatsAppNotification } from "@/lib/twilio";
import { formatPEN } from "@/types";

interface NotifySellerParams {
  sellerEmail: string;
  sellerName: string;
  sellerWhatsApp: string | null;
  orderNumber: string;
  productTitle: string;
  totalCents: number;
}

export async function notifySeller({
  sellerEmail,
  sellerName,
  sellerWhatsApp,
  orderNumber,
  productTitle,
  totalCents,
}: NotifySellerParams) {
  const totalFormatted = formatPEN(totalCents);
  const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL}/seller/orders`;

  const results = await Promise.allSettled([
    sendSaleNotificationEmail({
      sellerEmail,
      sellerName,
      orderNumber,
      productTitle,
      totalFormatted,
      dashboardUrl,
    }),
    sellerWhatsApp
      ? sendSaleWhatsAppNotification({
          to: sellerWhatsApp,
          orderNumber,
          productTitle,
          totalFormatted,
          dashboardUrl,
        })
      : Promise.resolve({ success: true, skipped: true }),
  ]);

  console.log("Notification results:", JSON.stringify(results, null, 2));
  return results;
}
