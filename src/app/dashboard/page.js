"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Building2, CalendarCheck, Heart, PlusCircle, UserPen } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ listings: "–", bookings: "–", saved: "–" });
  const [incoming, setIncoming] = useState([]);

  useEffect(() => {
    if (!user) return;
    Promise.allSettled([
      api.get(`/api/studios?email=${encodeURIComponent(user.email)}`),
      api.get("/api/bookings"),
      api.get("/api/wishlist"),
    ]).then(([listings, bookings, wishlist]) => {
      setStats({
        listings: listings.status === "fulfilled" ? listings.value.data.length : 0,
        bookings: bookings.status === "fulfilled" ? bookings.value.data.length : 0,
        saved: wishlist.status === "fulfilled" ? wishlist.value.data.length : 0,
      });
    });
    api.get("/api/bookings/incoming").then((r) => setIncoming(r.data || [])).catch(() => {});
  }, [user]);

  const updateStatus = async (booking, status) => {
    try {
      const res = await api.patch(`/api/bookings/${booking._id}/status`, { status });
      toast.success(res.message);
      setIncoming((prev) => prev.map((b) => (b._id === booking._id ? { ...b, status } : b)));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const cards = [
    { icon: Building2, label: "My studio listings", value: stats.listings, href: "/my-listings" },
    { icon: CalendarCheck, label: "My bookings", value: stats.bookings, href: "/my-bookings" },
    { icon: Heart, label: "Saved studios", value: stats.saved, href: "/studios" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-bold">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
      <p className="opacity-70 mt-2">Here&apos;s what&apos;s happening in your StudioSpace.</p>

      <div className="card bg-base-100 border border-base-300 shadow p-6 mt-8 flex flex-col sm:flex-row items-center gap-5">
        <div className="avatar">
          <div className="w-20 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={user?.image || `https://i.pravatar.cc/150?u=${encodeURIComponent(user?.email || "studiospace")}`}
              alt={user?.name || "Profile"}
            />
          </div>
        </div>
        <div className="flex-1 text-center sm:text-left">
          <p className="text-xl font-bold">{user?.name}</p>
          <p className="opacity-70">{user?.email}</p>
        </div>
        <Link href="/dashboard/profile" className="btn btn-primary gap-2">
          <UserPen size={17} /> Update Profile
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-3 mt-10">
        {cards.map(({ icon: Icon, label, value, href }) => (
          <Link key={label} href={href} className="card bg-base-100 border border-base-300 shadow p-6 hover:border-primary transition">
            <span className="bg-primary/10 text-primary rounded-2xl p-3 w-fit"><Icon size={26} /></span>
            <p className="text-4xl font-bold mt-4">{value}</p>
            <p className="opacity-70 mt-1">{label}</p>
          </Link>
        ))}
      </div>


      {incoming.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold mb-5">Incoming booking requests</h2>
          <div className="space-y-4">
            {incoming.map((b) => (
              <article key={b._id} className="card bg-base-100 border border-base-300 shadow p-5 flex flex-col md:flex-row md:items-center gap-4 justify-between">
                <div>
                  <p className="font-semibold">{b.studioTitle}</p>
                  <p className="text-sm opacity-70 mt-1">
                    {b.userName || b.userEmail} · {b.date} · {b.startTime}–{b.endTime} · {b.guests} people · ${Number(b.totalPrice).toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${b.status === "Pending" ? "badge-warning" : b.status === "Confirmed" ? "badge-success" : b.status === "Completed" ? "badge-info" : "badge-error"}`}>{b.status}</span>
                  {b.status === "Pending" && (
                    <>
                      <button className="btn btn-success btn-sm" onClick={() => updateStatus(b, "Confirmed")}>Confirm</button>
                      <button className="btn btn-outline btn-error btn-sm" onClick={() => updateStatus(b, "Cancelled")}>Decline</button>
                    </>
                  )}
                  {b.status === "Confirmed" && (
                    <button className="btn btn-outline btn-sm" onClick={() => updateStatus(b, "Completed")}>Mark completed</button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="card bg-neutral text-neutral-content p-8 mt-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div>
          <h2 className="text-2xl font-bold">Ready to host your next booking?</h2>
          <p className="opacity-80 mt-1">List a new space or explore studios for your next production.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/add-studio" className="btn btn-primary gap-2"><PlusCircle size={17} /> Add Studio</Link>
          <Link href="/studios" className="btn btn-outline text-white border-white/50">Explore</Link>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <PrivateRoute>
      <Dashboard />
    </PrivateRoute>
  );
}
