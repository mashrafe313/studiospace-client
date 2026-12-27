"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SearchX } from "lucide-react";
import StudioCard from "@/components/StudioCard";
import { StudioGridSkeleton } from "@/components/Skeletons";
import { fetchStudios, api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const CATEGORIES = ["All", "Photo Studio", "Film Stage", "Podcast Lounge", "Music Suite", "Workshop"];

function StudiosExplorer() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("rating");
  const [studios, setStudios] = useState(null);
  const [savedIds, setSavedIds] = useState([]);

  const load = useCallback(() => {
    setStudios(null);
    fetchStudios({ category, search, sort }).then(setStudios);
  }, [category, search, sort]);

  useEffect(() => {
    const t = setTimeout(load, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  useEffect(() => {
    if (user) api.get("/api/wishlist").then((r) => setSavedIds(r.data || [])).catch(() => {});
  }, [user]);

  const onToggleSaved = (id, saved) =>
    setSavedIds((prev) => (saved ? [...prev, id] : prev.filter((x) => x !== id)));

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-bold">Explore Studios</h1>
      <p className="opacity-70 mt-2">
        {studios ? `${studios.length} space${studios.length === 1 ? "" : "s"} ready to book` : "Finding spaces for your next shoot…"}
      </p>

      <div className="flex flex-col lg:flex-row gap-4 mt-8 mb-6">
        <label className="input input-bordered flex items-center gap-2 flex-1">
          <Search size={18} className="opacity-50" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by studio, area or category…"
            className="grow"
          />
        </label>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="select select-bordered"
          aria-label="Sort studios"
        >
          <option value="rating">Top rated</option>
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-2 mb-10" role="tablist" aria-label="Studio categories">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`btn btn-sm rounded-full ${category === c ? "btn-primary" : "btn-outline"}`}
          >
            {c === "All" ? "All Studios" : `${c}s`}
          </button>
        ))}
      </div>

      {studios === null ? (
        <StudioGridSkeleton />
      ) : studios.length === 0 ? (
        <div className="text-center py-20">
          <SearchX size={56} className="mx-auto opacity-40" />
          <h2 className="text-2xl font-semibold mt-4">No studios match that search</h2>
          <p className="opacity-70 mt-2">Try a different area, or clear the filters to see every space.</p>
          <button
            className="btn btn-primary mt-6"
            onClick={() => { setSearch(""); setCategory("All"); }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {studios.map((studio) => (
            <StudioCard
              key={studio._id}
              studio={studio}
              saved={savedIds.includes(studio._id)}
              onToggleSaved={onToggleSaved}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function StudiosPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12"><StudioGridSkeleton /></div>}>
      <StudiosExplorer />
    </Suspense>
  );
}
