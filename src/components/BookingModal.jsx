"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function BookingModal({ studio, open, onClose }) {
  const { user } = useAuth();
  const router = useRouter();
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("12:00");
  const [guests, setGuests] = useState(2);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const hours = useMemo(() => {
    const toMin = (t) => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + (m || 0);
    };
    const diff = (toMin(endTime) - toMin(startTime)) / 60;
    return diff > 0 ? diff : 0;
  }, [startTime, endTime]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please log in to book this studio");
      router.push(`/login?from=${encodeURIComponent(`/studios/${studio._id}`)}`);
      return;
    }
    if (hours <= 0) {
      toast.error("End time must be after start time");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/api/bookings", {
        studioId: studio._id, date, startTime, endTime,
        guests: Number(guests), notes,
      });
      toast.success("Booking request sent! Track it in My Bookings.");
      onClose();
      router.push("/my-bookings");
    } catch (err) {
      toast.error(err.message || "Booking failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true" aria-label="Book workspace">
      <div className="modal-box max-w-lg">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-bold text-xl">Book Workspace</h3>
            <p className="text-sm opacity-70 mt-1">{studio.title} · ${studio.hourlyRate}/hr</p>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-circle btn-sm" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="form-control">
            <span className="label-text font-medium mb-1">Shoot date</span>
            <input type="date" required min={today} value={date} onChange={(e) => setDate(e.target.value)} className="input input-bordered w-full" />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="form-control">
              <span className="label-text font-medium mb-1">Start time</span>
              <input type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} className="input input-bordered w-full" />
            </label>
            <label className="form-control">
              <span className="label-text font-medium mb-1">End time</span>
              <input type="time" required value={endTime} onChange={(e) => setEndTime(e.target.value)} className="input input-bordered w-full" />
            </label>
          </div>
          <label className="form-control">
            <span className="label-text font-medium mb-1">People attending (max {studio.maxCapacity})</span>
            <input
              type="number" min="1" max={studio.maxCapacity} required
              value={guests} onChange={(e) => setGuests(e.target.value)}
              className="input input-bordered w-full"
            />
          </label>
          <label className="form-control">
            <span className="label-text font-medium mb-1">Notes for the host (optional)</span>
            <textarea
              value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
              placeholder="Shoot type, gear you're bringing, setup needs…"
              className="textarea textarea-bordered w-full"
            />
          </label>

          <div className="bg-base-200 rounded-xl p-4 text-sm space-y-1">
            <p className="flex justify-between"><span>${studio.hourlyRate} × {hours} hour{hours === 1 ? "" : "s"}</span><span>${(hours * studio.hourlyRate).toFixed(2)}</span></p>
            <p className="flex justify-between opacity-70"><span>Refundable security deposit</span><span>${studio.securityDeposit}</span></p>
            <p className="flex justify-between font-bold border-t border-base-300 pt-2 mt-2">
              <span>Total due at studio</span><span>${(hours * studio.hourlyRate).toFixed(2)}</span>
            </p>
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary w-full gap-2">
            {submitting ? <span className="loading loading-spinner loading-sm" /> : <CalendarCheck size={18} />}
            Confirm Booking Request
          </button>
          <p className="text-xs text-center opacity-60">
            Your request starts as <strong>Pending</strong> until the host confirms. Confirmed slots can&apos;t be double-booked.
          </p>
        </form>
      </div>
      <button className="modal-backdrop" onClick={onClose} aria-label="Close booking dialog" />
    </div>
  );
}
