"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { MapPin, ArrowLeft, Plus, X } from "lucide-react";
import Link from "next/link";
import type { PlaceCategory } from "@/types";

const CATEGORIES: PlaceCategory[] = [
  "heritage", "nature", "adventure", "religious",
  "beach", "hill_station", "wildlife", "urban", "cultural",
];

interface FormState {
  name: string;
  description: string;
  shortDescription: string;
  state: string;
  district: string;
  city: string;
  lat: string;
  lng: string;
  category: PlaceCategory;
  coverImage: string;
  entryFee: string;
  bestTimeToVisit: string;
  tags: string[];
  amenities: string[];
}

export default function AdminNewPlacePage() {
  const { getIdToken } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    name: "", description: "", shortDescription: "",
    state: "", district: "", city: "",
    lat: "", lng: "",
    category: "nature",
    coverImage: "",
    entryFee: "",
    bestTimeToVisit: "",
    tags: [],
    amenities: [],
  });
  const [tagInput, setTagInput] = useState("");
  const [amenityInput, setAmenityInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (field: keyof FormState, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const addTag = () => {
    const v = tagInput.trim();
    if (v && !form.tags.includes(v)) setForm((f) => ({ ...f, tags: [...f.tags, v] }));
    setTagInput("");
  };

  const addAmenity = () => {
    const v = amenityInput.trim();
    if (v && !form.amenities.includes(v)) setForm((f) => ({ ...f, amenities: [...f.amenities, v] }));
    setAmenityInput("");
  };

  const removeTag = (t: string) => setForm((f) => ({ ...f, tags: f.tags.filter((x) => x !== t) }));
  const removeAmenity = (a: string) => setForm((f) => ({ ...f, amenities: f.amenities.filter((x) => x !== a) }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const token = await getIdToken();
      const body = {
        name: form.name,
        description: form.description,
        shortDescription: form.shortDescription,
        state: form.state,
        district: form.district,
        city: form.city,
        coordinates: { lat: Number(form.lat), lng: Number(form.lng) },
        category: form.category,
        coverImage: form.coverImage,
        entryFee: form.entryFee ? Number(form.entryFee) : null,
        bestTimeToVisit: form.bestTimeToVisit || undefined,
        tags: form.tags,
        amenities: form.amenities,
      };
      const res = await fetch("/api/admin/places", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token ?? ""}` },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error ?? "Failed to create place"); return; }
      router.push("/admin/places");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/places" className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="h-10 w-10 rounded-xl bg-green-50 flex items-center justify-center">
          <MapPin className="h-5 w-5 text-green-600" />
        </div>
        <h1 className="text-xl font-bold text-gray-900">Add New Place</h1>
      </div>

      {error && (
        <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="space-y-5">
        {/* Basic info */}
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Basic Info</h2>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Name *</label>
            <input required value={form.name} onChange={(e) => set("name", e.target.value)} className="input text-sm" placeholder="e.g. Munnar Hill Station" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Short Description *</label>
            <input required value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} className="input text-sm" placeholder="One-liner (10–300 chars)" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Description *</label>
            <textarea required rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} className="input text-sm resize-none" placeholder="Full description (20–5000 chars)" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Category *</label>
            <select required value={form.category} onChange={(e) => set("category", e.target.value as PlaceCategory)} className="input text-sm">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c.replace("_", " ")}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Cover Image URL *</label>
            <input required type="url" value={form.coverImage} onChange={(e) => set("coverImage", e.target.value)} className="input text-sm" placeholder="https://..." />
          </div>
        </div>

        {/* Location */}
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Location</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">State *</label>
              <input required value={form.state} onChange={(e) => set("state", e.target.value)} className="input text-sm" placeholder="Kerala" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">District *</label>
              <input required value={form.district} onChange={(e) => set("district", e.target.value)} className="input text-sm" placeholder="Idukki" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">City *</label>
            <input required value={form.city} onChange={(e) => set("city", e.target.value)} className="input text-sm" placeholder="Munnar" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Latitude *</label>
              <input required type="number" step="any" value={form.lat} onChange={(e) => set("lat", e.target.value)} className="input text-sm" placeholder="10.0889" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Longitude *</label>
              <input required type="number" step="any" value={form.lng} onChange={(e) => set("lng", e.target.value)} className="input text-sm" placeholder="77.0595" />
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Details</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Entry Fee (₹)</label>
              <input type="number" min="0" value={form.entryFee} onChange={(e) => set("entryFee", e.target.value)} className="input text-sm" placeholder="0 = free" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Best Time to Visit</label>
              <input value={form.bestTimeToVisit} onChange={(e) => set("bestTimeToVisit", e.target.value)} className="input text-sm" placeholder="October to March" />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Tags</label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {form.tags.map((t) => (
                <span key={t} className="inline-flex items-center gap-1 text-xs bg-primary-50 text-primary-700 px-2 py-1 rounded-lg font-medium">
                  {t}
                  <button type="button" onClick={() => removeTag(t)}><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }} className="input text-sm flex-1" placeholder="Add tag…" />
              <button type="button" onClick={addTag} className="btn-secondary text-sm px-3 py-2"><Plus className="h-4 w-4" /></button>
            </div>
          </div>

          {/* Amenities */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Amenities</label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {form.amenities.map((a) => (
                <span key={a} className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-lg font-medium">
                  {a}
                  <button type="button" onClick={() => removeAmenity(a)}><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={amenityInput} onChange={(e) => setAmenityInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addAmenity(); } }} className="input text-sm flex-1" placeholder="Add amenity…" />
              <button type="button" onClick={addAmenity} className="btn-secondary text-sm px-3 py-2"><Plus className="h-4 w-4" /></button>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={submitting} className="btn-primary text-sm px-6 py-2.5 disabled:opacity-60">
            {submitting ? "Creating…" : "Create Place"}
          </button>
          <Link href="/admin/places" className="btn-secondary text-sm px-6 py-2.5">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
