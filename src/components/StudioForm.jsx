"use client";

import { useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export const CATEGORIES = ["Photo Studio", "Film Stage", "Podcast Lounge", "Music Suite", "Workshop"];
const AMENITY_OPTIONS = [
  "Cyc wall", "Profoto lighting", "Green screen", "Soundproofed", "Acoustic treatment",
  "4K cameras", "Vocal booth", "Grand piano", "Changing room", "Makeup station",
  "High-speed Wi-Fi", "Client lounge", "Loading dock", "Natural light",
];

export default function StudioForm({ initial, submitLabel, onSubmit }) {
  const { user } = useAuth();
  const [image, setImage] = useState(initial?.image || "");
  const [amenities, setAmenities] = useState(initial?.amenities || []);
  const [customAmenity, setCustomAmenity] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const toggleAmenity = (a) =>
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));

  const addCustomAmenity = () => {
    const value = customAmenity.trim();
    if (value && !amenities.includes(value)) setAmenities((prev) => [...prev, value]);
    setCustomAmenity("");
  };

  // Optional imgbb upload; pasting an image URL always works.
  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const key = process.env.NEXT_PUBLIC_IMGBB_KEY;
    if (!key) {
      toast.info("Image upload isn't configured — paste an image URL instead.");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body });
      const data = await res.json();
      if (!data.success) throw new Error("Upload failed");
      setImage(data.data.display_url);
      toast.success("Image uploaded");
    } catch {
      toast.error("Image upload failed — paste an image URL instead.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSubmitting(true);
    try {
      await onSubmit({
        title: form.get("title"),
        category: form.get("category"),
        hourlyRate: Number(form.get("hourlyRate")),
        securityDeposit: Number(form.get("securityDeposit")),
        maxCapacity: Number(form.get("maxCapacity")),
        location: form.get("location"),
        image,
        gallery: [image],
        amenities,
        overview: form.get("overview"),
        ownerName: user?.name,
        ownerEmail: user?.email,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const field = "input input-bordered w-full";
  const label = "label-text font-medium mb-1";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <label className="form-control">
        <span className={label}>Studio title</span>
        <input name="title" required defaultValue={initial?.title} placeholder="e.g. Northlight Cyc Wall Studio" className={field} />
      </label>

      <div className="grid sm:grid-cols-2 gap-5">
        <label className="form-control">
          <span className={label}>Category</span>
          <select name="category" defaultValue={initial?.category || CATEGORIES[0]} className="select select-bordered w-full">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="form-control">
          <span className={label}>Location / address</span>
          <input name="location" required defaultValue={initial?.location} placeholder="e.g. Banani, Dhaka" className={field} />
        </label>
        <label className="form-control">
          <span className={label}>Hourly rate ($)</span>
          <input name="hourlyRate" type="number" min="1" step="0.01" required defaultValue={initial?.hourlyRate} placeholder="45" className={field} />
        </label>
        <label className="form-control">
          <span className={label}>Security deposit ($)</span>
          <input name="securityDeposit" type="number" min="0" step="0.01" required defaultValue={initial?.securityDeposit} placeholder="150" className={field} />
        </label>
        <label className="form-control">
          <span className={label}>Max capacity (people)</span>
          <input name="maxCapacity" type="number" min="1" required defaultValue={initial?.maxCapacity} placeholder="12" className={field} />
        </label>
      </div>

      <div className="form-control">
        <span className={label}>Studio image</span>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="url" required value={image} onChange={(e) => setImage(e.target.value)}
            placeholder="Paste an image URL (https://…)"
            className={`${field} flex-1`}
          />
          <label className="btn btn-outline gap-2 cursor-pointer">
            {uploading ? <Loader2 size={17} className="animate-spin" /> : <ImagePlus size={17} />}
            Upload photo
            <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
          </label>
        </div>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="Studio preview" className="mt-3 h-48 w-full object-cover rounded-2xl border border-base-300" />
        )}
      </div>

      <div className="form-control">
        <span className={label}>Amenities</span>
        <div className="flex flex-wrap gap-2">
          {AMENITY_OPTIONS.map((a) => (
            <button
              type="button" key={a} onClick={() => toggleAmenity(a)}
              className={`btn btn-sm rounded-full ${amenities.includes(a) ? "btn-primary" : "btn-outline"}`}
            >
              {a}
            </button>
          ))}
          {amenities.filter((a) => !AMENITY_OPTIONS.includes(a)).map((a) => (
            <button type="button" key={a} onClick={() => toggleAmenity(a)} className="btn btn-sm rounded-full btn-primary">
              {a} ✕
            </button>
          ))}
        </div>
        <div className="join mt-3 max-w-md">
          <input
            value={customAmenity} onChange={(e) => setCustomAmenity(e.target.value)}
            placeholder="Add your own amenity…"
            className="input input-bordered join-item flex-1"
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomAmenity(); } }}
          />
          <button type="button" onClick={addCustomAmenity} className="btn btn-outline join-item">Add</button>
        </div>
      </div>

      <label className="form-control">
        <span className={label}>Detailed overview</span>
        <textarea
          name="overview" required rows={5} defaultValue={initial?.overview}
          placeholder="Describe the space, the gear included, access hours and what it's perfect for…"
          className="textarea textarea-bordered w-full"
        />
      </label>

      <div className="grid sm:grid-cols-2 gap-5">
        <label className="form-control">
          <span className={label}>Host name</span>
          <input value={user?.name || ""} readOnly className={`${field} bg-base-200`} />
        </label>
        <label className="form-control">
          <span className={label}>Host email</span>
          <input value={user?.email || ""} readOnly className={`${field} bg-base-200`} />
        </label>
      </div>

      <button type="submit" disabled={submitting} className="btn btn-primary btn-lg w-full">
        {submitting ? <span className="loading loading-spinner loading-sm" /> : submitLabel}
      </button>
    </form>
  );
}
