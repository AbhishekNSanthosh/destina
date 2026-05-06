import type { ReactNode } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 flex flex-col">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl w-fit">
          <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary-600">
            <MapPin className="h-5 w-5 text-white" />
          </div>
          <span className="text-gradient">Destina</span>
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md animate-slide-up">{children}</div>
      </div>
      <div className="p-6 text-center text-xs text-gray-400">
        &copy; {new Date().getFullYear()} Destina. All rights reserved.
      </div>
    </div>
  );
}
