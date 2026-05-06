"use client";

import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { PageLoading } from "@/components/ui/Loading";
import { Button } from "@/components/ui/Button";
import { Store, Plus, BarChart3, Star } from "lucide-react";

export default function VendorPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/login?reason=auth");
  }, [user, loading, router]);

  if (loading) return <PageLoading />;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-main py-10">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-2xl bg-accent-500 flex items-center justify-center">
            <Store className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Vendor Dashboard</h1>
            <p className="text-sm text-gray-500">Manage your listings and bookings</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[
            { label: "Active Listings", value: "0", icon: Store },
            { label: "Total Bookings", value: "0", icon: BarChart3 },
            { label: "Avg Rating", value: "—", icon: Star },
          ].map((s) => (
            <div key={s.label} className="card p-5">
              <s.icon className="h-8 w-8 text-accent-500 mb-3" />
              <p className="text-3xl font-extrabold text-gray-900">{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="card p-10 text-center">
          <Store className="h-16 w-16 text-gray-200 mx-auto mb-4" />
          <h3 className="font-bold text-gray-900 text-xl mb-2">
            No listings yet
          </h3>
          <p className="text-gray-500 max-w-sm mx-auto mb-6">
            Add your hotel, restaurant, or tourist attraction to start receiving bookings.
          </p>
          <Button>
            <Plus className="h-4 w-4" />
            Add First Listing
          </Button>
        </div>
      </div>
    </div>
  );
}
