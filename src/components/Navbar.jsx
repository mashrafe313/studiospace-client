"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Aperture, LayoutDashboard, LogOut, Menu, Moon, PlusCircle, CalendarCheck, Building2, Sun, UserPen, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const links = [
  { href: "/", label: "Home" },
  { href: "/studios", label: "Explore Studios" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About Us" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [theme, setTheme] = useState("light");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Challenge 3 — theme customization (light / dark across the whole system)
  useEffect(() => {
    const saved = localStorage.getItem("ss-theme") || "light";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("ss-theme", next);
    document.documentElement.setAttribute("data-theme", next);
  };

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out. See you soon!");
    router.push("/");
  };

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 bg-base-100/90 backdrop-blur border-b border-base-300">
      <div className="navbar max-w-7xl mx-auto px-4">
        <div className="navbar-start">
          <button
            className="btn btn-ghost lg:hidden"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Link href="/" className="flex items-center gap-2 text-xl font-bold font-display">
            <span className="bg-primary text-primary-content rounded-xl p-1.5">
              <Aperture size={22} />
            </span>
            Studio<span className="text-primary -ml-2">Space</span>
          </Link>
        </div>

        <nav className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal px-1 gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={isActive(l.href) ? "text-primary font-semibold" : ""}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar-end gap-2">
          <button
            onClick={toggleTheme}
            className="btn btn-ghost btn-circle"
            aria-label="Toggle dark mode"
            title="Toggle theme"
          >
            {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {loading ? (
            <span className="loading loading-spinner loading-sm" />
          ) : user ? (
            <div className="dropdown dropdown-end">
              <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar" title={user.name}>
                <div className="w-10 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={user.image || `https://i.pravatar.cc/150?u=${encodeURIComponent(user.email)}`}
                    alt={user.name || "Profile"}
                  />
                </div>
              </div>
              <ul tabIndex={0} className="menu dropdown-content bg-base-100 rounded-box z-50 mt-3 w-60 p-2 shadow-lg border border-base-300">
                <li className="menu-title">
                  <span className="text-base-content">{user.name}</span>
                  <span className="text-xs font-normal opacity-60">{user.email}</span>
                </li>
                <li><Link href="/dashboard"><LayoutDashboard size={16} /> Dashboard</Link></li>
                <li><Link href="/dashboard/profile"><UserPen size={16} /> Update Profile</Link></li>
                <li><Link href="/add-studio"><PlusCircle size={16} /> Add New Studio</Link></li>
                <li><Link href="/my-listings"><Building2 size={16} /> My Studio Listings</Link></li>
                <li><Link href="/my-bookings"><CalendarCheck size={16} /> My Bookings</Link></li>
                <li>
                  <button onClick={handleLogout} className="text-error">
                    <LogOut size={16} /> Logout
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost hidden sm:inline-flex">Login</Link>
              <Link href="/register" className="btn btn-primary">Register</Link>
            </>
          )}
        </div>
      </div>

      {mobileOpen && (
        <nav className="lg:hidden border-t border-base-300 px-4 py-2">
          <ul className="menu w-full">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className={isActive(l.href) ? "text-primary font-semibold" : ""}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            {!user && (
              <li><Link href="/login" onClick={() => setMobileOpen(false)}>Login</Link></li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
