"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Star, Flag, ChevronLeft, ChevronRight, CheckCircle2, XCircle } from "lucide-react";
import type { IReview } from "@/types";

type Filter = "all" | "pending" | "flagged";

const STATUS_COLORS = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

export default function AdminReviewsPage() {
  const { getIdToken } = useAuth();
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<string | null>(null);

  const fetchReviews = useCallback(async (p: number, f: Filter) => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const params = new URLSearchParams({ page: String(p), limit: "20" });
      if (f === "pending") params.set("status", "pending");
      if (f === "flagged") params.set("flagged", "true");
      const res = await fetch(`/api/admin/reviews?${params}`, {
        headers: { Authorization: `Bearer ${token ?? ""}` },
      });
      const json = await res.json();
      setReviews(json.data?.items ?? []);
      setTotal(json.data?.total ?? 0);
      setTotalPages(json.data?.totalPages ?? 1);
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => { fetchReviews(page, filter); }, [page, filter, fetchReviews]);

  const moderate = async (reviewId: string, action: "approve" | "reject") => {
    setActingId(reviewId);
    try {
      const token = await getIdToken();
      await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token ?? ""}` },
        body: JSON.stringify({ reviewId, action }),
      });
      setReviews((prev) =>
        prev.map((r) =>
          r._id === reviewId
            ? { ...r, moderationStatus: action === "approve" ? "approved" : "rejected", isModerated: true }
            : r
        )
      );
    } finally {
      setActingId(null);
    }
  };

  const changeFilter = (f: Filter) => { setFilter(f); setPage(1); };

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-amber-50 flex items-center justify-center">
          <Star className="h-5 w-5 text-amber-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Reviews</h1>
          <p className="text-sm text-gray-500">{total} total</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {(["all", "pending", "flagged"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => changeFilter(f)}
            className={`text-sm px-4 py-1.5 rounded-xl font-medium transition-colors capitalize ${
              filter === f ? "bg-primary-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {f === "flagged" && <Flag className="h-3.5 w-3.5 inline mr-1" />}
            {f}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="divide-y divide-gray-100">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="px-5 py-5 animate-pulse space-y-2">
                <div className="flex justify-between">
                  <div className="h-4 bg-gray-200 rounded w-40" />
                  <div className="h-5 w-16 bg-gray-200 rounded-full" />
                </div>
                <div className="h-3 bg-gray-200 rounded w-full" />
                <div className="h-3 bg-gray-200 rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <p className="text-center text-gray-400 py-12 text-sm">No reviews found.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {reviews.map((r) => (
              <div key={r._id} className="px-5 py-5">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-gray-900 truncate">{r.title}</p>
                      {r.isFlagged && (
                        <span className="inline-flex items-center gap-0.5 text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-medium">
                          <Flag className="h-3 w-3" /> {r.flagCount}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mb-2">
                      {r.userName} · {Array.from({ length: 5 }, (_, i) => i < r.rating ? "★" : "☆").join("")} · {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-600 line-clamp-2">{r.body}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[r.moderationStatus]}`}>
                      {r.moderationStatus}
                    </span>
                    {r.moderationStatus !== "approved" && (
                      <button
                        onClick={() => moderate(r._id, "approve")}
                        disabled={actingId === r._id}
                        className="flex items-center gap-1 text-xs px-3 py-1.5 bg-green-100 hover:bg-green-200 text-green-700 font-medium rounded-lg transition-colors disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                    )}
                    {r.moderationStatus !== "rejected" && (
                      <button
                        onClick={() => moderate(r._id, "reject")}
                        disabled={actingId === r._id}
                        className="flex items-center gap-1 text-xs px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 font-medium rounded-lg transition-colors disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    )}
                  </div>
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
