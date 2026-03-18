import twilio from "twilio";

function getTwilioClient() {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !sid.startsWith("AC")) {
    return null;
  }
  return twilio(sid, token);
}

interface SendWhatsAppParams {
  to: string; // e.g. "+51987654321"
  orderNumber: string;
  productTitle: string;
  totalFormatted: string;
  dashboardUrl: string;
}

export async function sendSaleWhatsAppNotification({
  to,
  orderNumber,
  productTitle,
  totalFormatted,
  dashboardUrl,
}: SendWhatsAppParams) {
  try {
    const client = getTwilioClient();
    if (!client) {
      console.warn("Twilio not configured (TWILIO_ACCOUNT_SID must start with AC)");
      return { success: false, error: "Twilio not configured" };
    }
    const message = await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM!,
      to: `whatsapp:${to}`,
      body: [
        `*Nueva venta en EasyMarket!*`,
        ``,
        `Pedido: ${orderNumber}`,
        `Producto: ${productTitle}`,
        `Total: ${totalFormatted}`,
        ``,
        `Ver detalles: ${dashboardUrl}`,
      ].join("\n"),
    });

    return { success: true, sid: message.sid };
  } catch (err) {
    console.error("WhatsApp send failed:", err);
    return { success: false, error: err };
  }
}
