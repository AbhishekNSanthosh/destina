"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  Compass,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/places", label: "Explore" },
  { href: "/hotels", label: "Hotels" },
  { href: "/restaurants", label: "Restaurants" },
  { href: "/buses", label: "Buses" },
  { href: "/dashboard/trip-planner", label: "Trip Planner" },
];

export function Header() {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const userInitials = user?.displayName
    ? user.displayName
        .split(" ")
        .map((n) => n[0] ?? "")
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : (user?.email?.[0] ?? "U").toUpperCase();

  const isTransparent = pathname === "/" && !scrolled && !mobileOpen;

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        isTransparent
          ? "bg-transparent border-b border-transparent"
          : "bg-white/95 backdrop-blur-xl border-b border-gray-200 shadow-sm"
      )}
    >
      <div className="w-full px-[5vw]">
        <div className="grid grid-cols-3 h-16 items-center">
          {/* Left — Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-md group-hover:shadow-blue-400/40 transition-all duration-300">
              <Compass className="h-5 w-5 text-white" />
            </div>
            <span
              className={cn(
                "font-bold text-xl tracking-tight transition-colors duration-300",
                isTransparent ? "text-white" : "text-gradient"
              )}
            >
              Destina
            </span>
          </Link>

          {/* Center — Nav */}
          <nav className="hidden md:flex items-center justify-center gap-1">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative px-3.5 py-2 text-sm font-medium rounded-lg transition-colors duration-200",
                  isTransparent
                    ? "text-white/85 hover:text-white hover:bg-white/10"
                    : "text-gray-600 hover:text-primary-600 hover:bg-primary-50"
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="md:hidden" />

          {/* Right — Auth */}
          <div className="hidden md:flex items-center gap-2 justify-end">
            {loading ? (
              <div className="h-9 w-28 bg-white/20 animate-pulse rounded-xl" />
            ) : user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen((o) => !o)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition-all duration-200",
                    isTransparent
                      ? dropdownOpen
                        ? "bg-white/20"
                        : "hover:bg-white/10"
                      : dropdownOpen
                      ? "bg-gray-100"
                      : "hover:bg-gray-100"
                  )}
                >
                  {user.photoURL ? (
                    <Image
                      src={user.photoURL}
                      alt={user.displayName ?? "User"}
                      width={32}
                      height={32}
                      className="rounded-full border-2 border-white/30"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center ring-2 ring-white/20">
                      <span className="text-xs font-bold text-white">
                        {userInitials}
                      </span>
                    </div>
                  )}
                  <span
                    className={cn(
                      "text-sm font-semibold max-w-[110px] truncate transition-colors duration-200",
                      isTransparent ? "text-white" : "text-gray-700"
                    )}
                  >
                    {user.displayName?.split(" ")[0] ?? user.email ?? "User"}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-all duration-200",
                      isTransparent ? "text-white/60" : "text-gray-400",
                      dropdownOpen && "rotate-180"
                    )}
                  />
                </button>

                {dropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setDropdownOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-gray-200 shadow-xl z-20 py-1.5 animate-fade-in overflow-hidden">
                      <div className="px-4 py-2.5 border-b border-gray-100">
                        <p className="text-xs text-gray-400 font-medium">
                          Signed in as
                        </p>
                        <p className="text-sm font-semibold text-gray-800 truncate">
                          {user.email}
                        </p>
                      </div>
                      <div className="py-1">
                        <Link
                          href="/dashboard"
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <LayoutDashboard className="h-4 w-4 text-gray-400" />
                          Dashboard
                        </Link>
                      </div>
                      <div className="border-t border-gray-100 pt-1">
                        <button
                          onClick={() => {
                            setDropdownOpen(false);
                            void logout();
                          }}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(
                    "px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors duration-200",
                    isTransparent
                      ? "text-white hover:bg-white/10"
                      : "text-gray-600 hover:text-primary-600 hover:bg-primary-50"
                  )}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    "px-3.5 py-2 text-sm font-semibold rounded-lg transition-all duration-200",
                    isTransparent
                      ? "bg-white text-blue-700 hover:bg-white/90 shadow-sm shadow-white/20"
                      : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                  )}
                >
                  Get started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className={cn(
              "md:hidden p-2 rounded-xl transition-colors justify-self-end",
              isTransparent ? "hover:bg-white/10" : "hover:bg-gray-100"
            )}
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X
                className={cn(
                  "h-5 w-5",
                  isTransparent ? "text-white" : "text-gray-700"
                )}
              />
            ) : (
              <Menu
                className={cn(
                  "h-5 w-5",
                  isTransparent ? "text-white" : "text-gray-700"
                )}
              />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white/95 backdrop-blur-xl px-4 sm:px-6 pt-3 pb-5 space-y-1 animate-slide-up">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="block px-3 py-2.5 text-gray-700 font-medium rounded-xl hover:bg-gray-50 hover:text-primary-600 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              {label}
            </Link>
          ))}

          <div className="pt-2 border-t border-gray-100 mt-2">
            {user ? (
              <div className="space-y-1">
                <div className="flex items-center gap-3 px-3 py-2.5">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-white">
                      {userInitials}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">
                      {user.displayName ?? "User"}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {user.email}
                    </p>
                  </div>
                </div>
                <Link
                  href="/dashboard"
                  className="flex items-center gap-3 px-3 py-2.5 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  <LayoutDashboard className="h-4 w-4 text-gray-400" />
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    void logout();
                  }}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-red-500 font-medium rounded-xl hover:bg-red-50 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex gap-2.5 pt-1">
                <Link
                  href="/login"
                  className="flex-1 text-center px-3.5 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="flex-1 text-center px-3.5 py-2 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
                >
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
