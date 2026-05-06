"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import { PageLoading } from "@/components/ui/Loading";
import { Badge } from "@/components/ui/Badge";
import {
  LayoutDashboard,
  CalendarCheck,
  MapPin,
  Star,
  Compass,
  User,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

const NAV = [
  { href: "/dashboard/bookings", icon: CalendarCheck, label: "My Bookings" },
  { href: "/dashboard/trip-planner", icon: Compass, label: "Trip Planner" },
  { href: "/places", icon: MapPin, label: "Explore Places" },
];

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/login?reason=auth");
  }, [user, loading, router]);

  if (loading) return <PageLoading />;
  if (!user) return null;

  const isEmailUnverified =
    !user.isAnonymous && user.providerData[0]?.providerId === "password" && !user.emailVerified;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-main py-10">
        {/* Welcome header */}
        <div className="card p-6 mb-8 flex items-center gap-5">
          {user.photoURL ? (
            <Image
              src={user.photoURL}
              alt={user.displayName ?? "User"}
              width={64}
              height={64}
              className="rounded-full border-4 border-primary-100"
            />
          ) : (
            <div className="h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center">
              <User className="h-8 w-8 text-primary-600" />
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome, {user.displayName?.split(" ")[0] ?? "Traveller"}!
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">
              {user.email ?? user.phoneNumber ?? "Guest account"}
            </p>
          </div>
          {user.isAnonymous && (
            <Link
              href="/register"
              className="btn-primary text-sm px-5 py-2.5 rounded-xl inline-flex items-center gap-2"
            >
              Upgrade Account
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* Email verification warning */}
        {isEmailUnverified && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0" />
            <p className="text-sm text-amber-800">
              Please verify your email address to unlock all features. Check
              your inbox for the verification link.
            </p>
          </div>
        )}

        {/* Quick nav */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="card p-5 flex items-center gap-4 hover:shadow-md transition-shadow group"
            >
              <div className="h-12 w-12 rounded-2xl bg-primary-50 group-hover:bg-primary-100 flex items-center justify-center transition">
                <item.icon className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900 group-hover:text-primary-600 transition">
                  {item.label}
                </p>
                <p className="text-xs text-gray-400">Manage →</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Account summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <LayoutDashboard className="h-5 w-5 text-primary-500" />
              Account Details
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">Name</span>
                <span className="font-medium text-gray-900">
                  {user.displayName ?? "—"}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">Email</span>
                <span className="font-medium text-gray-900">
                  {user.email ?? "—"}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">Sign-in method</span>
                <Badge variant="primary">
                  {user.providerData[0]?.providerId ?? "anonymous"}
                </Badge>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-gray-500">Email verified</span>
                <Badge variant={user.emailVerified ? "success" : "warning"}>
                  {user.emailVerified ? "Verified" : "Pending"}
                </Badge>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-400" />
              Recent Activity
            </h2>
            <div className="text-center py-10 text-gray-400">
              <MapPin className="h-10 w-10 mx-auto mb-2 text-gray-200" />
              <p className="text-sm">No recent activity yet.</p>
              <Link
                href="/places"
                className="text-primary-600 text-sm font-medium hover:underline mt-1 block"
              >
                Start exploring!
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
