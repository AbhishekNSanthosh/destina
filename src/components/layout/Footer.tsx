import Link from "next/link";
import { MapPin, Instagram, Twitter, Facebook, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container-main py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="col-span-1 md:col-span-2">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold text-xl text-white mb-4"
            >
              <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary-600">
                <MapPin className="h-5 w-5 text-white" />
              </div>
              Destina
            </Link>
            <p className="text-sm leading-relaxed max-w-sm">
              Discover India&apos;s most breathtaking destinations. Plan your
              perfect trip with curated places, hotels, and restaurants — all in
              one place.
            </p>
            <div className="flex gap-4 mt-6">
              {[Instagram, Twitter, Facebook].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="h-9 w-9 rounded-lg bg-gray-800 flex items-center justify-center hover:bg-primary-600 transition"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Explore</h4>
            <ul className="space-y-2 text-sm">
              {[
                ["Places", "/places"],
                ["Hotels", "/hotels"],
                ["Restaurants", "/restaurants"],
                ["Trip Planner", "/dashboard/trip-planner"],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link href={href!} className="hover:text-white transition">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              {[
                ["About", "/about"],
                ["Blog", "/blog"],
                ["Careers", "/careers"],
                ["Privacy Policy", "/privacy"],
                ["Terms of Service", "/terms"],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link href={href!} className="hover:text-white transition">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <p>&copy; {new Date().getFullYear()} Destina. All rights reserved.</p>
          <a
            href="mailto:hello@destina.in"
            className="flex items-center gap-2 hover:text-white transition"
          >
            <Mail className="h-4 w-4" />
            hello@destina.in
          </a>
        </div>
      </div>
    </footer>
  );
}
