"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { PageLoading, Loading } from "@/components/ui/Loading";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { CalendarDays, Users } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { IBooking, BookingStatus } from "@/types";

const statusVariant: Record<BookingStatus, "primary" | "success" | "danger" | "neutral"> = {
  pending: "primary",
  confirmed: "success",
  cancelled: "danger",
  completed: "neutral",
  expired: "neutral",
};

export default function BookingsPage() {
  const { user, loading, getIdToken } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<IBooking[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push("/login?reason=auth");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    async function load() {
      const token = await getIdToken();
      const res = await fetch("/api/bookings", {
        headers: { Authorization: `Bearer ${token ?? ""}` },
      });
      const json = await res.json();
      setBookings(json.data?.items ?? []);
      setFetching(false);
    }
    void load();
  }, [user, getIdToken]);

  if (loading) return <PageLoading />;
  if (!user) return null;

  return (
    <div className="container-main py-10">
      <h1 className="section-title mb-2">My Bookings</h1>
      <p className="section-subtitle mb-8">Manage all your travel bookings</p>

      {fetching ? (
        <Loading size="md" text="Loading bookings..." className="py-20" />
      ) : bookings.length === 0 ? (
        <div className="text-center py-20">
          <CalendarDays className="h-16 w-16 text-gray-200 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-900 text-xl mb-2">
            No bookings yet
          </h3>
          <p className="text-gray-500 mb-6">
            Explore places and make your first booking!
          </p>
          <Link href="/places" className="btn-primary inline-flex px-6 py-3 rounded-xl text-sm">
            Explore Places
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="card p-5 flex flex-col sm:flex-row gap-4">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <Badge variant={statusVariant[b.status]}>
                    {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                  </Badge>
                  <span className="text-xs text-gray-400">#{b._id.slice(-8)}</span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600 flex-wrap">
                  <span className="flex items-center gap-1">
                    <CalendarDays className="h-4 w-4 text-primary-400" />
                    {formatDate(b.checkIn)} → {formatDate(b.checkOut)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-primary-400" />
                    {b.guests} guests
                  </span>
                </div>
                {b.specialRequests && (
                  <p className="text-xs text-gray-500 italic">
                    &ldquo;{b.specialRequests}&rdquo;
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900 text-lg">
                  {formatCurrency(b.totalAmount)}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {b.paymentStatus === "paid" ? "✓ Paid" : "Pending payment"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
