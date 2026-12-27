"use client";

import Link from "next/link";
import { useState } from "react";
import { Aperture } from "lucide-react";
import { toast } from "sonner";

function XLogo({ size = 18 }) {
  // Current X logo (not the old Twitter bird)
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="X">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}


function FacebookIcon() {
  return (<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-label="Facebook"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5z"/></svg>);
}
function InstagramIcon() {
  return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-label="Instagram"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>);
}
function YoutubeIcon() {
  return (<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-label="YouTube"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.5.4 7.8.4 7.8.4s6.3 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12z"/></svg>);
}

export default function Footer() {
  const [email, setEmail] = useState("");

  const subscribe = (e) => {
    e.preventDefault();
    if (!email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("You're on the list — studio drops coming your way!");
    setEmail("");
  };

  return (
    <footer className="bg-neutral text-neutral-content mt-20">
      <div className="max-w-7xl mx-auto px-4 py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 text-xl font-bold font-display">
            <span className="bg-primary text-primary-content rounded-xl p-1.5">
              <Aperture size={22} />
            </span>
            Studio<span className="text-primary -ml-2">Space</span>
          </Link>
          <p className="mt-4 text-sm opacity-80 leading-relaxed">
            The peer-to-peer marketplace where creators book inspiring studios by the
            hour — and hosts turn empty rooms into income.
          </p>
          <div className="flex gap-3 mt-5">
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="StudioSpace on X" className="btn btn-ghost btn-circle btn-sm"><XLogo /></a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="btn btn-ghost btn-circle btn-sm"><FacebookIcon /></a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="btn btn-ghost btn-circle btn-sm"><InstagramIcon /></a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube" className="btn btn-ghost btn-circle btn-sm"><YoutubeIcon /></a>
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-4">Quick Links</h3>
          <ul className="space-y-2 text-sm opacity-90">
            <li><Link href="/" className="hover:text-primary">Home</Link></li>
            <li><Link href="/studios" className="hover:text-primary">Explore Studios</Link></li>
            <li><Link href="/how-it-works" className="hover:text-primary">How It Works</Link></li>
            <li><Link href="/about" className="hover:text-primary">About Us</Link></li>
            <li><Link href="/add-studio" className="hover:text-primary">Host Your Space</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold mb-4">Popular Categories</h3>
          <ul className="space-y-2 text-sm opacity-90">
            {["Photo Studio", "Film Stage", "Podcast Lounge", "Music Suite", "Workshop"].map((c) => (
              <li key={c}>
                <Link href={`/studios?category=${encodeURIComponent(c)}`} className="hover:text-primary">
                  {c}s
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold mb-4">Creator Newsletter</h3>
          <p className="text-sm opacity-80 mb-3">
            New studios, host tips and creator deals — once a week, no spam.
          </p>
          <form onSubmit={subscribe} className="join w-full">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input input-bordered join-item w-full text-base-content"
            />
            <button type="submit" className="btn btn-primary join-item">Join</button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-5 text-sm opacity-70 flex flex-col sm:flex-row justify-between gap-2">
          <p>© {new Date().getFullYear()} StudioSpace. All rights reserved.</p>
          <p>Terms of Service · Privacy Policy · Host Guarantee</p>
        </div>
      </div>
    </footer>
  );
}
