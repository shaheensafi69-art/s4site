import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  try {
    // 1. Fetch live product from Supabase
    const { data: productRow, error: pErr } = await supabaseAdmin
      .from("products")
      .select("*")
      .eq("id", "s4-hel-3ml")
      .single();

    if (pErr || !productRow) {
      console.error("[Product API] Error fetching product from Supabase:", pErr);
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // 2. Fetch live pricing tiers
    const { data: tierRows, error: tErr } = await supabaseAdmin
      .from("pricing_tiers")
      .select("*")
      .eq("product_id", "s4-hel-3ml")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (tErr) {
      console.warn("[Product API] Error fetching pricing tiers:", tErr);
    }

    // 3. Fetch latest inventory batch
    const { data: batchRow } = await supabaseAdmin
      .from("inventory_batches")
      .select("*")
      .eq("product_id", "s4-hel-3ml")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    // 4. Fetch live shipping rules
    const { data: shippingRules } = await supabaseAdmin
      .from("shipping_rules")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    // 5. Fetch live vouchers
    const { data: vouchers } = await supabaseAdmin
      .from("vouchers")
      .select("code, discount_percent, discount_amount_gbp, description, is_active")
      .eq("is_active", true);

    const formattedTiers = (tierRows || []).map((t) => ({
      id: t.id,
      quantity: t.quantity,
      name: t.name,
      badge: t.badge || undefined,
      priceGBP: Number(t.price_gbp),
      priceUSD: Number(t.price_usd || 0),
      priceEUR: Number(t.price_eur || 0),
      originalPriceGBP: Number(t.original_price_gbp || t.price_gbp),
      savingsGBP: Number(t.savings_gbp || 0),
      description: t.description || "",
      isFeatured: !!t.is_featured,
    }));

    const responseData = {
      success: true,
      product: {
        id: productRow.id,
        slug: productRow.slug,
        name: productRow.name,
        subtitle: productRow.subtitle,
        volume: productRow.volume,
        sku: productRow.sku,
        batchNumber: batchRow?.batch_code || productRow.batch_number,
        initialStock: productRow.initial_stock,
        currentStock: batchRow ? batchRow.available_quantity : productRow.current_stock,
        inStock: productRow.in_stock,
        basePriceGBP: Number(productRow.base_price_gbp),
        originalPriceGBP: Number(productRow.original_price_gbp),
        currency: productRow.currency,
        currencySymbol: productRow.currency_symbol,
        rating: Number(productRow.rating),
        reviewCount: productRow.review_count,
        features: productRow.features || [],
        clinicalStats: productRow.clinical_stats || {},
        ingredientsSummary: productRow.ingredients_summary,
        ingredientsInci: productRow.ingredients_inci,
        usageInstructions: productRow.usage_instructions,
        origin: productRow.origin,
        images: productRow.images,
        tiers: formattedTiers,
        shippingRules: shippingRules || [],
        vouchers: vouchers || [],
      },
    };

    return NextResponse.json(responseData, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("[Product API Exception]:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
