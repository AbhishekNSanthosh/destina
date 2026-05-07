"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { PageLoading } from "@/components/ui/Loading";
import Link from "next/link";
import {
  Users, MapPin, CalendarCheck, Shield, BarChart3,
  Star, Building2, MessageSquare, TrendingUp, AlertTriangle,
  CheckCircle2, Clock, ArrowUpRight, IndianRupee, Globe,
  RefreshCw, ChevronRight,
} from "lucide-react";
import type { AdminAnalytics } from "@/types";

// ── Mini bar chart (pure CSS) ─────────────────────────────

function MiniBar({ value, max, color = "bg-primary-500" }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-500 w-8 text-right">{value}</span>
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────

function StatCard({
  label, value, icon: Icon, color, subLabel, trend,
}: {
  label: string; value: string | number; icon: React.ElementType;
  color: string; subLabel?: string | undefined; trend?: number | undefined;
}) {
  return (
    <div className="card p-5">
      <div className={`h-10 w-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-2xl font-extrabold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
      {subLabel && <p className="text-xs text-gray-400 mt-1">{subLabel}</p>}
      {trend !== undefined && (
        <p className={`text-xs mt-1 font-medium ${trend >= 0 ? "text-green-600" : "text-red-500"}`}>
          {trend >= 0 ? "▲" : "▼"} {Math.abs(trend).toFixed(1)}% vs last month
        </p>
      )}
    </div>
  );
}

// ── Vendor request row ────────────────────────────────────

interface VendorRow {
  _id: string;
  businessName: string;
  businessType: string;
  contactEmail: string;
  status: string;
  createdAt: string;
}

function VendorTable({ requests, onAction }: { requests: VendorRow[]; onAction: () => void }) {
  const [loading, setLoading] = useState<string | null>(null);

  const action = async (id: string, act: "approve" | "reject") => {
    setLoading(id);
    try {
      const res = await fetch(`/api/admin/vendors/${id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: act }),
      });
      if (res.ok) onAction();
    } finally {
      setLoading(null);
    }
  };

  if (requests.length === 0)
    return <p className="text-sm text-gray-400 text-center py-6">No pending vendor applications.</p>;

  return (
    <div className="divide-y divide-gray-100">
      {requests.map((r) => (
        <div key={r._id} className="flex items-center gap-4 py-3">
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm text-gray-900 truncate">{r.businessName}</p>
            <p className="text-xs text-gray-500 capitalize">{r.businessType.replace("_", " ")} · {r.contactEmail}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => action(r._id, "approve")}
              disabled={loading === r._id}
              className="text-xs px-3 py-1.5 bg-green-100 hover:bg-green-200 text-green-700 font-medium rounded-lg transition-colors"
            >
              Approve
            </button>
            <button
              onClick={() => action(r._id, "reject")}
              disabled={loading === r._id}
              className="text-xs px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 font-medium rounded-lg transition-colors"
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Main Admin Page ───────────────────────────────────────

export default function AdminPage() {
  const { user, loading, getIdToken } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [vendors, setVendors] = useState<VendorRow[]>([]);
  const [fetching, setFetching] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const token = await getIdToken();
      const headers = { Authorization: `Bearer ${token ?? ""}` };

      const [analyticsRes, vendorsRes] = await Promise.all([
        fetch("/api/admin/analytics", { headers }),
        fetch("/api/admin/vendors?status=pending&limit=10", { headers }),
      ]);

      if (analyticsRes.status === 403) { router.push("/dashboard"); return; }

      const [analyticsJson, vendorsJson] = await Promise.all([
        analyticsRes.json(),
        vendorsRes.json(),
      ]);

      setAnalytics(analyticsJson.data as AdminAnalytics);
      setVendors(vendorsJson.data?.items ?? []);
    } finally {
      setFetching(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!loading && !user) router.push("/login?reason=auth");
    if (user) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading]);

  const refresh = () => { setRefreshing(true); loadData(); };

  if (loading) return <PageLoading />;
  if (!user) return null;

  const fmt = (n: number) =>
    n >= 1_00_000
      ? `${(n / 1_00_000).toFixed(1)}L`
      : n >= 1000
      ? `${(n / 1000).toFixed(1)}k`
      : String(n);

  const a = analytics;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full px-[5vw] py-10">
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-primary-600 flex items-center justify-center">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
              <p className="text-sm text-gray-500">Platform analytics and management</p>
            </div>
          </div>
          <button
            onClick={refresh}
            disabled={refreshing}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 bg-white border border-gray-200 rounded-xl px-4 py-2 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {fetching ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card p-5 animate-pulse">
                <div className="h-10 w-10 rounded-xl bg-gray-200 mb-3" />
                <div className="h-6 bg-gray-200 rounded w-1/2 mb-1" />
                <div className="h-3 bg-gray-200 rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* ── Stats grid ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard label="Total Users" value={fmt(a?.users.total ?? 0)} icon={Users} color="text-blue-500 bg-blue-50" subLabel={`+${a?.users.newThisMonth ?? 0} this month`} />
              <StatCard label="Total Places" value={fmt(a?.places.total ?? 0)} icon={MapPin} color="text-green-500 bg-green-50" />
              <StatCard label="Total Bookings" value={fmt(a?.bookings.total ?? 0)} icon={CalendarCheck} color="text-purple-500 bg-purple-50" subLabel={`${a?.bookings.thisMonth ?? 0} this month`} />
              <StatCard label="Revenue" value={`₹${fmt(a?.bookings.revenue ?? 0)}`} icon={IndianRupee} color="text-emerald-500 bg-emerald-50" subLabel={`₹${fmt(a?.bookings.revenueThisMonth ?? 0)} this month`} trend={a?.bookings.revenueGrowth} />
              <StatCard label="Total Reviews" value={fmt(a?.reviews.total ?? 0)} icon={Star} color="text-amber-500 bg-amber-50" subLabel={`Avg ${a?.reviews.avgRating ?? 0}★`} />
              <StatCard label="Flagged Reviews" value={a?.reviews.flagged ?? 0} icon={AlertTriangle} color="text-red-400 bg-red-50" subLabel={`${a?.reviews.pending ?? 0} pending moderation`} />
              <StatCard label="Approved Vendors" value={a?.vendors.approved ?? 0} icon={Building2} color="text-indigo-500 bg-indigo-50" subLabel={`${a?.vendors.pending ?? 0} pending`} />
              <StatCard label="Active Hotels" value={a?.hotels.total ?? 0} icon={Globe} color="text-cyan-500 bg-cyan-50" />
            </div>

            {/* ── Two column layout ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Bookings by status */}
              <div className="card p-6">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary-500" />
                  Bookings by Status
                </h2>
                <div className="space-y-3">
                  {Object.entries(a?.bookings.byStatus ?? {}).map(([status, count]) => (
                    <div key={status}>
                      <div className="flex justify-between text-xs text-gray-600 mb-1 capitalize">
                        <span>{status}</span>
                      </div>
                      <MiniBar
                        value={count as number}
                        max={a?.bookings.total ?? 1}
                        color={status === "confirmed" ? "bg-green-400" : status === "pending" ? "bg-amber-400" : status === "cancelled" ? "bg-red-400" : "bg-blue-400"}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Places by category */}
              <div className="card p-6">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary-500" />
                  Places by Category
                </h2>
                <div className="space-y-3">
                  {Object.entries(a?.places.byCategory ?? {})
                    .sort((x, y) => (y[1] as number) - (x[1] as number))
                    .slice(0, 6)
                    .map(([cat, count]) => (
                      <div key={cat}>
                        <div className="flex justify-between text-xs text-gray-600 mb-1 capitalize">
                          <span>{cat.replace("_", " ")}</span>
                        </div>
                        <MiniBar value={count as number} max={a?.places.total ?? 1} color="bg-primary-400" />
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* ── Top rated places ── */}
            <div className="card p-6 mb-6">
              <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-amber-500" />
                Top Rated Places
              </h2>
              <div className="divide-y divide-gray-100">
                {(a?.places.topRated ?? []).map((place) => (
                  <div key={place._id} className="flex items-center gap-4 py-3">
                    <div className="flex-1 min-w-0">
                      <Link href={`/places/${place.slug}`} className="font-medium text-sm text-gray-900 hover:text-primary-600 transition-colors truncate block">
                        {place.name}
                      </Link>
                      <p className="text-xs text-gray-500 capitalize">{place.category} · {place.district}, {place.state}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-sm font-semibold text-gray-800">{place.rating.toFixed(1)}</span>
                      <span className="text-xs text-gray-400">({place.reviewCount})</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Vendor applications ── */}
            <div className="card p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-indigo-500" />
                  Pending Vendor Applications
                  {vendors.length > 0 && (
                    <span className="text-xs bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full">
                      {vendors.length}
                    </span>
                  )}
                </h2>
                <Link href="/admin/vendors" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                  View all <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <VendorTable requests={vendors as VendorRow[]} onAction={() => { setVendors([]); loadData(); }} />
            </div>

            {/* ── Quick actions ── */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[
                { label: "Manage Users", icon: Users, href: "/admin/users", color: "bg-blue-50 text-blue-600" },
                { label: "Add Place", icon: MapPin, href: "/admin/places/new", color: "bg-green-50 text-green-600" },
                { label: "Moderate Reviews", icon: MessageSquare, href: "/admin/reviews", color: "bg-amber-50 text-amber-600" },
                { label: "Booking Reports", icon: CalendarCheck, href: "/admin/bookings", color: "bg-purple-50 text-purple-600" },
              ].map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className={`flex items-center gap-3 p-4 rounded-xl ${action.color} hover:shadow-sm transition-all`}
                >
                  <action.icon className="h-5 w-5 shrink-0" />
                  <span className="text-sm font-semibold">{action.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 ml-auto" />
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
