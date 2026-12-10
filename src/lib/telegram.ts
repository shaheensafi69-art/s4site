/**
 * S4 Beauty Telegram Notification Dispatcher
 * Sends synchronized notification alerts to both Telegram Chat IDs:
 * Chat 1: 5195615040
 * Chat 2: 6222427797
 */

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "9162739925:AAHqVS7tRDjIvmG_FqwyRQ4I2DfDBL_YGZg";
const CHAT_IDS = [
  process.env.TELEGRAM_CHAT_ID || "5195615040",
  process.env.TELEGRAM_CHAT_ID_2 || "6222427797",
].filter(Boolean);

export interface TelegramMessageOptions {
  parseMode?: "HTML" | "Markdown" | "MarkdownV2";
  disableWebPagePreview?: boolean;
}

export async function sendTelegramNotification(
  message: string,
  options: TelegramMessageOptions = { parseMode: "HTML" }
): Promise<{ success: boolean; results: Array<{ chatId: string; ok: boolean; error?: string }> }> {
  if (!TELEGRAM_BOT_TOKEN) {
    console.warn("[Telegram] Bot token is missing.");
    return { success: false, results: [] };
  }

  const results: Array<{ chatId: string; ok: boolean; error?: string }> = [];

  for (const chatId of CHAT_IDS) {
    try {
      const response = await fetch(
        `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: options.parseMode || "HTML",
            disable_web_page_preview: options.disableWebPagePreview ?? true,
          }),
        }
      );

      const data = await response.json();
      if (!data.ok) {
        console.error(`[Telegram] Error sending to chat ${chatId}:`, data.description);
        results.push({ chatId, ok: false, error: data.description });
      } else {
        results.push({ chatId, ok: true });
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      console.error(`[Telegram] Network exception for chat ${chatId}:`, errorMessage);
      results.push({ chatId, ok: false, error: errorMessage });
    }
  }

  const overallSuccess = results.some((r) => r.ok);
  return { success: overallSuccess, results };
}

/**
 * Dispatch an order or consultation alert formatted with luxury obsidian/gold emoji theme
 */
export async function sendOrderAlert(data: {
  customerName: string;
  phone: string;
  email?: string;
  address?: string;
  quantity?: number;
  totalPrice?: string;
  notes?: string;
}) {
  const timestamp = new Date().toLocaleString("en-US", { timeZone: "Asia/Kabul" });

  const text = `
✨ <b>S4 BEAUTY — NEW VIP ORDER / INQUIRY</b> ✨
━━━━━━━━━━━━━━━━━━━━
👤 <b>Customer:</b> ${data.customerName}
📞 <b>Phone:</b> <code>${data.phone}</code>
${data.email ? `✉️ <b>Email:</b> ${data.email}\n` : ""}${data.address ? `📍 <b>Address:</b> ${data.address}\n` : ""}📦 <b>Product:</b> S4 HEL Eyelash Serum (3ml)
💎 <b>Quantity:</b> ${data.quantity || 1} bottle(s)
💰 <b>Total:</b> ${data.totalPrice || "48.00 € / $52.00"}
${data.notes ? `📝 <b>Notes:</b> ${data.notes}\n` : ""}🕒 <b>Time:</b> ${timestamp} (Kabul Time)
━━━━━━━━━━━━━━━━━━━━
⚡ <i>Auto-dispatched via S4 Beauty Engine</i>
`.trim();

  return sendTelegramNotification(text);
}
