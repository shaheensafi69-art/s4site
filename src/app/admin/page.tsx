"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { StoreSettings } from "@/lib/storeSettings";

interface Order {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string | null;
  product: string;
  quantity: number;
  total_price: string;
  status: "pending" | "confirmed" | "dispatched" | "delivered" | "cancelled";
  notes: string | null;
  created_at: string;
}

interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  category: string;
  message: string;
  status: string;
  created_at: string;
}

interface AdminStats {
  totalOrdersCount: number;
  totalUnitsSold: number;
  totalRevenueGBP: string;
  liveRemainingStock: number;
  initialStock: number;
  batchNumber: string;
  statusCounts: {
    pending: number;
    confirmed: number;
    dispatched: number;
    delivered: number;
    cancelled?: number;
  };
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<
    "orders" | "pricing" | "shipping" | "inventory" | "vouchers" | "smtp" | "inquiries"
  >("orders");

  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filters for orders
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Dispatch Modal State
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [dispatchCarrier, setDispatchCarrier] = useState("Royal Mail Tracked 24");
  const [dispatchTrackingId, setDispatchTrackingId] = useState("");
  const [dispatchNote, setDispatchNote] = useState("");
  const [dispatching, setDispatching] = useState(false);

  // New Voucher Form
  const [newVoucher, setNewVoucher] = useState({
    code: "",
    discountPercent: 10,
    description: "",
    active: true,
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersRes, inqRes, settingsRes] = await Promise.all([
        fetch("/api/admin/orders"),
        fetch("/api/admin/inquiries"),
        fetch("/api/admin/settings"),
      ]);

      const ordersData = await ordersRes.json();
      const inqData = await inqRes.json();
      const settingsData = await settingsRes.json();

      if (ordersData.success) {
        setOrders(ordersData.orders || []);
        setStats(ordersData.stats || null);
      }
      if (inqData.success) {
        setInquiries(inqData.inquiries || []);
      }
      if (settingsData.success) {
        setSettings(settingsData.settings);
      }
    } catch (e) {
      console.error("Admin fetch error:", e);
      showToast("Error synchronizing admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus as Order["status"] } : o))
        );
        showToast(`Order #${orderId.slice(0, 6)} status updated to ${newStatus}.`);
      }
    } catch (e) {
      console.error("Failed to update status:", e);
      showToast("Failed to update status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Generate random Royal Mail tracking format
  const generateTrackingId = (carrierName: string) => {
    if (carrierName.toLowerCase().includes("royal mail")) {
      const num = Math.floor(100000000 + Math.random() * 900000000);
      return `RM${num}GB`;
    } else if (carrierName.toLowerCase().includes("dpd")) {
      const num = Math.floor(1000000000 + Math.random() * 9000000000);
      return `DPD-${num}`;
    } else {
      const num = Math.floor(1000000000 + Math.random() * 9000000000);
      return `DHL-${num}`;
    }
  };

  const openDispatchModal = (order: Order) => {
    setSelectedOrder(order);
    const existingTracking = order.notes?.match(/TRACKING:\s*([^|\]]+)/i);
    const existingCarrier = order.notes?.match(/CARRIER:\s*([^|\]]+)/i);

    const defaultCarrier = existingCarrier ? existingCarrier[1].trim() : "Royal Mail Tracked 24";
    setDispatchCarrier(defaultCarrier);
    setDispatchTrackingId(
      existingTracking ? existingTracking[1].trim() : generateTrackingId(defaultCarrier)
    );
    setDispatchNote("");
    setDispatchModalOpen(true);
  };

  const handleExecuteDispatch = async () => {
    if (!selectedOrder || !dispatchTrackingId.trim()) return;
    setDispatching(true);

    try {
      const res = await fetch("/api/admin/email/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          customerEmail: selectedOrder.email,
          customerName: selectedOrder.customer_name,
          carrier: dispatchCarrier,
          trackingId: dispatchTrackingId.trim(),
          customMessage: dispatchNote.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to dispatch order.");
      }

      showToast(`✓ Order dispatched! Tracking ID: ${dispatchTrackingId}. Email processed.`);
      setDispatchModalOpen(false);
      fetchData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error executing dispatch";
      showToast(`Error: ${msg}`);
    } finally {
      setDispatching(false);
    }
  };

  const handleSaveStoreSettings = async (updatedSettings: Partial<StoreSettings>) => {
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSettings),
      });
      const data = await res.json();
      if (data.success) {
        setSettings(data.settings);
        showToast("✓ Store configuration successfully saved.");
      } else {
        throw new Error(data.error || "Save failed");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error saving settings";
      showToast(`Error: ${msg}`);
    } finally {
      setSavingSettings(false);
    }
  };

  // Add Voucher
  const handleAddVoucher = () => {
    if (!settings || !newVoucher.code.trim()) return;
    const cleanCode = newVoucher.code.trim().toUpperCase();
    const existing = settings.vouchers.find((v) => v.code === cleanCode);
    if (existing) {
      showToast(`Voucher ${cleanCode} already exists.`);
      return;
    }

    const updatedVouchers = [
      ...settings.vouchers,
      {
        code: cleanCode,
        discountPercent: Number(newVoucher.discountPercent) || 10,
        description: newVoucher.description.trim() || "Exclusive privilege code",
        active: newVoucher.active,
      },
    ];

    handleSaveStoreSettings({ vouchers: updatedVouchers });
    setNewVoucher({ code: "", discountPercent: 10, description: "", active: true });
  };

  // Toggle Voucher Active
  const handleToggleVoucher = (code: string) => {
    if (!settings) return;
    const updated = settings.vouchers.map((v) =>
      v.code === code ? { ...v, active: !v.active } : v
    );
    handleSaveStoreSettings({ vouchers: updated });
  };

  // Delete Voucher
  const handleDeleteVoucher = (code: string) => {
    if (!settings) return;
    const updated = settings.vouchers.filter((v) => v.code !== code);
    handleSaveStoreSettings({ vouchers: updated });
  };

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      (order.customer_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.phone || "").includes(searchQuery) ||
      (order.email || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.address || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.notes || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.id || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#F4F4F6] text-[#1D1D1F] flex flex-col font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-neutral-950 text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/10 text-xs font-semibold flex items-center gap-3 animate-fadeIn">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Admin Navigation Bar */}
      <header className="bg-white border-b border-black/[0.08] sticky top-0 z-30 px-6 py-4 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-neutral-950 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              S4
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-neutral-950">
                  S4 HEL London Atelier • Master Administration
                </h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Live Supabase
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  Dual Telegram Active
                </span>
              </div>
              <p className="text-xs text-neutral-500">
                Centralized Control for Pricing, Courier Dispatches, Vouchers & Customer Orders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={fetchData}
              disabled={loading}
              className="px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs font-semibold text-neutral-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span className={loading ? "animate-spin" : ""}>🔄</span>
              <span>Sync</span>
            </button>
            <Link
              href="/track"
              target="_blank"
              className="px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs font-semibold text-neutral-800 transition-colors"
            >
              Live Tracker ↗
            </Link>
            <Link
              href="/"
              target="_blank"
              className="px-3.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-black text-xs font-semibold text-white transition-colors"
            >
              Storefront ↗
            </Link>
          </div>
        </div>
      </header>

      {/* Main Admin Console */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        
        {/* Metric Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Revenue */}
          <div className="bg-white p-5 rounded-3xl border border-black/[0.06] shadow-xs">
            <div className="flex items-center justify-between text-neutral-400 text-xs mb-2">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Total Revenue</span>
              <span>🇬🇧 GBP Base</span>
            </div>
            <div className="text-2xl font-serif font-bold text-neutral-950">
              £{stats?.totalRevenueGBP || "0.00"}
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              From {stats?.totalOrdersCount || 0} registered customer orders
            </p>
          </div>

          {/* Card 2: Orders */}
          <div className="bg-white p-5 rounded-3xl border border-black/[0.06] shadow-xs">
            <div className="flex items-center justify-between text-neutral-400 text-xs mb-2">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Order Processing</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            </div>
            <div className="text-2xl font-serif font-bold text-neutral-950">
              {stats?.totalOrdersCount || 0}
            </div>
            <div className="flex items-center gap-2 text-xs text-neutral-500 mt-1">
              <span className="text-amber-600 font-semibold">
                {stats?.statusCounts?.pending || 0} Pending
              </span>
              <span>•</span>
              <span className="text-blue-600 font-semibold">
                {stats?.statusCounts?.dispatched || 0} Dispatched
              </span>
            </div>
          </div>

          {/* Card 3: Live Stock */}
          <div className="bg-white p-5 rounded-3xl border border-black/[0.06] shadow-xs">
            <div className="flex items-center justify-between text-neutral-400 text-xs mb-2">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Live Remaining Stock</span>
              <span className="text-emerald-700 font-bold text-[10px]">
                {settings?.inventory.batchNumber || "Batch #04-CH"}
              </span>
            </div>
            <div className="text-2xl font-serif font-bold text-neutral-950 flex items-baseline gap-2">
              <span>{stats?.liveRemainingStock || 120}</span>
              <span className="text-xs font-normal text-neutral-400">
                / {settings?.inventory.initialStock || 120} Units
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              {stats?.totalUnitsSold || 0} units allocated to customer orders
            </p>
          </div>

          {/* Card 4: Transceiver & Inquiries */}
          <div className="bg-white p-5 rounded-3xl border border-black/[0.06] shadow-xs">
            <div className="flex items-center justify-between text-neutral-400 text-xs mb-2">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Business Email & Inquiries</span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                  settings?.smtp.host ? "bg-emerald-100 text-emerald-800" : "bg-neutral-100 text-neutral-600"
                }`}
              >
                {settings?.smtp.host ? "SMTP Ready" : "Simulated/Test"}
              </span>
            </div>
            <div className="text-2xl font-serif font-bold text-neutral-950">
              {inquiries.length} Inquiries
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              {settings?.smtp.fromEmail || "concierge@s4beauty.co.uk"}
            </p>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <div className="flex flex-wrap items-center gap-2 border-b border-black/[0.08] pb-4">
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "orders"
                ? "bg-neutral-950 text-white shadow-xs"
                : "bg-white text-neutral-600 hover:text-neutral-900 border border-neutral-200"
            }`}
          >
            📦 Orders & Dispatches ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("pricing")}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "pricing"
                ? "bg-neutral-950 text-white shadow-xs"
                : "bg-white text-neutral-600 hover:text-neutral-900 border border-neutral-200"
            }`}
          >
            🏷️ Product & Pricing Tiers
          </button>
          <button
            onClick={() => setActiveTab("shipping")}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "shipping"
                ? "bg-neutral-950 text-white shadow-xs"
                : "bg-white text-neutral-600 hover:text-neutral-900 border border-neutral-200"
            }`}
          >
            🚚 Shipping & Couriers
          </button>
          <button
            onClick={() => setActiveTab("vouchers")}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "vouchers"
                ? "bg-neutral-950 text-white shadow-xs"
                : "bg-white text-neutral-600 hover:text-neutral-900 border border-neutral-200"
            }`}
          >
            🎟️ Discount Vouchers ({settings?.vouchers.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("inventory")}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "inventory"
                ? "bg-neutral-950 text-white shadow-xs"
                : "bg-white text-neutral-600 hover:text-neutral-900 border border-neutral-200"
            }`}
          >
            🔬 Inventory & Batch
          </button>
          <button
            onClick={() => setActiveTab("smtp")}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "smtp"
                ? "bg-neutral-950 text-white shadow-xs"
                : "bg-white text-neutral-600 hover:text-neutral-900 border border-neutral-200"
            }`}
          >
            ✉️ Business Email (SMTP)
          </button>
          <button
            onClick={() => setActiveTab("inquiries")}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "inquiries"
                ? "bg-neutral-950 text-white shadow-xs"
                : "bg-white text-neutral-600 hover:text-neutral-900 border border-neutral-200"
            }`}
          >
            💬 Inquiries Desk ({inquiries.length})
          </button>
        </div>

        {/* TAB 1: ORDERS & DISPATCHES */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-black/[0.06]">
              <div className="flex items-center gap-3 flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search order ID, recipient name, tracking, phone..."
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-950 focus:bg-white w-full sm:max-w-md font-mono"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs text-neutral-900 focus:outline-none"
                >
                  <option value="all">All Statuses ({orders.length})</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="text-xs text-neutral-500 font-medium">
                Showing <strong>{filteredOrders.length}</strong> of {orders.length} orders
              </div>
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-3xl border border-black/[0.06] shadow-sm overflow-hidden">
              {filteredOrders.length === 0 ? (
                <div className="py-16 text-center text-neutral-500 text-xs">
                  No orders match your filter criteria.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-50 border-b border-neutral-100 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                      <tr>
                        <th className="py-3.5 px-4">Order / Customer</th>
                        <th className="py-3.5 px-4">Contact</th>
                        <th className="py-3.5 px-4">Delivery Address</th>
                        <th className="py-3.5 px-4 text-center">Qty</th>
                        <th className="py-3.5 px-4">Total</th>
                        <th className="py-3.5 px-4">Status & Dispatch</th>
                        <th className="py-3.5 px-4">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 text-neutral-700">
                      {filteredOrders.map((order) => {
                        const cleanPhone = (order.phone || "").replace(/[^0-9]/g, "");
                        const isDispatched = order.status === "dispatched" || order.status === "delivered";
                        const trackingMatch = order.notes?.match(/TRACKING:\s*([^|\]]+)/i);

                        return (
                          <tr key={order.id} className="hover:bg-neutral-50/50 transition-colors">
                            <td className="py-4 px-4 font-bold text-neutral-900">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[10px] text-neutral-400">
                                  #{order.id.slice(0, 6)}
                                </span>
                                <span>{order.customer_name}</span>
                              </div>
                              {trackingMatch && (
                                <div className="mt-1 flex items-center gap-1 font-mono text-[10px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md w-fit">
                                  <span>🚚 {trackingMatch[1].trim()}</span>
                                  <Link
                                    href={`/track?id=${encodeURIComponent(trackingMatch[1].trim())}`}
                                    target="_blank"
                                    className="hover:underline font-bold text-blue-900"
                                  >
                                    [Track]
                                  </Link>
                                </div>
                              )}
                              {order.notes && (
                                <p className="text-[10px] text-neutral-400 font-normal truncate max-w-xs mt-0.5">
                                  {order.notes}
                                </p>
                              )}
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-neutral-900">{order.phone}</span>
                                {cleanPhone && (
                                  <a
                                    href={`https://wa.me/${cleanPhone}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-emerald-700 hover:text-emerald-800 text-[11px] font-bold"
                                    title="Open WhatsApp Chat"
                                  >
                                    💬 WA
                                  </a>
                                )}
                              </div>
                              {order.email && (
                                <p className="text-[11px] text-neutral-400 mt-0.5">{order.email}</p>
                              )}
                            </td>
                            <td className="py-4 px-4 max-w-xs truncate text-[11px] text-neutral-600">
                              {order.address || "—"}
                            </td>
                            <td className="py-4 px-4 font-bold text-neutral-900 text-center whitespace-nowrap">
                              {order.quantity}x
                            </td>
                            <td className="py-4 px-4 font-bold text-neutral-900 whitespace-nowrap">
                              {order.total_price}
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex flex-col gap-1.5 min-w-[130px]">
                                <select
                                  value={order.status}
                                  disabled={updatingId === order.id}
                                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                  className={`text-[11px] font-bold rounded-xl px-2.5 py-1 border focus:outline-none transition-colors ${
                                    order.status === "pending"
                                      ? "bg-amber-50 text-amber-800 border-amber-200"
                                      : order.status === "confirmed"
                                      ? "bg-blue-50 text-blue-800 border-blue-200"
                                      : order.status === "dispatched"
                                      ? "bg-purple-50 text-purple-800 border-purple-200"
                                      : order.status === "delivered"
                                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                      : "bg-neutral-100 text-neutral-600 border-neutral-200"
                                  }`}
                                >
                                  <option value="pending">Pending</option>
                                  <option value="confirmed">Confirmed</option>
                                  <option value="dispatched">Dispatched</option>
                                  <option value="delivered">Delivered</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>

                                <button
                                  onClick={() => openDispatchModal(order)}
                                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1 ${
                                    isDispatched
                                      ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200"
                                      : "bg-neutral-950 hover:bg-neutral-800 text-white"
                                  }`}
                                >
                                  <span>{isDispatched ? "✉️ Resend Note" : "📦 1-Click Dispatch"}</span>
                                </button>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-[10px] text-neutral-400 whitespace-nowrap">
                              {new Date(order.created_at).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCT & PRICING TIERS */}
        {activeTab === "pricing" && settings && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-100">
              <div>
                <h2 className="text-base font-bold text-neutral-950">
                  Global Product Pricing Configuration
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Set prices across GBP (£), USD ($), and EUR (€) for Single, Duo, and Trio sets.
                </p>
              </div>
              <button
                onClick={() => handleSaveStoreSettings({ pricing: settings.pricing })}
                disabled={savingSettings}
                className="px-5 py-2.5 rounded-2xl bg-neutral-950 hover:bg-neutral-800 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {savingSettings ? "Saving Changes..." : "Save Pricing Rules"}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Single Tier */}
              <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-neutral-950">Single Reserve (1x)</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-200 text-neutral-700">
                    Introductory
                  </span>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                    Price in GBP (£)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={settings.pricing.single.priceGBP}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        pricing: {
                          ...settings.pricing,
                          single: { ...settings.pricing.single, priceGBP: parseFloat(e.target.value) || 0 },
                        },
                      })
                    }
                    className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-xs font-bold font-mono text-neutral-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                      USD ($)
                    </label>
                    <input
                      type="number"
                      value={settings.pricing.single.priceUSD}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          pricing: {
                            ...settings.pricing,
                            single: { ...settings.pricing.single, priceUSD: parseFloat(e.target.value) || 0 },
                          },
                        })
                      }
                      className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-xs font-mono text-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                      EUR (€)
                    </label>
                    <input
                      type="number"
                      value={settings.pricing.single.priceEUR}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          pricing: {
                            ...settings.pricing,
                            single: { ...settings.pricing.single, priceEUR: parseFloat(e.target.value) || 0 },
                          },
                        })
                      }
                      className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-xs font-mono text-neutral-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                    Package Description
                  </label>
                  <textarea
                    rows={2}
                    value={settings.pricing.single.description}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        pricing: {
                          ...settings.pricing,
                          single: { ...settings.pricing.single, description: e.target.value },
                        },
                      })
                    }
                    className="w-full bg-white border border-neutral-300 rounded-xl p-2.5 text-xs text-neutral-800"
                  />
                </div>
              </div>

              {/* Duo Tier */}
              <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-neutral-950">Duo Radiance (2x)</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    Popular
                  </span>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                    Price in GBP (£)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={settings.pricing.duo.priceGBP}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        pricing: {
                          ...settings.pricing,
                          duo: { ...settings.pricing.duo, priceGBP: parseFloat(e.target.value) || 0 },
                        },
                      })
                    }
                    className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-xs font-bold font-mono text-neutral-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                      USD ($)
                    </label>
                    <input
                      type="number"
                      value={settings.pricing.duo.priceUSD}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          pricing: {
                            ...settings.pricing,
                            duo: { ...settings.pricing.duo, priceUSD: parseFloat(e.target.value) || 0 },
                          },
                        })
                      }
                      className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-xs font-mono text-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                      EUR (€)
                    </label>
                    <input
                      type="number"
                      value={settings.pricing.duo.priceEUR}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          pricing: {
                            ...settings.pricing,
                            duo: { ...settings.pricing.duo, priceEUR: parseFloat(e.target.value) || 0 },
                          },
                        })
                      }
                      className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-xs font-mono text-neutral-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                    Package Description
                  </label>
                  <textarea
                    rows={2}
                    value={settings.pricing.duo.description}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        pricing: {
                          ...settings.pricing,
                          duo: { ...settings.pricing.duo, description: e.target.value },
                        },
                      })
                    }
                    className="w-full bg-white border border-neutral-300 rounded-xl p-2.5 text-xs text-neutral-800"
                  />
                </div>
              </div>

              {/* Trio Tier */}
              <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-neutral-950">Master Atelier Trio (3x)</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Best Value
                  </span>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                    Price in GBP (£)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={settings.pricing.trio.priceGBP}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        pricing: {
                          ...settings.pricing,
                          trio: { ...settings.pricing.trio, priceGBP: parseFloat(e.target.value) || 0 },
                        },
                      })
                    }
                    className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-xs font-bold font-mono text-neutral-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                      USD ($)
                    </label>
                    <input
                      type="number"
                      value={settings.pricing.trio.priceUSD}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          pricing: {
                            ...settings.pricing,
                            trio: { ...settings.pricing.trio, priceUSD: parseFloat(e.target.value) || 0 },
                          },
                        })
                      }
                      className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-xs font-mono text-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                      EUR (€)
                    </label>
                    <input
                      type="number"
                      value={settings.pricing.trio.priceEUR}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          pricing: {
                            ...settings.pricing,
                            trio: { ...settings.pricing.trio, priceEUR: parseFloat(e.target.value) || 0 },
                          },
                        })
                      }
                      className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-xs font-mono text-neutral-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                    Package Description
                  </label>
                  <textarea
                    rows={2}
                    value={settings.pricing.trio.description}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        pricing: {
                          ...settings.pricing,
                          trio: { ...settings.pricing.trio, description: e.target.value },
                        },
                      })
                    }
                    className="w-full bg-white border border-neutral-300 rounded-xl p-2.5 text-xs text-neutral-800"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SHIPPING & COURIERS */}
        {activeTab === "shipping" && settings && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-100">
              <div>
                <h2 className="text-base font-bold text-neutral-950">
                  UK & International Courier Logistics
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Configure free shipping threshold and delivery costs for Royal Mail 24, DPD, and DHL.
                </p>
              </div>
              <button
                onClick={() => handleSaveStoreSettings({ shipping: settings.shipping })}
                disabled={savingSettings}
                className="px-5 py-2.5 rounded-2xl bg-neutral-950 hover:bg-neutral-800 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {savingSettings ? "Saving Shipping..." : "Save Shipping Rules"}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-neutral-900 block mb-1">
                    Free UK Delivery Threshold (£)
                  </label>
                  <p className="text-[11px] text-neutral-500 mb-2">
                    Orders at or above this amount automatically receive complimentary Royal Mail Tracked 24.
                  </p>
                  <input
                    type="number"
                    step="1"
                    value={settings.shipping.freeShippingThreshold}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipping: {
                          ...settings.shipping,
                          freeShippingThreshold: parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-sm font-bold font-mono text-neutral-900"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-900 block mb-1">
                    Royal Mail Tracked 24 Rate (£)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={settings.shipping.royalMailPrice}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipping: {
                          ...settings.shipping,
                          royalMailPrice: parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-sm font-mono text-neutral-900"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-900 block mb-1">
                    DPD Pre-12:00 Next Day Priority (£)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={settings.shipping.dpdPrice}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipping: {
                          ...settings.shipping,
                          dpdPrice: parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-sm font-mono text-neutral-900"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-neutral-900 block mb-1">
                    DHL Express International Delivery (£)
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={settings.shipping.dhlPrice}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipping: {
                          ...settings.shipping,
                          dhlPrice: parseFloat(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-sm font-mono text-neutral-900"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-900 block mb-1">
                    Default Courier Network
                  </label>
                  <input
                    type="text"
                    value={settings.shipping.defaultCourier}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipping: {
                          ...settings.shipping,
                          defaultCourier: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-900 block mb-1">
                    Estimated UK Delivery Timeframe
                  </label>
                  <input
                    type="text"
                    value={settings.shipping.estimatedDaysUK}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipping: {
                          ...settings.shipping,
                          estimatedDaysUK: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: VOUCHERS & DISCOUNTS */}
        {activeTab === "vouchers" && settings && (
          <div className="space-y-6">
            {/* Create Voucher Form */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-sm space-y-4">
              <h2 className="text-base font-bold text-neutral-950">
                Create Exclusive Salon & VIP Voucher
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                    Voucher Code
                  </label>
                  <input
                    type="text"
                    value={newVoucher.code}
                    onChange={(e) =>
                      setNewVoucher({ ...newVoucher, code: e.target.value.toUpperCase() })
                    }
                    placeholder="e.g. MAYFAIR25"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-neutral-900 uppercase"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                    Discount Percentage (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={newVoucher.discountPercent}
                    onChange={(e) =>
                      setNewVoucher({
                        ...newVoucher,
                        discountPercent: parseInt(e.target.value, 10) || 10,
                      })
                    }
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-neutral-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                    Description / Client Note
                  </label>
                  <input
                    type="text"
                    value={newVoucher.description}
                    onChange={(e) =>
                      setNewVoucher({ ...newVoucher, description: e.target.value })
                    }
                    placeholder="e.g. VIP Knightsbridge Event"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs text-neutral-900"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleAddVoucher}
                    disabled={!newVoucher.code.trim()}
                    className="w-full py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 disabled:opacity-40 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    + Add Voucher Code
                  </button>
                </div>
              </div>
            </div>

            {/* Vouchers Table */}
            <div className="bg-white rounded-3xl border border-black/[0.06] shadow-sm overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-50 border-b border-neutral-100 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-6">Promo Code</th>
                    <th className="py-3.5 px-4">Discount</th>
                    <th className="py-3.5 px-4">Description</th>
                    <th className="py-3.5 px-4">Active Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-neutral-700">
                  {settings.vouchers.map((voucher) => (
                    <tr key={voucher.code} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="py-4 px-6 font-mono font-bold text-sm text-neutral-950">
                        {voucher.code}
                      </td>
                      <td className="py-4 px-4 font-bold text-emerald-700">
                        -{voucher.discountPercent}% OFF
                      </td>
                      <td className="py-4 px-4 text-neutral-500">
                        {voucher.description}
                      </td>
                      <td className="py-4 px-4">
                        <button
                          onClick={() => handleToggleVoucher(voucher.code)}
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                            voucher.active
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-neutral-200 text-neutral-600"
                          }`}
                        >
                          {voucher.active ? "● Active in Cart" : "○ Disabled"}
                        </button>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleDeleteVoucher(voucher.code)}
                          className="text-neutral-400 hover:text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: INVENTORY & BATCH */}
        {activeTab === "inventory" && settings && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-black/[0.06] shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
                <h2 className="text-base font-bold text-neutral-950">
                  Apothecary Batch & Allocation
                </h2>
                <button
                  onClick={() => handleSaveStoreSettings({ inventory: settings.inventory })}
                  disabled={savingSettings}
                  className="px-4 py-1.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Save Batch Settings
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-bold text-neutral-900 block mb-1">
                    Active Formulation Batch Reference
                  </label>
                  <input
                    type="text"
                    value={settings.inventory.batchNumber}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        inventory: { ...settings.inventory, batchNumber: e.target.value },
                      })
                    }
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 font-mono font-bold text-neutral-900"
                  />
                </div>

                <div>
                  <label className="font-bold text-neutral-900 block mb-1">
                    Initial Master Batch Allocation (Bottles)
                  </label>
                  <input
                    type="number"
                    value={settings.inventory.initialStock}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        inventory: {
                          ...settings.inventory,
                          initialStock: parseInt(e.target.value, 10) || 120,
                        },
                      })
                    }
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 font-mono text-neutral-900"
                  />
                </div>

                <div>
                  <label className="font-bold text-neutral-900 block mb-1">
                    Low Stock Urgency Threshold
                  </label>
                  <input
                    type="number"
                    value={settings.inventory.lowStockThreshold}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        inventory: {
                          ...settings.inventory,
                          lowStockThreshold: parseInt(e.target.value, 10) || 15,
                        },
                      })
                    }
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 font-mono text-neutral-900"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-100 text-xs space-y-2">
                <div className="flex justify-between py-1 border-b border-neutral-200/50">
                  <span className="text-neutral-500">Allocated to Orders:</span>
                  <span className="font-bold text-neutral-900">{stats?.totalUnitsSold || 0} Units</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-neutral-500">Live Available in Storefront:</span>
                  <span className="font-bold text-emerald-700 text-sm">
                    {stats?.liveRemainingStock || 120} Units
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-black/[0.06] shadow-sm space-y-6">
              <h2 className="text-base font-bold text-neutral-950">
                Automated Inventory Telemetry
              </h2>
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-2">
                <p className="font-bold">✓ Real-time Front-End Urgency Badge Active</p>
                <p className="text-[11px] leading-relaxed text-emerald-800">
                  The Product and Checkout pages calculate remaining bottles directly from registered Supabase orders. If stock drops below {settings.inventory.lowStockThreshold} units, a priority allocation warning pulses on the hero banner.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-950 space-y-2">
                <p className="font-bold">📱 Dual Telegram Dispatch Channel</p>
                <p className="text-[11px] leading-relaxed text-blue-800">
                  Every order and dispatch triggers real-time alerts to Chat ID <code>5195615040</code> and <code>6222427797</code>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: BUSINESS EMAIL (SMTP) */}
        {activeTab === "smtp" && settings && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-black/[0.06] shadow-sm space-y-6 max-w-3xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-100">
              <div>
                <h2 className="text-base font-bold text-neutral-950">
                  Business Email Dispatcher (SMTP)
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Connect your business mailbox (e.g. concierge@s4beauty.co.uk) to transmit luxury order dispatch notifications.
                </p>
              </div>
              <button
                onClick={() => handleSaveStoreSettings({ smtp: settings.smtp })}
                disabled={savingSettings}
                className="px-5 py-2.5 rounded-2xl bg-neutral-950 hover:bg-neutral-800 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {savingSettings ? "Connecting..." : "Save SMTP Settings"}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold text-neutral-700 block mb-1">
                  SMTP Host Server
                </label>
                <input
                  type="text"
                  value={settings.smtp.host}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      smtp: { ...settings.smtp, host: e.target.value },
                    })
                  }
                  placeholder="e.g. mail.s4beauty.co.uk or smtp.gmail.com"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 font-mono text-neutral-900"
                />
              </div>

              <div>
                <label className="font-semibold text-neutral-700 block mb-1">
                  SMTP Port
                </label>
                <input
                  type="number"
                  value={settings.smtp.port}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      smtp: { ...settings.smtp, port: parseInt(e.target.value, 10) || 465 },
                    })
                  }
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 font-mono text-neutral-900"
                />
              </div>

              <div>
                <label className="font-semibold text-neutral-700 block mb-1">
                  SMTP Username / Email
                </label>
                <input
                  type="text"
                  value={settings.smtp.user}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      smtp: { ...settings.smtp, user: e.target.value },
                    })
                  }
                  placeholder="concierge@s4beauty.co.uk"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 font-mono text-neutral-900"
                />
              </div>

              <div>
                <label className="font-semibold text-neutral-700 block mb-1">
                  SMTP Password / App Password
                </label>
                <input
                  type="password"
                  value={settings.smtp.pass}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      smtp: { ...settings.smtp, pass: e.target.value },
                    })
                  }
                  placeholder="••••••••••••"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 font-mono text-neutral-900"
                />
              </div>

              <div>
                <label className="font-semibold text-neutral-700 block mb-1">
                  Sender Display Name
                </label>
                <input
                  type="text"
                  value={settings.smtp.fromName}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      smtp: { ...settings.smtp, fromName: e.target.value },
                    })
                  }
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-neutral-900"
                />
              </div>

              <div>
                <label className="font-semibold text-neutral-700 block mb-1">
                  Sender Email Address
                </label>
                <input
                  type="email"
                  value={settings.smtp.fromEmail}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      smtp: { ...settings.smtp, fromEmail: e.target.value },
                    })
                  }
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 font-mono text-neutral-900"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-100 text-xs text-neutral-600 leading-relaxed">
              💡 <strong>Automatic Dispatch Fallback:</strong> If SMTP credentials are not yet configured or in test mode, the system safely records all customer tracking numbers in Supabase and dual Telegram channels without interrupting admin dispatch workflows.
            </div>
          </div>
        )}

        {/* TAB 7: INQUIRIES DESK */}
        {activeTab === "inquiries" && (
          <div className="bg-white rounded-3xl border border-black/[0.06] shadow-sm overflow-hidden">
            {inquiries.length === 0 ? (
              <div className="py-16 text-center text-neutral-500 text-xs">
                No customer inquiries received yet.
              </div>
            ) : (
              <div className="divide-y divide-neutral-100">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-6 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-sm text-neutral-900">{inq.name}</span>
                        <span className="text-xs text-neutral-400 font-mono">{inq.email}</span>
                        {inq.phone && (
                          <span className="text-xs text-emerald-700 font-mono">📱 {inq.phone}</span>
                        )}
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 uppercase">
                        {inq.category}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-700 leading-relaxed bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                      &ldquo;{inq.message}&rdquo;
                    </p>
                    <div className="flex items-center justify-between pt-1 text-[11px] text-neutral-400">
                      <span>Received: {new Date(inq.created_at).toLocaleString("en-GB")}</span>
                      <a
                        href={`mailto:${inq.email}?subject=Response%20from%20S4%20Beauty%20London%20Atelier`}
                        className="text-neutral-900 font-bold hover:underline"
                      >
                        Reply via Email →
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* DISPATCH & EMAIL MODAL */}
      {dispatchModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 border border-neutral-200 shadow-2xl space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 uppercase tracking-wider">
                  Dispatch & Customer Notification
                </span>
                <h3 className="text-lg font-serif font-bold text-neutral-950 mt-1">
                  Send Dispatch Email • #{selectedOrder.id.slice(0, 6)}
                </h3>
              </div>
              <button
                onClick={() => setDispatchModalOpen(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-500 font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Recipient Details */}
            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-100 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-neutral-500">Recipient Customer:</span>
                <strong className="text-neutral-900">{selectedOrder.customer_name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Customer Email:</span>
                <span className="font-mono text-neutral-900">{selectedOrder.email || "No email on file"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Consignment:</span>
                <span className="font-medium text-neutral-800">
                  {selectedOrder.quantity}x Bottles • {selectedOrder.total_price}
                </span>
              </div>
            </div>

            {/* Carrier & Tracking Inputs */}
            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-neutral-900 block mb-1">
                  Assigned Courier Network
                </label>
                <select
                  value={dispatchCarrier}
                  onChange={(e) => {
                    setDispatchCarrier(e.target.value);
                    setDispatchTrackingId(generateTrackingId(e.target.value));
                  }}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 focus:outline-none"
                >
                  <option value="Royal Mail Tracked 24">Royal Mail Tracked 24 (Standard UK)</option>
                  <option value="DPD Next Day Pre-12:00">DPD Next Day Pre-12:00 (Priority Express)</option>
                  <option value="DHL Express Worldwide">DHL Express Worldwide (International)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-neutral-900">
                    Live Carrier Consignment Tracking ID
                  </label>
                  <button
                    type="button"
                    onClick={() => setDispatchTrackingId(generateTrackingId(dispatchCarrier))}
                    className="text-[10px] text-blue-600 hover:underline font-semibold cursor-pointer"
                  >
                    Generate New ID
                  </button>
                </div>
                <input
                  type="text"
                  value={dispatchTrackingId}
                  onChange={(e) => setDispatchTrackingId(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold text-neutral-900 uppercase"
                />
              </div>

              <div>
                <label className="font-bold text-neutral-900 block mb-1">
                  Personalized London Atelier Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={dispatchNote}
                  onChange={(e) => setDispatchNote(e.target.value)}
                  placeholder="e.g. Hand-packaged with complimentary velvet travel pouch."
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-neutral-900 focus:outline-none focus:bg-white"
                />
              </div>
            </div>

            {/* Email Preview Card */}
            <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 text-[11px] text-blue-900 space-y-1">
              <span className="font-bold block">✉️ Automated Email Output:</span>
              <p className="leading-relaxed">
                Transmits branded luxury notice with direct link to <code>/track?id={dispatchTrackingId}</code>, customer name, and Batch #04-CH certificate.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDispatchModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={dispatching || !dispatchTrackingId.trim()}
                onClick={handleExecuteDispatch}
                className="px-6 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                {dispatching ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    <span>Transmitting Dispatch...</span>
                  </>
                ) : (
                  <>
                    <span>🚀 Confirm Dispatch & Send Email</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
