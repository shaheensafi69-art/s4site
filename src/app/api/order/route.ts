import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { sendOrderAlert } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customerName, phone, email, address, quantity, notes, voucherCode } = body;

    if (!customerName || !phone) {
      return NextResponse.json(
        { error: "Customer name and phone number are required." },
        { status: 400 }
      );
    }

    const qty = parseInt(quantity, 10) || 1;
    const finalTotalPrice = body.totalPrice || `${(qty * 39.0).toFixed(2)} £`;

    // 1. Store order in Supabase
    let orderId: string | null = null;
    try {
      const { data, error } = await supabaseAdmin
        .from("orders")
        .insert([
          {
            customer_name: customerName,
            phone,
            email: email || null,
            address: address || null,
            product: body.product || "S4 HEL Eyelash Serum (3ml)",
            quantity: qty,
            total_price: finalTotalPrice,
            status: "pending",
            notes: notes || null,
          },
        ])
        .select("id")
        .single();

      if (error) {
        console.error("[Supabase Error] inserting order:", error);
      } else if (data) {
        orderId = data.id;

        // 2. Real Database Inventory Deduction
        try {
          // Decrement in public.products
          const { data: currentProd } = await supabaseAdmin
            .from("products")
            .select("current_stock")
            .eq("id", "s4-hel-3ml")
            .single();

          if (currentProd) {
            const newStock = Math.max(0, currentProd.current_stock - qty);
            await supabaseAdmin
              .from("products")
              .update({
                current_stock: newStock,
                in_stock: newStock > 0,
                updated_at: new Date().toISOString(),
              })
              .eq("id", "s4-hel-3ml");
          }

          // Decrement in public.inventory_batches
          const { data: latestBatch } = await supabaseAdmin
            .from("inventory_batches")
            .select("id, available_quantity, allocated_quantity")
            .eq("product_id", "s4-hel-3ml")
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

          if (latestBatch) {
            await supabaseAdmin
              .from("inventory_batches")
              .update({
                available_quantity: Math.max(0, latestBatch.available_quantity - qty),
                allocated_quantity: latestBatch.allocated_quantity + qty,
                updated_at: new Date().toISOString(),
              })
              .eq("id", latestBatch.id);
          }

          // If voucher code used, increment voucher usage
          if (voucherCode) {
            const { data: vRow } = await supabaseAdmin
              .from("vouchers")
              .select("id, times_used")
              .eq("code", voucherCode.trim().toUpperCase())
              .single();

            if (vRow) {
              await supabaseAdmin
                .from("vouchers")
                .update({ times_used: vRow.times_used + 1 })
                .eq("id", vRow.id);
            }
          }
        } catch (invErr) {
          console.error("[Inventory Deduction Exception]:", invErr);
        }
      }
    } catch (dbErr) {
      console.error("[Supabase Exception]:", dbErr);
    }

    // 3. Dispatch Telegram Alert to both Chat IDs (5195615040 & 6222427797)
    try {
      await sendOrderAlert({
        customerName,
        phone,
        email,
        address,
        quantity: qty,
        totalPrice: finalTotalPrice,
        notes: notes ? `${notes} (DB ID: ${orderId || "Direct"})` : `DB ID: ${orderId || "Direct"}`,
      });
    } catch (tgErr) {
      console.error("[Telegram Error]:", tgErr);
    }

    return NextResponse.json(
      {
        success: true,
        orderId,
        message: "Your VIP order request has been registered and dispatched.",
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    console.error("[API Order Exception]:", errorMessage);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
