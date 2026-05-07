"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Tag, TrendingUp, X, Loader2 } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface Suggestion {
  type: "place" | "district" | "popular";
  text: string;
  subText?: string;
  slug?: string;
  imageUrl?: string;
  category?: string;
  count?: number;
}

interface Props {
  placeholder?: string;
  className?: string;
  defaultValue?: string;
  onSearch?: (query: string) => void;
  variant?: "hero" | "page";
}

export function AdvancedSearchBar({
  placeholder = "Search destinations, districts, activities…",
  className,
  defaultValue = "",
  onSearch,
  variant = "page",
}: Props) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(q)}&limit=7`);
      if (res.ok) {
        const json = await res.json();
        setSuggestions(json.data ?? []);
        setOpen(true);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInput = (val: string) => {
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 280);
  };

  const handleSelect = (s: Suggestion) => {
    setOpen(false);
    if (s.type === "place" && s.slug) {
      router.push(`/places/${s.slug}`);
    } else {
      const q = s.text;
      setQuery(q);
      if (onSearch) onSearch(q);
      else router.push(`/places?q=${encodeURIComponent(q)}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    if (onSearch) onSearch(query);
    else router.push(`/places?q=${encodeURIComponent(query.trim())}`);
  };

  const handleClear = () => {
    setQuery("");
    setSuggestions([]);
    setOpen(false);
    inputRef.current?.focus();
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const typeIcon = (type: Suggestion["type"]) => {
    if (type === "place") return <MapPin className="h-3.5 w-3.5 text-primary-500 shrink-0" />;
    if (type === "district") return <MapPin className="h-3.5 w-3.5 text-amber-500 shrink-0" />;
    return <TrendingUp className="h-3.5 w-3.5 text-gray-400 shrink-0" />;
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <form onSubmit={handleSubmit}>
        <div
          className={cn(
            "flex items-center gap-2 bg-white border rounded-xl transition-shadow",
            variant === "hero"
              ? "shadow-xl border-white/30 px-4 py-3"
              : "border-gray-200 shadow-sm px-3 py-2.5 focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-500/15"
          )}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 text-gray-400 shrink-0 animate-spin" />
          ) : (
            <Search className="h-4 w-4 text-gray-400 shrink-0" />
          )}

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => handleInput(e.target.value)}
            onFocus={() => query.length >= 2 && suggestions.length > 0 && setOpen(true)}
            placeholder={placeholder}
            className="flex-1 text-sm text-gray-800 placeholder-gray-400 bg-transparent outline-none min-w-0"
            autoComplete="off"
          />

          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="p-0.5 text-gray-400 hover:text-gray-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="submit"
            className={cn(
              "shrink-0 font-semibold text-sm rounded-lg px-4 py-1.5 transition-colors",
              variant === "hero"
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-primary-600 hover:bg-primary-700 text-white"
            )}
          >
            Search
          </button>
        </div>
      </form>

      {/* Suggestions dropdown */}
      {open && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
          <ul>
            {suggestions.map((s, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => handleSelect(s)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left"
                >
                  {s.imageUrl ? (
                    <div className="h-9 w-9 rounded-lg overflow-hidden shrink-0 bg-gray-100">
                      <Image
                        src={s.imageUrl}
                        alt={s.text}
                        width={36}
                        height={36}
                        className="object-cover w-full h-full"
                      />
                    </div>
                  ) : (
                    <div className="h-9 w-9 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                      {typeIcon(s.type)}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{s.text}</p>
                    {(s as { subText?: string }).subText && (
                      <p className="text-xs text-gray-500 truncate">{(s as { subText?: string }).subText}</p>
                    )}
                    {s.type === "popular" && s.count && (
                      <p className="text-xs text-gray-400">{s.count} searches</p>
                    )}
                  </div>

                  <span className="shrink-0">
                    {s.type === "place" && (
                      <span className="text-xs bg-primary-50 text-primary-600 px-2 py-0.5 rounded-full capitalize">
                        {s.category}
                      </span>
                    )}
                    {s.type === "district" && (
                      <span className="text-xs bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full">
                        District
                      </span>
                    )}
                    {s.type === "popular" && (
                      <Tag className="h-3 w-3 text-gray-400" />
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="border-t border-gray-100 px-4 py-2 flex items-center justify-between">
            <span className="text-xs text-gray-400">Press Enter to search</span>
            <button
              type="button"
              onClick={handleSubmit as unknown as React.MouseEventHandler}
              className="text-xs font-medium text-primary-600 hover:underline"
            >
              See all results for &ldquo;{query}&rdquo;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
