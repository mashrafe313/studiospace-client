"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";
import {
  ArrowRight, BadgeCheck, CalendarClock, Camera, Clapperboard, CreditCard,
  Headphones, Mic, Music, Palette, Search, ShieldCheck, Sparkles, Star,
} from "lucide-react";
import StudioCard from "@/components/StudioCard";
import { StudioGridSkeleton } from "@/components/Skeletons";
import { fetchStudios, api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const slides = [
  {
    image: "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=1800&auto=format&fit=crop",
    headline: "Shoot your next film in a real sound stage",
    sub: "Book cinema stages, cyc walls and LED volumes by the hour — transparent pricing, instant requests.",
  },
  {
    image: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=1800&auto=format&fit=crop",
    headline: "Podcast lounges that sound as good as they look",
    sub: "Broadcast microphones, multi-cam recording and acoustic treatment, ready when you walk in.",
  },
  {
    image: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=1800&auto=format&fit=crop",
    headline: "Record, mix and master in pro music suites",
    sub: "From vocal booths to grand pianos — find the room your next track deserves.",
  },
];

const categories = [
  { name: "Photo Studio", label: "Photo Studios", icon: Camera, blurb: "Cyc walls & daylight lofts" },
  { name: "Film Stage", label: "Sound Stages", icon: Clapperboard, blurb: "Stages & LED volumes" },
  { name: "Podcast Lounge", label: "Podcast Rooms", icon: Mic, blurb: "Broadcast-ready lounges" },
  { name: "Music Suite", label: "Music Suites", icon: Music, blurb: "Studios & rehearsal rooms" },
  { name: "Workshop", label: "Art Workshops", icon: Palette, blurb: "Classes & craft spaces" },
];

const steps = [
  { icon: Search, title: "Discover Spaces", text: "Browse verified studios near you and filter by category, price and capacity." },
  { icon: CalendarClock, title: "Select Shoot Hours", text: "Pick your date and hours. We check confirmed bookings so slots never clash." },
  { icon: CreditCard, title: "Book Instantly", text: "Send your request in seconds with clear hourly pricing and deposit terms." },
  { icon: Sparkles, title: "Create & Produce", text: "Walk in, plug in and make something great. Hosts handle the setup." },
];

export default function HomePage() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState(null);
  const [savedIds, setSavedIds] = useState([]);

  useEffect(() => {
    // Featured Studios: top-rated spaces fetched dynamically from MongoDB (limit 6)
    fetchStudios({ limit: 6, sort: "rating" }).then(setFeatured);
  }, []);

  useEffect(() => {
    if (user) api.get("/api/wishlist").then((r) => setSavedIds(r.data || [])).catch(() => {});
  }, [user]);

  const onToggleSaved = (id, saved) =>
    setSavedIds((prev) => (saved ? [...prev, id] : prev.filter((x) => x !== id)));

  return (
    <div>
      {/* Hero slider */}
      <section className="relative">
        <Swiper
          modules={[Autoplay, EffectFade, Pagination]}
          effect="fade"
          autoplay={{ delay: 4500, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          loop
          className="hero-swiper h-[540px]"
        >
          {slides.map((slide) => (
            <SwiperSlide key={slide.headline}>
              <div className="relative h-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={slide.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/50 to-black/20" />
                <div className="relative max-w-7xl mx-auto px-4 h-full flex flex-col justify-center text-white">
                  <p className="badge badge-primary badge-lg mb-4">Peer-to-peer studio sharing</p>
                  <h1 className="text-4xl md:text-6xl font-bold max-w-2xl leading-tight">{slide.headline}</h1>
                  <p className="mt-4 max-w-xl text-lg text-white/85">{slide.sub}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href="/studios" className="btn btn-primary btn-lg gap-2">
                      Explore Studios <ArrowRight size={18} />
                    </Link>
                    <Link href="/add-studio" className="btn btn-outline btn-lg text-white border-white/60 hover:bg-white hover:text-black">
                      Host Your Space
                    </Link>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* Featured studios (dynamic) */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold">Featured Studios</h2>
            <p className="opacity-70 mt-2">Top-rated spaces creators keep coming back to.</p>
          </div>
          <Link href="/studios" className="btn btn-outline btn-primary gap-2">
            View all studios <ArrowRight size={16} />
          </Link>
        </div>
        {featured === null ? (
          <StudioGridSkeleton />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((studio) => (
              <StudioCard
                key={studio._id}
                studio={studio}
                saved={savedIds.includes(studio._id)}
                onToggleSaved={onToggleSaved}
              />
            ))}
          </div>
        )}
      </section>

      {/* Browse by category */}
      <section className="bg-base-200 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center">Browse by Studio Category</h2>
          <p className="opacity-70 text-center mt-2 mb-10">Tap a category to see matching spaces, pre-filtered for you.</p>
          <div className="grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {categories.map(({ name, label, icon: Icon, blurb }) => (
              <Link
                key={name}
                href={`/studios?category=${encodeURIComponent(name)}`}
                className="card bg-base-100 border border-base-300 p-6 text-center hover:border-primary hover:-translate-y-1 transition"
              >
                <span className="mx-auto bg-primary/10 text-primary rounded-2xl p-4 w-fit">
                  <Icon size={30} />
                </span>
                <span className="font-semibold mt-4">{label}</span>
                <span className="text-sm opacity-60 mt-1">{blurb}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How booking works */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl md:text-4xl font-bold text-center">How Booking Works</h2>
        <p className="opacity-70 text-center mt-2 mb-12">From idea to shoot day in four simple steps.</p>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="card bg-base-100 border border-base-300 p-6">
              <div className="flex items-center justify-between">
                <span className="bg-primary text-primary-content rounded-2xl p-3"><Icon size={24} /></span>
                <span className="text-5xl font-bold opacity-10 font-display">{i + 1}</span>
              </div>
              <h3 className="font-semibold text-lg mt-5">{title}</h3>
              <p className="text-sm opacity-70 mt-2 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Host guarantee & creator support */}
      <section className="bg-neutral text-neutral-content py-16">
        <div className="max-w-7xl mx-auto px-4 grid gap-10 lg:grid-cols-2 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold">Host Guarantee & Creator Support</h2>
            <p className="opacity-80 mt-4 leading-relaxed">
              Every booking is backed by verified profiles, clear deposit terms and a
              support team that actually knows what a call sheet is. Host with confidence,
              create without worry.
            </p>
            <div className="flex gap-8 mt-8">
              <div><p className="text-3xl font-bold text-primary">1,200+</p><p className="text-sm opacity-70">Studios listed</p></div>
              <div><p className="text-3xl font-bold text-primary">48k</p><p className="text-sm opacity-70">Hours booked</p></div>
              <div><p className="text-3xl font-bold text-primary flex items-center gap-1">4.9 <Star size={20} className="fill-amber-400 text-amber-400" /></p><p className="text-sm opacity-70">Average rating</p></div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: ShieldCheck, title: "Liability protection", text: "Coverage on every confirmed booking for hosts and guests." },
              { icon: BadgeCheck, title: "Verified profiles", text: "Hosts and creators verify their identity before booking." },
              { icon: Camera, title: "Equipment safety", text: "Deposits and check-in photos keep gear protected." },
              { icon: Headphones, title: "24/7 host support", text: "Real humans on call during every shoot, day or night." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <Icon size={26} className="text-primary" />
                <h3 className="font-semibold mt-3">{title}</h3>
                <p className="text-sm opacity-75 mt-1 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-3xl md:text-4xl font-bold">Have a space creators would love?</h2>
        <p className="opacity-70 mt-3 max-w-xl mx-auto">
          List your studio in minutes, set your own hourly rate and welcome your first booking this week.
        </p>
        <Link href="/add-studio" className="btn btn-primary btn-lg mt-8 gap-2">
          List Your Studio <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
}
