import Link from "next/link";
import { MapPin } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-gray-50">
      <div className="h-16 w-16 rounded-2xl bg-primary-100 flex items-center justify-center mb-6">
        <MapPin className="h-8 w-8 text-primary-600" />
      </div>
      <h1 className="text-6xl font-extrabold text-gray-900 mb-2">404</h1>
      <h2 className="text-2xl font-bold text-gray-700 mb-3">Destination Not Found</h2>
      <p className="text-gray-500 max-w-sm mb-8">
        This page seems to have wandered off the map. Let&apos;s get you back on track.
      </p>
      <Link
        href="/"
        className="btn-primary px-8 py-3.5 rounded-xl inline-flex text-sm font-semibold"
      >
        Back to Home
      </Link>
    </div>
  );
}
