"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { ArrowLeft, Check, Heart, MapPin, ShieldCheck, Star, Users } from "lucide-react";
import { toast } from "sonner";
import BookingModal from "@/components/BookingModal";
import { PageSpinner } from "@/components/Skeletons";
import { fetchStudio, api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const sampleReviews = [
  { name: "Rafiul Hasan", role: "Fashion photographer", text: "Light was perfect all afternoon and the host had every stand ready before we arrived. Booking again next month.", rating: 5 },
  { name: "Nusrat Jahan", role: "Podcast host", text: "Clean, quiet and the gear just worked. Our episode sounded noticeably better than our home setup.", rating: 5 },
  { name: "Tanvir Ahmed", role: "Indie filmmaker", text: "Great value for the size. Load-in was easy and the deposit came back the same evening.", rating: 4 },
];

export default function StudioDetailsPage({ params }) {
  const { id } = use(params);
  const { user } = useAuth();
  const [studio, setStudio] = useState(undefined);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchStudio(id).then(setStudio);
  }, [id]);

  useEffect(() => {
    if (user) {
      api.get("/api/wishlist")
        .then((r) => setSaved((r.data || []).includes(id)))
        .catch(() => {});
    }
  }, [user, id]);

  if (studio === undefined) return <PageSpinner label="Loading studio…" />;

  if (!studio) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Studio not found</h1>
        <p className="opacity-70 mt-3">This listing may have been removed by its host.</p>
        <Link href="/studios" className="btn btn-primary mt-8">Explore other studios</Link>
      </div>
    );
  }

  const gallery = studio.gallery?.length ? studio.gallery : [studio.image];

  const toggleWishlist = async () => {
    if (!user) {
      toast.error("Please log in to save studios to your wishlist");
      return;
    }
    try {
      const res = await api.post("/api/wishlist", { studioId: studio._id });
      setSaved(res.data.saved);
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <Link href="/studios" className="btn btn-ghost btn-sm gap-2 mb-4">
        <ArrowLeft size={16} /> Back to studios
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="badge badge-primary">{studio.category}</span>
          <h1 className="text-3xl md:text-4xl font-bold mt-2">{studio.title}</h1>
          <p className="flex flex-wrap items-center gap-3 mt-2 opacity-80">
            <span className="flex items-center gap-1">
              <Star size={16} className="fill-amber-400 text-amber-400" />
              {Number(studio.rating || 5).toFixed(1)} ({studio.reviewsCount || 0} reviews)
            </span>
            <span className="flex items-center gap-1"><MapPin size={16} /> {studio.location}</span>
            <span className="flex items-center gap-1"><Users size={16} /> Up to {studio.maxCapacity} people</span>
          </p>
        </div>
        <button onClick={toggleWishlist} className="btn btn-outline gap-2">
          <Heart size={17} className={saved ? "fill-red-500 text-red-500" : ""} />
          {saved ? "Saved" : "Save"}
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3 mt-8">
        <div className="lg:col-span-2 space-y-10">
          <Swiper
            modules={[Navigation, Pagination]}
            navigation
            pagination={{ clickable: true }}
            className="rounded-3xl overflow-hidden h-[420px]"
          >
            {gallery.map((src, i) => (
              <SwiperSlide key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`${studio.title} — photo ${i + 1}`} className="h-full w-full object-cover" />
              </SwiperSlide>
            ))}
          </Swiper>

          <section>
            <h2 className="text-2xl font-bold mb-3">About this space</h2>
            <p className="leading-relaxed opacity-85">{studio.overview}</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Amenities</h2>
            <ul className="grid sm:grid-cols-2 gap-3">
              {(studio.amenities || []).map((a) => (
                <li key={a} className="flex items-center gap-2 bg-base-200 rounded-xl px-4 py-3">
                  <Check size={17} className="text-success shrink-0" /> {a}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Hosted by</h2>
            <div className="flex items-center gap-4 bg-base-200 rounded-2xl p-5">
              <div className="avatar">
                <div className="w-16 rounded-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://i.pravatar.cc/150?u=${encodeURIComponent(studio.ownerEmail || studio.title)}`}
                    alt={studio.ownerName || "Host"}
                  />
                </div>
              </div>
              <div>
                <p className="font-semibold text-lg flex items-center gap-2">
                  {studio.ownerName || "StudioSpace Host"}
                  <ShieldCheck size={18} className="text-primary" />
                </p>
                <p className="text-sm opacity-70">Verified host · Typically responds within an hour</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Creator reviews</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {sampleReviews.map((r) => (
                <article key={r.name} className="card bg-base-100 border border-base-300 p-5">
                  <div className="flex gap-0.5 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={15} className={i < r.rating ? "fill-amber-400 text-amber-400" : "opacity-30"} />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed opacity-85">“{r.text}”</p>
                  <p className="font-semibold mt-4 text-sm">{r.name}</p>
                  <p className="text-xs opacity-60">{r.role}</p>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 h-fit">
          <div className="card bg-base-100 border border-base-300 shadow-lg p-6">
            <p>
              <span className="text-3xl font-bold text-primary">${studio.hourlyRate}</span>
              <span className="opacity-70"> / hour</span>
            </p>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex justify-between"><span className="opacity-70">Security deposit</span><span className="font-medium">${studio.securityDeposit}</span></li>
              <li className="flex justify-between"><span className="opacity-70">Max capacity</span><span className="font-medium">{studio.maxCapacity} people</span></li>
              <li className="flex justify-between"><span className="opacity-70">Location</span><span className="font-medium text-right">{studio.location}</span></li>
              <li className="flex justify-between"><span className="opacity-70">Cancellation</span><span className="font-medium">Free while pending</span></li>
            </ul>
            <button onClick={() => setBookingOpen(true)} className="btn btn-primary btn-lg w-full mt-6">
              Book Workspace Now
            </button>
            <p className="text-xs text-center opacity-60 mt-3">
              No charge yet — the host confirms your request first.
            </p>
          </div>
        </aside>
      </div>

      <BookingModal studio={studio} open={bookingOpen} onClose={() => setBookingOpen(false)} />
    </div>
  );
}
