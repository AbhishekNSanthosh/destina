import Link from "next/link";
import { Instagram, Twitter, Facebook, Compass, MapPin } from "lucide-react";

const EXPLORE_LINKS = [
  ["Places", "/places"],
  ["Hotels", "/hotels"],
  ["Restaurants", "/restaurants"],
  ["Buses", "/buses"],
  ["Trip Planner", "/dashboard/trip-planner"],
];

const COMPANY_LINKS = [
  ["About Us", "/about"],
  ["Contact", "/contact"],
  ["Privacy Policy", "/privacy"],
  ["Terms of Service", "/terms"],
];

const SOCIAL = [
  { Icon: Instagram, href: "#", label: "Instagram" },
  { Icon: Twitter, href: "#", label: "Twitter" },
  { Icon: Facebook, href: "#", label: "Facebook" },
];

export function Footer() {
  return (
    <footer className="relative bg-gradient-to-b from-blue-50 to-white border-t border-blue-100 overflow-hidden">
      {/* Subtle decorative blobs */}
      <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-blue-100/60 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -left-16 h-48 w-48 rounded-full bg-indigo-100/40 blur-3xl pointer-events-none" />

      <div className="w-full px-[5vw] pt-16 pb-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">

          {/* Brand column */}
          <div className="md:col-span-5 space-y-5">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-md shadow-blue-200 group-hover:shadow-blue-300 transition-shadow duration-300">
                <Compass className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-xl text-gray-900 tracking-tight">
                Destina
              </span>
            </Link>

            <p className="text-sm leading-relaxed max-w-xs text-gray-500">
              Discover India&apos;s most breathtaking destinations. Plan, book,
              and experience the real India — all in one beautifully simple
              platform.
            </p>

            {/* Location tag */}
            <div className="inline-flex items-center gap-1.5 text-xs text-blue-600 bg-blue-50 border border-blue-100 rounded-full px-3 py-1.5 font-medium">
              <MapPin className="h-3 w-3" />
              Kochi, Kerala, India
            </div>

            {/* Socials */}
            <div className="flex gap-2.5">
              {SOCIAL.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="h-8 w-8 rounded-lg border border-blue-100 bg-white flex items-center justify-center text-gray-400 hover:text-white hover:bg-blue-600 hover:border-blue-600 transition-all duration-200 shadow-sm"
                >
                  <Icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Spacer */}
          <div className="hidden md:block md:col-span-1" />

          {/* Explore */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-gray-900 uppercase tracking-widest mb-5">
              Explore
            </p>
            <ul className="space-y-3">
              {EXPLORE_LINKS.map(([label, href]) => (
                <li key={label}>
                  <Link
                    href={href!}
                    className="text-sm text-gray-500 hover:text-blue-600 transition-colors duration-200 flex items-center gap-1.5 group"
                  >
                    <span className="h-px w-3 bg-blue-200 group-hover:bg-blue-500 group-hover:w-4 transition-all duration-200" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-gray-900 uppercase tracking-widest mb-5">
              Company
            </p>
            <ul className="space-y-3">
              {COMPANY_LINKS.map(([label, href]) => (
                <li key={label}>
                  <Link
                    href={href!}
                    className="text-sm text-gray-500 hover:text-blue-600 transition-colors duration-200 flex items-center gap-1.5 group"
                  >
                    <span className="h-px w-3 bg-blue-200 group-hover:bg-blue-500 group-hover:w-4 transition-all duration-200" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 pt-5 border-t border-blue-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
          <p>
            &copy; {new Date().getFullYear()}{" "}
            <Link href="/about" className="text-gray-500 hover:text-blue-600 transition">
              Beond Innovations LLP
            </Link>
            . All rights reserved.
          </p>
          <p>Made with ♥ in Kerala, India</p>
        </div>
      </div>
    </footer>
  );
}
