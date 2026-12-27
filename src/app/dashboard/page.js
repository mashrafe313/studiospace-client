"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Building2, CalendarCheck, Heart, PlusCircle } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ listings: "–", bookings: "–", saved: "–" });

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
  }, [user]);

  const cards = [
    { icon: Building2, label: "My studio listings", value: stats.listings, href: "/my-listings" },
    { icon: CalendarCheck, label: "My bookings", value: stats.bookings, href: "/my-bookings" },
    { icon: Heart, label: "Saved studios", value: stats.saved, href: "/studios" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-bold">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
      <p className="opacity-70 mt-2">Here&apos;s what&apos;s happening in your StudioSpace.</p>

      <div className="grid gap-6 md:grid-cols-3 mt-10">
        {cards.map(({ icon: Icon, label, value, href }) => (
          <Link key={label} href={href} className="card bg-base-100 border border-base-300 shadow p-6 hover:border-primary transition">
            <span className="bg-primary/10 text-primary rounded-2xl p-3 w-fit"><Icon size={26} /></span>
            <p className="text-4xl font-bold mt-4">{value}</p>
            <p className="opacity-70 mt-1">{label}</p>
          </Link>
        ))}
      </div>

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
