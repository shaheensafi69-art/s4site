import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  try {
    // 1. Fetch live product from Supabase
    const { data: product } = await supabaseAdmin
      .from("products")
      .select("id, initial_stock, current_stock, batch_number, sku, in_stock")
      .eq("id", "s4-hel-3ml")
      .single();

    // 2. Fetch live batch from Supabase
    const { data: batch } = await supabaseAdmin
      .from("inventory_batches")
      .select("*")
      .eq("product_id", "s4-hel-3ml")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    // 3. Count total actual orders from Supabase
    const { data: orders } = await supabaseAdmin
      .from("orders")
      .select("quantity, status");

    const ordersCount = orders ? orders.length : 0;
    const unitsAllocated = orders
      ? orders.reduce((sum, o) => sum + (o.quantity || 1), 0)
      : (batch?.allocated_quantity || 2);

    const initialStock = product?.initial_stock || 120;
    const remainingStock = batch
      ? batch.available_quantity
      : (product?.current_stock || (initialStock - unitsAllocated));

    return NextResponse.json({
      success: true,
      initialStock,
      remainingStock: Math.max(0, remainingStock),
      unitsSold: unitsAllocated,
      batchNumber: batch?.batch_code || product?.batch_number || "BATCH #04-CH (UK Dispatch)",
      sku: product?.sku || "S4-HEL-003ML-UK",
      inStock: remainingStock > 0 && (product?.in_stock ?? true),
      lowStock: remainingStock <= 15,
      facility: batch?.facility || "Zurich Bio-Cellular Lab #04",
      expiryDate: batch?.expiry_date || "2028-10-15",
      ordersCount,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error reading inventory";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
