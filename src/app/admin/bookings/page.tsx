"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { CalendarCheck, ChevronLeft, ChevronRight, IndianRupee } from "lucide-react";
import type { BookingStatus } from "@/types";

interface BookingRow {
  _id: string;
  userId: string;
  placeId: { name: string; slug: string } | string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: string;
  createdAt: string;
}

const STATUS_COLORS: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  completed: "bg-blue-100 text-blue-700",
  expired: "bg-gray-100 text-gray-600",
};

type FilterStatus = BookingStatus | "all";

export default function AdminBookingsPage() {
  const { getIdToken } = useAuth();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [loading, setLoading] = useState(true);

  const fetchBookings = useCallback(async (p: number, s: FilterStatus) => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const params = new URLSearchParams({ page: String(p), limit: "20" });
      if (s !== "all") params.set("status", s);
      const res = await fetch(`/api/admin/bookings?${params}`, {
        headers: { Authorization: `Bearer ${token ?? ""}` },
      });
      const json = await res.json();
      setBookings(json.data?.items ?? []);
      setTotal(json.data?.total ?? 0);
      setTotalPages(json.data?.totalPages ?? 1);
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => { fetchBookings(page, statusFilter); }, [page, statusFilter, fetchBookings]);

  const changeFilter = (s: FilterStatus) => { setStatusFilter(s); setPage(1); };

  const placeName = (b: BookingRow) =>
    typeof b.placeId === "object" ? b.placeId.name : "—";

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center">
          <CalendarCheck className="h-5 w-5 text-purple-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Bookings</h1>
          <p className="text-sm text-gray-500">{total} total bookings</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {(["all", "pending", "confirmed", "completed", "cancelled", "expired"] as FilterStatus[]).map((s) => (
          <button
            key={s}
            onClick={() => changeFilter(s)}
            className={`text-sm px-4 py-1.5 rounded-xl font-medium transition-colors capitalize ${
              statusFilter === s ? "bg-primary-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="divide-y divide-gray-100">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 bg-gray-200 rounded w-40" />
                  <div className="h-3 bg-gray-200 rounded w-56" />
                </div>
                <div className="h-5 w-20 bg-gray-200 rounded-full" />
                <div className="h-4 w-16 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <p className="text-center text-gray-400 py-12 text-sm">No bookings found.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {bookings.map((b) => (
              <div key={b._id} className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{placeName(b)}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()} · {b.guests} guest{b.guests !== 1 ? "s" : ""}
                  </p>
                  <p className="text-xs text-gray-400 font-mono">{b._id}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 text-sm font-semibold text-gray-900">
                  <IndianRupee className="h-3.5 w-3.5 text-gray-400" />
                  {b.totalAmount.toLocaleString("en-IN")}
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize shrink-0 ${STATUS_COLORS[b.status]}`}>
                  {b.status}
                </span>
                <span className="text-xs text-gray-400 shrink-0">
                  {new Date(b.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost px-3 py-1.5 text-sm disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-ghost px-3 py-1.5 text-sm disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
