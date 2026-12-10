import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { supabaseAdmin } from "@/lib/supabase";
import { sendTelegramNotification } from "@/lib/telegram";
import { getStoreSettings } from "@/lib/storeSettings";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      orderId,
      customerEmail,
      customerName,
      carrier = "Royal Mail Tracked 24",
      trackingId,
      customMessage,
    } = body;

    if (!orderId || !trackingId) {
      return NextResponse.json(
        { error: "Order ID and Tracking ID are mandatory for dispatch." },
        { status: 400 }
      );
    }

    const settings = await getStoreSettings();
    const activeTrackingId = trackingId.trim();
    const activeCarrier = carrier.trim();
    const recipientEmail = customerEmail?.trim() || "";
    const recipientName = customerName?.trim() || "Valued Client";

    // 1. Fetch current order from Supabase
    const { data: currentOrder, error: orderFetchErr } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single();

    if (orderFetchErr || !currentOrder) {
      return NextResponse.json(
        { error: `Order not found: ${orderFetchErr?.message || "Invalid order ID"}` },
        { status: 404 }
      );
    }

    const nowIso = new Date().toISOString();
    const dispatchMeta = `[DISPATCHED: ${nowIso} | CARRIER: ${activeCarrier} | TRACKING: ${activeTrackingId} | EMAIL: ${recipientEmail || "N/A"}]`;

    // Append to existing notes
    const updatedNotes = currentOrder.notes
      ? `${currentOrder.notes} | ${dispatchMeta}`
      : dispatchMeta;

    // 2. Update order in Supabase
    const { error: updateErr } = await supabaseAdmin
      .from("orders")
      .update({
        status: "dispatched",
        notes: updatedNotes,
      })
      .eq("id", orderId);

    if (updateErr) {
      console.error("[Supabase Dispatch Update Error]:", updateErr);
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    // 3. Prepare and Send Luxury Email via Nodemailer
    let emailStatus = { sent: false, simulated: false, message: "" };

    const hostUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      req.headers.get("origin") ||
      "https://s4beauty.co.uk";
    const trackUrl = `${hostUrl}/track?id=${encodeURIComponent(activeTrackingId)}`;

    const luxuryEmailHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Your S4 HEL Eyelash Serum Has Dispatched</title>
  <style>
    body { margin: 0; padding: 0; background-color: #F8F8FA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1D1D1F; }
    .wrapper { max-width: 600px; margin: 30px auto; background-color: #FFFFFF; border-radius: 24px; border: 1px solid rgba(0,0,0,0.06); overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.03); }
    .header { padding: 40px 36px 24px 36px; text-align: center; border-bottom: 1px solid #F0F0F2; background: linear-gradient(180deg, #FFFFFF 0%, #FAFAFC 100%); }
    .brand-badge { display: inline-block; padding: 4px 14px; background: #0A0A0C; color: #FFFFFF; border-radius: 100px; font-size: 11px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 16px; }
    .headline { font-size: 24px; font-weight: 700; color: #0A0A0C; margin: 0 0 8px 0; letter-spacing: -0.02em; }
    .subhead { font-size: 13px; color: #6E6E73; margin: 0; line-height: 1.5; }
    .content { padding: 36px; }
    .greeting { font-size: 15px; font-weight: 600; color: #1D1D1F; margin-bottom: 16px; }
    .lead-p { font-size: 14px; line-height: 1.6; color: #48484A; margin-bottom: 24px; }
    .tracking-card { background: #F8F8FA; border: 1px solid #E5E5EA; border-radius: 18px; padding: 22px; margin-bottom: 28px; }
    .tracking-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; font-size: 12px; }
    .tracking-label { color: #8E8E93; font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em; font-size: 10px; }
    .tracking-val { color: #0A0A0C; font-weight: 700; font-family: monospace; font-size: 14px; }
    .btn-track { display: block; text-align: center; background: #0A0A0C; color: #FFFFFF !important; text-decoration: none; padding: 14px 28px; border-radius: 14px; font-weight: 600; font-size: 13px; letter-spacing: 0.02em; margin-top: 16px; box-shadow: 0 4px 14px rgba(0,0,0,0.1); }
    .details-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 12px; }
    .details-table td { padding: 10px 0; border-bottom: 1px solid #F2F2F7; }
    .custom-msg { background: #F2F5FB; border-left: 3px solid #0071E3; padding: 14px; border-radius: 8px; font-size: 13px; color: #1D1D1F; line-height: 1.5; margin-bottom: 24px; }
    .footer { padding: 28px 36px; background-color: #FAFAFC; border-top: 1px solid #F0F0F2; text-align: center; font-size: 11px; color: #8E8E93; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <div class="brand-badge">S4 Beauty London</div>
      <h1 class="headline">Your Regimen Has Dispatched</h1>
      <p class="subhead">Clinical Cold-Seal Release • Batch #04-CH Handcrafted</p>
    </div>

    <div class="content">
      <div class="greeting">Dear ${recipientName},</div>
      
      <p class="lead-p">
        We are delighted to confirm that your bespoke reserve of <strong>S4 HEL Eyelash Serum</strong> has completed clinical quality checks at our London apothecary and is now in transit with <strong>${activeCarrier}</strong>.
      </p>

      ${
        customMessage
          ? `<div class="custom-msg"><strong>Note from London Atelier:</strong><br>${customMessage.replace(
              /\n/g,
              "<br>"
            )}</div>`
          : ""
      }

      <div class="tracking-card">
        <div style="margin-bottom: 12px;">
          <div class="tracking-label">Assigned Carrier</div>
          <div class="tracking-val" style="font-family: inherit; font-size: 15px; margin-top: 2px;">${activeCarrier}</div>
        </div>
        <div style="margin-bottom: 16px;">
          <div class="tracking-label">Live Consignment Tracking ID</div>
          <div class="tracking-val" style="color: #0071E3; font-size: 16px; margin-top: 2px;">${activeTrackingId}</div>
        </div>
        
        <a href="${trackUrl}" class="btn-track" target="_blank">
          Track Your Delivery In Real-Time →
        </a>
      </div>

      <table class="details-table">
        <tr>
          <td style="color: #8E8E93;">Order Reference:</td>
          <td style="text-align: right; font-weight: 600; font-family: monospace;">#${currentOrder.id.slice(0, 8).toUpperCase()}</td>
        </tr>
        <tr>
          <td style="color: #8E8E93;">Item:</td>
          <td style="text-align: right; font-weight: 600;">${currentOrder.product} (${currentOrder.quantity}x)</td>
        </tr>
        <tr>
          <td style="color: #8E8E93;">Delivery Address:</td>
          <td style="text-align: right; font-weight: 500; max-width: 250px;">${currentOrder.address || "UK Priority Courier"}</td>
        </tr>
        <tr>
          <td style="color: #8E8E93;">Apothecary Batch:</td>
          <td style="text-align: right; font-weight: 600; color: #1B5E20;">Batch #04-CH (Obsidian UV-Seal)</td>
        </tr>
      </table>

      <p style="font-size: 12px; color: #8E8E93; line-height: 1.5; margin: 0;">
        <strong>Application Reminder:</strong> Apply one delicate brushstroke along the root line of your upper eyelashes every evening on clean, dry skin. 
      </p>
    </div>

    <div class="footer">
      <p style="margin: 0 0 8px 0;"><strong>S4 HEL London Atelier</strong> • Harley Street & Mayfair Partnered</p>
      <p style="margin: 0 0 12px 0;">Concierge Support: +44 7477 218671 • <a href="mailto:concierge@s4beauty.co.uk" style="color: #6E6E73;">concierge@s4beauty.co.uk</a></p>
      <p style="margin: 0; font-size: 10px; color: #AEAEB2;">© ${new Date().getFullYear()} S4 Beauty Group Ltd. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `;

    // Check if SMTP is configured
    if (settings.smtp?.host && settings.smtp?.user && settings.smtp?.pass && recipientEmail) {
      try {
        const transporter = nodemailer.createTransport({
          host: settings.smtp.host,
          port: settings.smtp.port || 465,
          secure: settings.smtp.secure ?? true,
          auth: {
            user: settings.smtp.user,
            pass: settings.smtp.pass,
          },
        });

        await transporter.sendMail({
          from: `"${settings.smtp.fromName || "S4 HEL London Atelier"}" <${settings.smtp.fromEmail || settings.smtp.user}>`,
          to: recipientEmail,
          replyTo: settings.smtp.replyTo || settings.smtp.fromEmail,
          subject: `Your S4 HEL Eyelash Serum has Dispatched • Tracking: ${activeTrackingId}`,
          text: `Dear ${recipientName},\n\nYour S4 HEL Eyelash Serum order has dispatched via ${activeCarrier}.\nTracking ID: ${activeTrackingId}\nTrack live: ${trackUrl}\n\nThank you,\nS4 HEL London Atelier`,
          html: luxuryEmailHtml,
        });

        emailStatus = {
          sent: true,
          simulated: false,
          message: `Dispatch email successfully transmitted to ${recipientEmail}`,
        };
      } catch (mailErr: unknown) {
        const mailMsg = mailErr instanceof Error ? mailErr.message : "SMTP send failed";
        console.warn("[SMTP Send Error]:", mailMsg);
        emailStatus = {
          sent: false,
          simulated: true,
          message: `SMTP connection error: ${mailMsg}. Recorded dispatch in database and Telegram.`,
        };
      }
    } else {
      // SMTP not configured yet or no recipient email
      console.log(`[Dispatch Email Simulation] To: ${recipientEmail || "No customer email"} | Tracking: ${activeTrackingId}`);
      emailStatus = {
        sent: true,
        simulated: true,
        message: recipientEmail
          ? `Dispatched! Simulated email ready. (Connect your business SMTP in Admin Settings for live delivery)`
          : `Order dispatched with tracking ${activeTrackingId}. (No customer email on file)`,
      };
    }

    // 4. Send Telegram Alert to Both Admin Chat IDs
    try {
      const telegramAlert = `
📦 <b>ORDER DISPATCHED VIA ADMIN</b>
━━━━━━━━━━━━━━━━━━━━
👤 <b>Customer:</b> ${recipientName}
📞 <b>Phone:</b> <code>${currentOrder.phone}</code>
✉️ <b>Email:</b> ${recipientEmail || "N/A"}
🚚 <b>Courier:</b> ${activeCarrier}
🏷️ <b>Tracking ID:</b> <code>${activeTrackingId}</code>
📍 <b>Address:</b> ${currentOrder.address || "—"}
📦 <b>Items:</b> ${currentOrder.quantity}x (${currentOrder.product})
🔗 <b>Live Portal:</b> ${trackUrl}
━━━━━━━━━━━━━━━━━━━━
<i>Status updated to DISPATCHED in database.</i>
      `.trim();

      await sendTelegramNotification(telegramAlert);
    } catch (tgErr) {
      console.warn("[Telegram Dispatch Alert Error]:", tgErr);
    }

    return NextResponse.json({
      success: true,
      orderId,
      trackingId: activeTrackingId,
      carrier: activeCarrier,
      trackUrl,
      emailStatus,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal error during order dispatch";
    console.error("[Dispatch API Exception]:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
