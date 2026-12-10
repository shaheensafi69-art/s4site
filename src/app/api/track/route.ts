import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("id") || searchParams.get("q") || searchParams.get("query");

    if (!query || query.trim().length < 3) {
      return NextResponse.json(
        { error: "Please enter a valid Tracking ID, Order Reference, or Phone Number." },
        { status: 400 }
      );
    }

    const cleanQuery = query.trim();

    // Query Supabase for matching orders
    // Try by ID directly first
    let matchingOrders: Array<Record<string, unknown>> = [];

    // 1. Try exact UUID match
    if (
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        cleanQuery
      )
    ) {
      const { data } = await supabaseAdmin
        .from("orders")
        .select("*")
        .eq("id", cleanQuery);
      if (data && data.length > 0) matchingOrders = data;
    }

    // 1b. Try tracking_number match
    if (matchingOrders.length === 0) {
      const { data } = await supabaseAdmin
        .from("orders")
        .select("*")
        .ilike("tracking_number", cleanQuery);
      if (data && data.length > 0) matchingOrders = data;
    }

    // 2. If not found, search in notes (contains tracking ID, order ref)
    if (matchingOrders.length === 0) {
      const { data } = await supabaseAdmin
        .from("orders")
        .select("*")
        .ilike("notes", `%${cleanQuery}%`)
        .order("created_at", { ascending: false })
        .limit(5);

      if (data && data.length > 0) matchingOrders = data;
    }

    // 3. If still not found, search by phone
    if (matchingOrders.length === 0) {
      const digitsOnly = cleanQuery.replace(/[^0-9]/g, "");
      if (digitsOnly.length >= 6) {
        const { data } = await supabaseAdmin
          .from("orders")
          .select("*")
          .ilike("phone", `%${digitsOnly}%`)
          .order("created_at", { ascending: false })
          .limit(5);

        if (data && data.length > 0) matchingOrders = data;
      }
    }

    // 4. Search by customer email
    if (matchingOrders.length === 0 && cleanQuery.includes("@")) {
      const { data } = await supabaseAdmin
        .from("orders")
        .select("*")
        .ilike("email", `%${cleanQuery}%`)
        .order("created_at", { ascending: false })
        .limit(5);

      if (data && data.length > 0) matchingOrders = data;
    }

    if (matchingOrders.length === 0) {
      return NextResponse.json(
        {
          error:
            "No consignment record found for this identifier. Please verify your Tracking ID (e.g. RM...GB) or Order Reference.",
        },
        { status: 404 }
      );
    }

    // Use the latest matching order
    const order = matchingOrders[0];
    const notesStr = String(order.notes || "");

    // Extract carrier and tracking info from direct columns or notes if present
    const trackingMatch = notesStr.match(/TRACKING:\s*([^|\]]+)/i);
    const carrierMatch = notesStr.match(/CARRIER:\s*([^|\]]+)/i);
    const dispatchedMatch = notesStr.match(/DISPATCHED:\s*([^|\]]+)/i);
    const refMatch = notesStr.match(/Ref:\s*([^\]]+)/i);

    const trackingId =
      order.tracking_number
        ? String(order.tracking_number)
        : (trackingMatch ? trackingMatch[1].trim() : null);

    const carrier: string =
      order.courier
        ? String(order.courier)
        : (carrierMatch ? carrierMatch[1].trim() : "Royal Mail Tracked 24");

    const dispatchedAt =
      order.status === "shipped" || order.status === "dispatched"
        ? (order.updated_at || order.created_at)
        : (dispatchedMatch ? dispatchedMatch[1].trim() : null);

    // Mask customer name for privacy (e.g. "Sarah M***")
    const rawName = String(order.customer_name || "Valued Client").trim();
    const nameParts = rawName.split(" ");
    const maskedName =
      nameParts.length > 1
        ? `${nameParts[0]} ${nameParts[1].charAt(0)}***`
        : `${rawName.charAt(0)}***`;

    // Mask address (show city & country only)
    const rawAddress = String(order.address || "");
    const addressParts = rawAddress.split(",").map((s) => s.trim());
    const destinationCity =
      addressParts.length >= 2
        ? addressParts.slice(-2).join(", ")
        : rawAddress || "United Kingdom";

    // Build timeline stages
    const isDispatched = order.status === "dispatched" || order.status === "delivered";
    const isDelivered = order.status === "delivered";

    const stages = [
      {
        id: "placed",
        title: "Order Placed & Verified",
        description: "Payment confirmed, reserved in London Atelier registry.",
        timestamp: order.created_at,
        status: "completed",
      },
      {
        id: "lab_seal",
        title: "Clinical Apothecary Quality Seal",
        description: "Cold-seal inspection, obsidian UV bottle batch check (Batch #04-CH).",
        timestamp: order.created_at,
        status: "completed",
      },
      {
        id: "dispatched",
        title: "Dispatched from London Hub",
        description: `Handed over to ${carrier} for expedited UK transit.`,
        timestamp: dispatchedAt,
        status: isDispatched ? "completed" : "current",
      },
      {
        id: "in_transit",
        title: "In Transit with Courier",
        description: "Sorted through regional parcel distribution hub.",
        timestamp: null,
        status: isDelivered ? "completed" : isDispatched ? "current" : "pending",
      },
      {
        id: "delivered",
        title: "Delivered to Doorstep",
        description: "Hand-delivered with contactless signature option.",
        timestamp: null,
        status: isDelivered ? "completed" : "pending",
      },
    ];

    // External courier direct link
    let courierExternalUrl: string | null = null;
    if (trackingId) {
      if (carrier.toLowerCase().includes("royal mail")) {
        courierExternalUrl = `https://www.royalmail.com/track-your-item#/tracking-results/${trackingId}`;
      } else if (carrier.toLowerCase().includes("dpd")) {
        courierExternalUrl = `https://track.dpd.co.uk/search?reference=${trackingId}`;
      } else if (carrier.toLowerCase().includes("dhl")) {
        courierExternalUrl = `https://www.dhl.com/gb-en/home/tracking/tracking-express.html?submit=1&tracking-id=${trackingId}`;
      }
    }

    return NextResponse.json({
      success: true,
      trackingData: {
        orderId: String(order.id),
        orderRef: refMatch ? refMatch[1].trim() : `S4-UK-${String(order.id).slice(0, 6).toUpperCase()}`,
        status: order.status,
        customerName: maskedName,
        destinationCity,
        product: order.product || "S4 HEL Eyelash Serum (3ml)",
        quantity: order.quantity || 1,
        totalPrice: order.total_price,
        carrier,
        trackingId,
        courierExternalUrl,
        createdAt: order.created_at,
        dispatchedAt,
        batchNumber: "BATCH #04-CH",
        stages,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error querying tracking system";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
