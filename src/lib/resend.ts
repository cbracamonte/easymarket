import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendSaleEmailParams {
  sellerEmail: string;
  sellerName: string;
  orderNumber: string;
  productTitle: string;
  totalFormatted: string;
  dashboardUrl: string;
}

export async function sendSaleNotificationEmail({
  sellerEmail,
  sellerName,
  orderNumber,
  productTitle,
  totalFormatted,
  dashboardUrl,
}: SendSaleEmailParams) {
  try {
    const { data, error } = await resend.emails.send({
      from: "EasyMarket <onboarding@resend.dev>",
      to: sellerEmail,
      subject: `Nueva venta - Pedido ${orderNumber}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Hola ${sellerName}, tienes una nueva venta!</h2>
          <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin: 16px 0;">
            <p><strong>Pedido:</strong> ${orderNumber}</p>
            <p><strong>Producto:</strong> ${productTitle}</p>
            <p><strong>Total:</strong> ${totalFormatted}</p>
          </div>
          <p>Revisa los detalles y prepara el envío desde tu dashboard:</p>
          <a href="${dashboardUrl}" style="display: inline-block; background: #18181b; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 8px;">
            Ver pedido
          </a>
          <p style="color: #71717a; margin-top: 24px; font-size: 14px;">
            — EasyMarket, tu marketplace en Trujillo
          </p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return { success: false, error };
    }
    return { success: true, data };
  } catch (err) {
    console.error("Email send failed:", err);
    return { success: false, error: err };
  }
}
