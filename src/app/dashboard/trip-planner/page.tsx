"use client";

import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { PageLoading } from "@/components/ui/Loading";
import { Button } from "@/components/ui/Button";
import { Compass, Plus, Calendar, MapPin } from "lucide-react";

export default function TripPlannerPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/login?reason=auth");
  }, [user, loading, router]);

  if (loading) return <PageLoading />;
  if (!user) return null;

  return (
    <div className="container-main py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title mb-1">Trip Planner</h1>
          <p className="section-subtitle">
            Build multi-day itineraries for your dream trips
          </p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          New Trip
        </Button>
      </div>

      {/* Empty state */}
      <div className="card p-16 text-center">
        <Compass className="h-20 w-20 text-gray-200 mx-auto mb-5" />
        <h3 className="font-bold text-gray-900 text-2xl mb-2">
          No trips planned yet
        </h3>
        <p className="text-gray-500 max-w-md mx-auto mb-8">
          Create your first trip plan — add destinations, set dates, budget your
          journey, and share with friends.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-lg mx-auto mb-8">
          {[
            { icon: MapPin, title: "Add Places", desc: "Pick destinations" },
            { icon: Calendar, title: "Set Dates", desc: "Plan your timeline" },
            { icon: Compass, title: "Share Plan", desc: "Invite travel buddies" },
          ].map((f) => (
            <div key={f.title} className="p-4 bg-gray-50 rounded-xl text-center">
              <f.icon className="h-6 w-6 text-primary-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">{f.title}</p>
              <p className="text-xs text-gray-400">{f.desc}</p>
            </div>
          ))}
        </div>

        <Button size="lg">
          <Plus className="h-5 w-5" />
          Create First Trip
        </Button>
      </div>
    </div>
  );
}
