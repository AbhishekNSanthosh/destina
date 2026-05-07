"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { MapPin, Plus, Trash2, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import Link from "next/link";
import type { IPlace } from "@/types";

const CATEGORY_COLORS: Record<string, string> = {
  heritage: "bg-amber-100 text-amber-700",
  nature: "bg-green-100 text-green-700",
  adventure: "bg-orange-100 text-orange-700",
  religious: "bg-purple-100 text-purple-700",
  beach: "bg-cyan-100 text-cyan-700",
  hill_station: "bg-teal-100 text-teal-700",
  wildlife: "bg-lime-100 text-lime-700",
  urban: "bg-gray-100 text-gray-700",
  cultural: "bg-rose-100 text-rose-700",
};

export default function AdminPlacesPage() {
  const { getIdToken } = useAuth();
  const [places, setPlaces] = useState<IPlace[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchPlaces = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/places?page=${p}&limit=20&includeInactive=true`, {
        headers: { Authorization: `Bearer ${token ?? ""}` },
      });
      const json = await res.json();
      setPlaces(json.data?.items ?? []);
      setTotal(json.data?.total ?? 0);
      setTotalPages(json.data?.totalPages ?? 1);
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => { fetchPlaces(page); }, [page, fetchPlaces]);

  const deactivate = async (id: string) => {
    if (!confirm("Deactivate this place?")) return;
    setDeletingId(id);
    try {
      const token = await getIdToken();
      await fetch(`/api/admin/places?id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token ?? ""}` },
      });
      setPlaces((prev) => prev.filter((p) => p._id !== id));
      setTotal((t) => t - 1);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-green-50 flex items-center justify-center">
            <MapPin className="h-5 w-5 text-green-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Places</h1>
            <p className="text-sm text-gray-500">{total} total places</p>
          </div>
        </div>
        <Link href="/admin/places/new" className="btn-primary text-sm px-4 py-2 flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Place
        </Link>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="divide-y divide-gray-100">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
                <div className="h-12 w-12 rounded-xl bg-gray-200 shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 bg-gray-200 rounded w-40" />
                  <div className="h-3 bg-gray-200 rounded w-56" />
                </div>
                <div className="h-5 w-16 bg-gray-200 rounded-full" />
              </div>
            ))}
          </div>
        ) : places.length === 0 ? (
          <p className="text-center text-gray-400 py-12 text-sm">No places found.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {places.map((place) => (
              <div key={place._id} className="flex items-center gap-4 px-5 py-4">
                {place.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={place.coverImage}
                    alt=""
                    className="h-12 w-12 rounded-xl object-cover shrink-0"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-xl bg-gray-100 shrink-0 flex items-center justify-center">
                    <MapPin className="h-5 w-5 text-gray-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{place.name}</p>
                  <p className="text-xs text-gray-500 truncate">
                    {place.district}, {place.state} · ★ {place.rating.toFixed(1)} ({place.reviewCount})
                  </p>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${CATEGORY_COLORS[place.category] ?? "bg-gray-100 text-gray-600"}`}>
                  {place.category.replace("_", " ")}
                </span>
                {!place.isActive && (
                  <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                    Inactive
                  </span>
                )}
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/places/${place.slug}`}
                    target="_blank"
                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                  {place.isActive && (
                    <button
                      onClick={() => deactivate(place._id)}
                      disabled={deletingId === place._id}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost px-3 py-1.5 text-sm disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-ghost px-3 py-1.5 text-sm disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
