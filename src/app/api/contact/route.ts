import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { sendTelegramNotification } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, contact, subject, message } = body;

    if (!name || !contact || !message) {
      return NextResponse.json(
        { error: "Name, contact, and message are required." },
        { status: 400 }
      );
    }

    // 1. Insert into Supabase inquiries
    let inquiryId: string | null = null;
    try {
      const { data, error } = await supabaseAdmin
        .from("inquiries")
        .insert([
          {
            name,
            contact,
            subject: subject || "VIP Client Inquiry",
            message,
            status: "new",
          },
        ])
        .select("id")
        .single();

      if (error) {
        console.error("[Supabase Error] inserting inquiry:", error);
      } else if (data) {
        inquiryId = data.id;
      }
    } catch (dbErr) {
      console.error("[Supabase Exception] inquiry:", dbErr);
    }

    // 2. Dispatch Telegram Alert to both Chat IDs (5195615040 & 6222427797)
    try {
      const timestamp = new Date().toLocaleString("en-US", { timeZone: "Asia/Kabul" });
      const text = `
📩 <b>S4 BEAUTY — NEW CONCIERGE INQUIRY</b> 📩
━━━━━━━━━━━━━━━━━━━━
👤 <b>From:</b> ${name}
📞 <b>Contact:</b> <code>${contact}</code>
🏷️ <b>Subject:</b> ${subject || "General Consultation"}
📝 <b>Message:</b>
<i>${message}</i>
🕒 <b>Time:</b> ${timestamp} (Kabul Time)
━━━━━━━━━━━━━━━━━━━━
⚡ <i>Auto-dispatched via S4 Beauty Engine</i>
`.trim();

      await sendTelegramNotification(text);
    } catch (tgErr) {
      console.error("[Telegram Error] inquiry:", tgErr);
    }

    return NextResponse.json(
      {
        success: true,
        inquiryId,
        message: "Your inquiry has been received by our concierge.",
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    console.error("[API Contact Exception]:", errorMessage);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
