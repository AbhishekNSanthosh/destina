"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Building2, ChevronLeft, ChevronRight, Globe, Phone, Mail } from "lucide-react";
import type { IVendorRequest, VendorRequestStatus } from "@/types";

const STATUS_COLORS: Record<VendorRequestStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  under_review: "bg-blue-100 text-blue-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

type FilterStatus = VendorRequestStatus | "all";

export default function AdminVendorsPage() {
  const { getIdToken } = useAuth();
  const [vendors, setVendors] = useState<IVendorRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("pending");
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<string | null>(null);

  const fetchVendors = useCallback(async (p: number, s: FilterStatus) => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const params = new URLSearchParams({ page: String(p), limit: "20", status: s });
      const res = await fetch(`/api/admin/vendors?${params}`, {
        headers: { Authorization: `Bearer ${token ?? ""}` },
      });
      const json = await res.json();
      setVendors(json.data?.items ?? []);
      setTotal(json.data?.total ?? 0);
      setTotalPages(json.data?.totalPages ?? 1);
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => { fetchVendors(page, statusFilter); }, [page, statusFilter, fetchVendors]);

  const act = async (id: string, action: "approve" | "reject") => {
    setActingId(id);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/vendors/${id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token ?? ""}` },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        setVendors((prev) => prev.filter((v) => v._id !== id));
        setTotal((t) => t - 1);
      }
    } finally {
      setActingId(null);
    }
  };

  const changeFilter = (s: FilterStatus) => { setStatusFilter(s); setPage(1); };

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center">
          <Building2 className="h-5 w-5 text-indigo-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Vendor Applications</h1>
          <p className="text-sm text-gray-500">{total} total</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {(["pending", "under_review", "approved", "rejected", "all"] as FilterStatus[]).map((s) => (
          <button
            key={s}
            onClick={() => changeFilter(s)}
            className={`text-sm px-4 py-1.5 rounded-xl font-medium transition-colors capitalize ${
              statusFilter === s ? "bg-primary-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {s.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {loading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse space-y-3">
              <div className="flex justify-between">
                <div className="h-5 bg-gray-200 rounded w-48" />
                <div className="h-5 w-20 bg-gray-200 rounded-full" />
              </div>
              <div className="h-3 bg-gray-200 rounded w-64" />
              <div className="h-3 bg-gray-200 rounded w-40" />
            </div>
          ))
        ) : vendors.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-gray-400 text-sm">No vendor applications for this filter.</p>
          </div>
        ) : (
          vendors.map((v) => (
            <div key={v._id} className="card p-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900">{v.businessName}</h3>
                  <p className="text-sm text-gray-500 capitalize mt-0.5">
                    {v.businessType.replace("_", " ")} · {v.district}, {v.state}
                  </p>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize shrink-0 ${STATUS_COLORS[v.status]}`}>
                  {v.status.replace("_", " ")}
                </span>
              </div>

              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{v.description}</p>

              <div className="flex flex-wrap gap-4 text-xs text-gray-500 mb-4">
                <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{v.contactEmail}</span>
                <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{v.contactPhone}</span>
                {v.website && (
                  <a href={v.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary-600 hover:underline">
                    <Globe className="h-3.5 w-3.5" />{v.website}
                  </a>
                )}
              </div>

              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-400">
                  Applied {new Date(v.createdAt).toLocaleDateString()}
                </p>
                {(v.status === "pending" || v.status === "under_review") && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => act(v._id, "approve")}
                      disabled={actingId === v._id}
                      className="text-xs px-3 py-1.5 bg-green-100 hover:bg-green-200 text-green-700 font-medium rounded-lg transition-colors disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => act(v._id, "reject")}
                      disabled={actingId === v._id}
                      className="text-xs px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 font-medium rounded-lg transition-colors disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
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
