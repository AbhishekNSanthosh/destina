"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { PageLoading, Loading } from "@/components/ui/Loading";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Users,
  MapPin,
  CalendarCheck,
  Shield,
  BarChart3,
  UserCog,
} from "lucide-react";

interface Stats {
  totalUsers: number;
  totalPlaces: number;
  totalBookings: number;
  pendingBookings: number;
}

export default function AdminPage() {
  const { user, loading, getIdToken } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push("/login?reason=auth");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    async function loadStats() {
      try {
        const token = await getIdToken();
        const res = await fetch("/api/admin/stats", {
          headers: { Authorization: `Bearer ${token ?? ""}` },
        });
        if (res.status === 403) {
          router.push("/dashboard");
          return;
        }
        const json = await res.json();
        setStats(json.data as Stats);
      } finally {
        setFetching(false);
      }
    }
    void loadStats();
  }, [user, getIdToken, router]);

  if (loading) return <PageLoading />;
  if (!user) return null;

  const statCards = [
    { label: "Total Users", value: stats?.totalUsers ?? "—", icon: Users, color: "text-blue-500 bg-blue-50" },
    { label: "Total Places", value: stats?.totalPlaces ?? "—", icon: MapPin, color: "text-green-500 bg-green-50" },
    { label: "Total Bookings", value: stats?.totalBookings ?? "—", icon: CalendarCheck, color: "text-purple-500 bg-purple-50" },
    { label: "Pending Bookings", value: stats?.pendingBookings ?? "—", icon: BarChart3, color: "text-amber-500 bg-amber-50" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-main py-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-2xl bg-primary-600 flex items-center justify-center">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
            <p className="text-sm text-gray-500">
              Manage users, places, and bookings
            </p>
          </div>
        </div>

        {fetching ? (
          <Loading size="md" text="Loading dashboard..." className="py-20" />
        ) : (
          <>
            {/* Stats grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {statCards.map((s) => (
                <div key={s.label} className="card p-5">
                  <div className={`h-10 w-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
                    <s.icon className="h-5 w-5" />
                  </div>
                  <p className="text-2xl font-extrabold text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Admin actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card p-6">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <UserCog className="h-5 w-5 text-primary-500" />
                  User Management
                </h2>
                <p className="text-sm text-gray-500 mb-4">
                  View, search, and manage user roles across the platform.
                </p>
                <Button variant="outline" size="sm">
                  <Users className="h-4 w-4" />
                  Manage Users
                </Button>
              </div>

              <div className="card p-6">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary-500" />
                  Place Management
                </h2>
                <p className="text-sm text-gray-500 mb-4">
                  Add, edit, or deactivate tourist places in the database.
                </p>
                <Button variant="outline" size="sm">
                  <MapPin className="h-4 w-4" />
                  Manage Places
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
