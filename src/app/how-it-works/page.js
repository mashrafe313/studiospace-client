import Link from "next/link";
import { ArrowRight, CalendarClock, CreditCard, Search, Sparkles } from "lucide-react";

export const metadata = { title: "How It Works — StudioSpace" };

const steps = [
  {
    icon: Search, title: "1. Discover Spaces",
    text: "Browse photo studios, film stages, podcast lounges, music suites and workshops. Filter by category, search by area, and compare hourly rates, ratings and capacity at a glance.",
  },
  {
    icon: CalendarClock, title: "2. Select Shoot Hours",
    text: "Open a studio to see its gallery, amenities and host, then pick your date and hours. Confirmed bookings are checked automatically, so your slot can never clash with another production.",
  },
  {
    icon: CreditCard, title: "3. Book Instantly",
    text: "Send your booking request in seconds. You'll see the exact total and refundable deposit before you confirm, and you can cancel free of charge while the request is still pending.",
  },
  {
    icon: Sparkles, title: "4. Create & Produce",
    text: "Arrive, plug in and shoot. Your host handles access and setup, and StudioSpace support is on call throughout your session.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <p className="badge badge-primary badge-lg">How It Works</p>
      <h1 className="text-4xl md:text-5xl font-bold mt-4">From browsing to booked in minutes</h1>
      <p className="text-lg opacity-80 mt-5 leading-relaxed">
        Whether you need a podcast lounge for an afternoon or a sound stage for a
        commercial, the flow is the same — and hosts follow an equally simple path
        to list a space and welcome their first guest.
      </p>

      <div className="space-y-5 mt-12">
        {steps.map(({ icon: Icon, title, text }) => (
          <article key={title} className="card bg-base-100 border border-base-300 p-6 md:p-8 flex flex-col sm:flex-row gap-5">
            <span className="bg-primary text-primary-content rounded-2xl p-4 h-fit w-fit"><Icon size={28} /></span>
            <div>
              <h2 className="text-2xl font-bold">{title}</h2>
              <p className="opacity-80 mt-2 leading-relaxed">{text}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2 mt-12">
        <div className="card bg-neutral text-neutral-content p-8">
          <h2 className="text-2xl font-bold">For creators</h2>
          <p className="opacity-80 mt-2">Find a space that fits your production and budget.</p>
          <Link href="/studios" className="btn btn-primary mt-5 w-fit gap-2">Explore Studios <ArrowRight size={16} /></Link>
        </div>
        <div className="card bg-base-200 border border-base-300 p-8">
          <h2 className="text-2xl font-bold">For hosts</h2>
          <p className="opacity-80 mt-2">List your studio, set your rate, and earn from empty hours.</p>
          <Link href="/add-studio" className="btn btn-outline btn-primary mt-5 w-fit gap-2">Host Your Space <ArrowRight size={16} /></Link>
        </div>
      </div>
    </div>
  );
}
