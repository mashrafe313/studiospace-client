"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Building2, Pencil, PlusCircle, Star, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import PrivateRoute from "@/components/PrivateRoute";
import { StudioGridSkeleton } from "@/components/Skeletons";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

function MyListings() {
  const { user } = useAuth();
  const [listings, setListings] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    if (!user) return;
    api.get(`/api/studios?email=${encodeURIComponent(user.email)}`)
      .then((r) => setListings(r.data || []))
      .catch(() => setListings([]));
  }, [user]);

  useEffect(load, [load]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await api.delete(`/api/studios/${toDelete._id}`);
      toast.success(res.message || "Studio deleted successfully");
      setListings((prev) => prev.filter((s) => s._id !== toDelete._id));
      setToDelete(null);
    } catch (err) {
      toast.error(err.message || "Could not delete this studio");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">My Studio Listings</h1>
          <p className="opacity-70 mt-2">Spaces you host on StudioSpace.</p>
        </div>
        <Link href="/add-studio" className="btn btn-primary gap-2">
          <PlusCircle size={17} /> Add New Studio
        </Link>
      </div>

      {listings === null ? (
        <StudioGridSkeleton count={3} />
      ) : listings.length === 0 ? (
        <div className="text-center py-20">
          <Building2 size={56} className="mx-auto opacity-40" />
          <h2 className="text-2xl font-semibold mt-4">You haven&apos;t listed a studio yet</h2>
          <p className="opacity-70 mt-2">Turn your empty room into a creator&apos;s next set.</p>
          <Link href="/add-studio" className="btn btn-primary mt-6 gap-2">
            <PlusCircle size={17} /> List your first studio
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto card bg-base-100 border border-base-300 shadow">
          <table className="table">
            <thead>
              <tr>
                <th>Studio</th>
                <th>Category</th>
                <th>Rate</th>
                <th>Rating</th>
                <th>Location</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((s) => (
                <tr key={s._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="avatar">
                        <div className="w-16 h-12 rounded-xl">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={s.image} alt={s.title} className="object-cover" />
                        </div>
                      </div>
                      <Link href={`/studios/${s._id}`} className="font-semibold hover:text-primary">
                        {s.title}
                      </Link>
                    </div>
                  </td>
                  <td><span className="badge badge-primary badge-outline">{s.category}</span></td>
                  <td className="font-medium">${s.hourlyRate}/hr</td>
                  <td>
                    <span className="flex items-center gap-1">
                      <Star size={14} className="fill-amber-400 text-amber-400" />
                      {Number(s.rating || 5).toFixed(1)}
                    </span>
                  </td>
                  <td>{s.location}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <Link href={`/studios/edit/${s._id}`} className="btn btn-outline btn-sm gap-1">
                        <Pencil size={14} /> Update
                      </Link>
                      <button onClick={() => setToDelete(s)} className="btn btn-outline btn-error btn-sm gap-1">
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {toDelete && (
        <div className="modal modal-open" role="dialog" aria-modal="true" aria-label="Confirm delete">
          <div className="modal-box">
            <div className="flex items-center gap-3">
              <span className="bg-error/10 text-error rounded-full p-3">
                <TriangleAlert size={24} />
              </span>
              <h3 className="font-bold text-xl">Delete this studio?</h3>
            </div>
            <p className="py-4 opacity-80">
              “{toDelete.title}” will be removed from StudioSpace permanently. This can&apos;t be undone.
            </p>
            <div className="modal-action">
              <button className="btn btn-ghost" onClick={() => setToDelete(null)}>Keep it</button>
              <button className="btn btn-error" disabled={deleting} onClick={handleDelete}>
                {deleting ? <span className="loading loading-spinner loading-sm" /> : "Yes, delete"}
              </button>
            </div>
          </div>
          <button className="modal-backdrop" onClick={() => setToDelete(null)} aria-label="Cancel delete" />
        </div>
      )}
    </div>
  );
}

export default function MyListingsPage() {
  return (
    <PrivateRoute>
      <MyListings />
    </PrivateRoute>
  );
}
