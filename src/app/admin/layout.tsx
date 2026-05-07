"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { PageLoading } from "@/components/ui/Loading";
import {
  Shield, Users, MapPin, Star, CalendarCheck,
  Building2, LayoutDashboard, ChevronRight, Lock,
} from "lucide-react";

const NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Places", href: "/admin/places", icon: MapPin },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
  { label: "Bookings", href: "/admin/bookings", icon: CalendarCheck },
  { label: "Vendors", href: "/admin/vendors", icon: Building2 },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, getIdToken } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [roleChecked, setRoleChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) { router.push("/login?reason=auth"); return; }

    getIdToken().then(async (token) => {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token ?? ""}` },
      });
      const json = await res.json();
      const role = json.data?.role;
      setIsAdmin(role === "admin");
      setRoleChecked(true);
    });
  }, [user, loading, getIdToken, router]);

  if (loading || !roleChecked) return <PageLoading />;
  if (!user) return null;

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="h-16 w-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
            <Lock className="h-8 w-8 text-red-500" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-sm text-gray-500 mb-6">Your account does not have admin privileges.</p>
          <Link href="/dashboard" className="btn-primary text-sm px-5 py-2.5">Go to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 bg-white border-r border-gray-100 flex flex-col">
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-gray-100">
          <div className="h-8 w-8 rounded-xl bg-primary-600 flex items-center justify-center">
            <Shield className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-sm">Admin Panel</span>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {NAV.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary-50 text-primary-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
                {active && <ChevronRight className="h-3.5 w-3.5 ml-auto" />}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <Link href="/" className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
            ← Back to site
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 overflow-auto">
        {children}
      </main>
    </div>
  );
}
