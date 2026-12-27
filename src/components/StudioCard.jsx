"use client";

import Link from "next/link";
import { Heart, MapPin, Star, Users } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

export default function StudioCard({ studio, saved, onToggleSaved }) {
  const { user } = useAuth();

  const toggleWishlist = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please log in to save studios to your wishlist");
      return;
    }
    try {
      const res = await api.post("/api/wishlist", { studioId: studio._id });
      toast.success(res.message);
      onToggleSaved?.(studio._id, res.data.saved);
    } catch (err) {
      toast.error(err.message || "Could not update your wishlist");
    }
  };

  return (
    <article className="card bg-base-100 shadow-md border border-base-300 overflow-hidden h-full hover:shadow-xl transition-shadow">
      <figure className="relative h-52">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={studio.image} alt={studio.title} className="h-full w-full object-cover" />
        <span className="badge badge-primary absolute top-3 left-3">{studio.category}</span>
        <span className="badge bg-black/60 text-white border-0 absolute bottom-3 left-3 gap-1">
          <Star size={12} className="fill-amber-400 text-amber-400" />
          {Number(studio.rating || 5).toFixed(1)} ({studio.reviewsCount || 0})
        </span>
        <button
          onClick={toggleWishlist}
          aria-label="Save to wishlist"
          className="btn btn-circle btn-sm absolute top-3 right-3 bg-base-100/90 border-0"
        >
          <Heart size={16} className={saved ? "fill-red-500 text-red-500" : ""} />
        </button>
      </figure>
      <div className="card-body p-5 flex flex-col">
        <h3 className="card-title text-lg leading-snug">{studio.title}</h3>
        <p className="flex items-center gap-1 text-sm opacity-70">
          <MapPin size={14} /> {studio.location}
          <span className="mx-1">·</span>
          <Users size={14} /> up to {studio.maxCapacity}
        </p>
        <div className="mt-auto pt-4 flex items-end justify-between">
          <p>
            <span className="text-2xl font-bold text-primary">${studio.hourlyRate}</span>
            <span className="opacity-70"> / hr</span>
          </p>
          <Link href={`/studios/${studio._id}`} className="btn btn-primary btn-sm">
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
