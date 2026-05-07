"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { PageLoading } from "@/components/ui/Loading";
import toast from "react-hot-toast";
import {
  Plus, Map, Calendar, Trash2, Globe, Lock,
  Loader2, MapPin, ArrowRight,
} from "lucide-react";
import { format, differenceInDays, addDays } from "date-fns";
import { formatDate } from "@/lib/utils";
import type { ITripPlan } from "@/types";

// ── Plan card ─────────────────────────────────────────────

function PlanCard({ plan, onDelete }: { plan: ITripPlan; onDelete: (id: string) => void }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const days = differenceInDays(new Date(plan.endDate), new Date(plan.startDate)) + 1;

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this trip plan?")) return;
    setDeleting(true);
    try {
      await fetch(`/api/trip-plans/${plan._id}`, { method: "DELETE" });
      onDelete(plan._id);
      toast.success("Trip plan deleted");
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  const statusColors: Record<string, string> = {
    draft: "bg-gray-100 text-gray-600",
    confirmed: "bg-green-100 text-green-700",
    completed: "bg-blue-100 text-blue-700",
  };

  return (
    <div
      onClick={() => router.push(`/dashboard/trip-planner/${plan._id}`)}
      className="card p-5 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 group"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate group-hover:text-primary-600 transition-colors">
            {plan.title}
          </h3>
          {plan.description && (
            <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{plan.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusColors[plan.status]}`}>
            {plan.status}
          </span>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
        <span className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" />
          {formatDate(plan.startDate)} – {formatDate(plan.endDate)}
        </span>
        <span className="flex items-center gap-1">
          <Map className="h-3.5 w-3.5" />
          {days} day{days !== 1 ? "s" : ""}
        </span>
        <span className="flex items-center gap-1">
          {plan.isPublic
            ? <><Globe className="h-3.5 w-3.5 text-green-500" /> Public</>
            : <><Lock className="h-3.5 w-3.5" /> Private</>}
        </span>
        {plan.days.length > 0 && (
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {plan.days.reduce((acc, d) => acc + d.places.length, 0)} places
          </span>
        )}
      </div>
    </div>
  );
}

// ── Create modal ───────────────────────────────────────────

function CreateModal({ onClose, onCreate }: { onClose: () => void; onCreate: (plan: ITripPlan) => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(format(addDays(new Date(), 3), "yyyy-MM-dd"));
  const [budget, setBudget] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!title.trim()) { toast.error("Enter a trip title"); return; }
    if (new Date(endDate) < new Date(startDate)) { toast.error("End date must be after start date"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/trip-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
          totalBudget: budget ? Number(budget) : 0,
          isPublic,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to create trip");
      onCreate(json.data as ITripPlan);
      toast.success("Trip plan created!");
      onClose();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
        <h2 className="text-xl font-bold text-gray-900">Create New Trip</h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Trip Title *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="e.g. Kerala Backwaters Adventure" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input resize-none" rows={2} placeholder="What's this trip about?" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="input" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Budget (₹)</label>
          <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} className="input" placeholder="Optional total budget" min={0} />
        </div>

        <label className="flex items-center gap-3 cursor-pointer select-none">
          <button
            type="button"
            onClick={() => setIsPublic((v) => !v)}
            className={`relative h-6 w-11 rounded-full transition-colors ${isPublic ? "bg-primary-600" : "bg-gray-200"}`}
          >
            <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${isPublic ? "translate-x-5" : "translate-x-0"}`} />
          </button>
          <span className="text-sm text-gray-700">Make trip public (shareable)</span>
        </label>

        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleCreate} disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Create Trip
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────

export default function TripPlannerPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [plans, setPlans] = useState<ITripPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/trip-plans");
      const json = await res.json();
      setPlans(json.data?.items ?? []);
    } catch {
      toast.error("Failed to load trip plans");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login?reason=auth");
    if (user) fetchPlans();
  }, [user, authLoading, router, fetchPlans]);

  if (authLoading) return <PageLoading />;
  if (!user) return null;

  return (
    <div className="w-full px-[5vw] py-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-1">Trip Planner</h1>
          <p className="text-gray-500">Plan your perfect itinerary, day by day.</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus className="h-4 w-4" /> New Trip
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : plans.length === 0 ? (
        <div className="text-center py-24 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
          <Map className="h-14 w-14 text-gray-200 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No trips planned yet</h3>
          <p className="text-gray-400 mb-6 max-w-sm mx-auto">
            Start planning your dream trip — add destinations, hotels and activities for each day.
          </p>
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2 mx-auto">
            <Plus className="h-4 w-4" /> Create Your First Trip
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {plans.map((plan) => (
            <PlanCard
              key={plan._id}
              plan={plan}
              onDelete={(id) => setPlans((prev) => prev.filter((p) => p._id !== id))}
            />
          ))}
          <div className="text-center pt-4">
            <button onClick={() => setShowCreate(true)} className="btn-outline flex items-center gap-2 mx-auto">
              <Plus className="h-4 w-4" /> Add Another Trip
            </button>
          </div>
        </div>
      )}

      {showCreate && (
        <CreateModal
          onClose={() => setShowCreate(false)}
          onCreate={(plan) => setPlans((prev) => [plan, ...prev])}
        />
      )}
    </div>
  );
}
