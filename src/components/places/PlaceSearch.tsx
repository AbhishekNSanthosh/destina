"use client";

import { useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { PlaceCategory } from "@/types";

const CATEGORIES: { value: PlaceCategory; label: string }[] = [
  { value: "heritage", label: "Heritage" },
  { value: "nature", label: "Nature" },
  { value: "adventure", label: "Adventure" },
  { value: "religious", label: "Religious" },
  { value: "beach", label: "Beach" },
  { value: "hill_station", label: "Hill Station" },
  { value: "wildlife", label: "Wildlife" },
  { value: "urban", label: "Urban" },
  { value: "cultural", label: "Cultural" },
];

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
  "Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka",
  "Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram",
  "Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
];

export function PlaceSearch() {
  const router = useRouter();
  const sp = useSearchParams();

  const [query, setQuery] = useState(sp.get("query") ?? "");
  const [state, setState] = useState(sp.get("state") ?? "");
  const [category, setCategory] = useState<PlaceCategory | "">(
    (sp.get("category") as PlaceCategory) ?? ""
  );
  const [showFilters, setShowFilters] = useState(false);

  const search = useCallback(() => {
    const params = new URLSearchParams();
    if (query) params.set("query", query);
    if (state) params.set("state", state);
    if (category) params.set("category", category);
    params.set("page", "1");
    router.push(`/places?${params.toString()}`);
  }, [query, state, category, router]);

  const clearFilters = () => {
    setQuery("");
    setState("");
    setCategory("");
    router.push("/places");
  };

  const hasFilters = query || state || category;

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-4">
      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            placeholder="Search places, destinations..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
          />
        </div>
        <Button onClick={search}>
          <Search className="h-4 w-4" />
          Search
        </Button>
        <Button
          variant={showFilters ? "outline" : "secondary"}
          onClick={() => setShowFilters((o) => !o)}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
      </div>

      {showFilters && (
        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              State
            </label>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="input"
            >
              <option value="">All states</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PlaceCategory | "")}
              className="input"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {hasFilters && (
        <button
          onClick={clearFilters}
          className="mt-3 flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600"
        >
          <X className="h-3.5 w-3.5" />
          Clear filters
        </button>
      )}
    </div>
  );
}
