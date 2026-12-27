"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CalendarCheck, CalendarX2, Clock, Download, MapPin, Users } from "lucide-react";
import { toast } from "sonner";
import PrivateRoute from "@/components/PrivateRoute";
import { PageSpinner } from "@/components/Skeletons";
import { api } from "@/lib/api";

const statusStyles = {
  Pending: "badge-warning",
  Confirmed: "badge-success",
  Completed: "badge-info",
  Cancelled: "badge-error",
};

function MyBookings() {
  const [bookings, setBookings] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const load = useCallback(() => {
    api.get("/api/bookings")
      .then((r) => setBookings(r.data || []))
      .catch(() => setBookings([]));
  }, []);

  useEffect(load, [load]);

  const cancelBooking = async (booking) => {
    setCancellingId(booking._id);
    try {
      const res = await api.patch(`/api/bookings/${booking._id}/cancel`);
      toast.success(res.message || "Booking cancelled");
      setBookings((prev) =>
        prev.map((b) => (b._id === booking._id ? { ...b, status: "Cancelled" } : b))
      );
    } catch (err) {
      toast.error(err.message || "Could not cancel this booking");
    } finally {
      setCancellingId(null);
    }
  };

  // Optional requirement — downloadable PDF booking invoice
  const downloadInvoice = async (booking) => {
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();
      doc.setFontSize(22);
      doc.text("StudioSpace", 20, 25);
      doc.setFontSize(13);
      doc.text("Booking Invoice", 20, 35);
      doc.setFontSize(11);
      const lines = [
        `Invoice for: ${booking.userName || booking.userEmail}`,
        `Studio: ${booking.studioTitle}`,
        `Location: ${booking.location || "-"}`,
        `Date: ${booking.date}`,
        `Time: ${booking.startTime} - ${booking.endTime} (${booking.hours} hours)`,
        `Guests: ${booking.guests}`,
        `Hourly rate: $${booking.hourlyRate}`,
        `Security deposit (refundable): $${booking.securityDeposit}`,
        `Status: ${booking.status}`,
        "",
        `Total due at studio: $${Number(booking.totalPrice).toFixed(2)}`,
        "",
        "Thank you for creating with StudioSpace.",
      ];
      lines.forEach((line, i) => doc.text(line, 20, 50 + i * 8));
      doc.save(`studiospace-invoice-${booking._id}.pdf`);
      toast.success("Invoice downloaded");
    } catch {
      toast.error("Could not generate the invoice PDF");
    }
  };

  if (bookings === null) return <PageSpinner label="Loading your bookings…" />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-bold">My Bookings</h1>
      <p className="opacity-70 mt-2 mb-8">Your studio reservations and their status.</p>

      {bookings.length === 0 ? (
        <div className="text-center py-20">
          <CalendarX2 size={56} className="mx-auto opacity-40" />
          <h2 className="text-2xl font-semibold mt-4">No bookings yet</h2>
          <p className="opacity-70 mt-2">Find a space and book your first shoot.</p>
          <Link href="/studios" className="btn btn-primary mt-6 gap-2">
            <CalendarCheck size={17} /> Explore studios
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((b) => (
            <article key={b._id} className="card bg-base-100 border border-base-300 shadow sm:flex-row overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.studioImage} alt={b.studioTitle} className="h-44 sm:h-auto sm:w-56 object-cover" />
              <div className="card-body">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="card-title">{b.studioTitle}</h2>
                  <span className={`badge ${statusStyles[b.status] || "badge-ghost"}`}>{b.status}</span>
                </div>
                <div className="text-sm opacity-80 space-y-1 mt-1">
                  <p className="flex items-center gap-2"><MapPin size={14} /> {b.location}</p>
                  <p className="flex items-center gap-2">
                    <Clock size={14} /> {b.date} · {b.startTime}–{b.endTime} ({b.hours}h)
                  </p>
                  <p className="flex items-center gap-2"><Users size={14} /> {b.guests} people</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
                  <p>
                    <span className="text-xl font-bold text-primary">${Number(b.totalPrice).toFixed(2)}</span>
                    <span className="text-sm opacity-60"> + ${b.securityDeposit} deposit</span>
                  </p>
                  <div className="flex gap-2">
                    <button onClick={() => downloadInvoice(b)} className="btn btn-outline btn-sm gap-1">
                      <Download size={14} /> Invoice PDF
                    </button>
                    {b.status === "Pending" && (
                      <button
                        onClick={() => cancelBooking(b)}
                        disabled={cancellingId === b._id}
                        className="btn btn-outline btn-error btn-sm"
                      >
                        {cancellingId === b._id
                          ? <span className="loading loading-spinner loading-xs" />
                          : "Cancel Booking"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyBookingsPage() {
  return (
    <PrivateRoute>
      <MyBookings />
    </PrivateRoute>
  );
}
