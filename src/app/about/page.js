import Link from "next/link";
import { ArrowRight, Camera, HeartHandshake, Lightbulb } from "lucide-react";

export const metadata = { title: "About Us — StudioSpace" };

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <p className="badge badge-primary badge-lg">About StudioSpace</p>
      <h1 className="text-4xl md:text-5xl font-bold mt-4 leading-tight">
        Great work needs a great room. We help creators find one.
      </h1>
      <p className="text-lg opacity-80 mt-6 leading-relaxed">
        StudioSpace started with a simple frustration: Dhaka is full of beautiful
        photo studios, podcast lounges and rehearsal rooms sitting empty between
        shoots, while independent creators scramble to find an affordable space for
        a few hours. We built the marketplace that connects the two — hosts list
        their spaces with transparent hourly pricing, and creators discover,
        inspect availability and book in minutes.
      </p>
      <p className="opacity-80 mt-4 leading-relaxed">
        Today, photographers, filmmakers, podcasters and musicians use StudioSpace
        to book everything from a two-person voiceover booth to a full cinema sound
        stage, and hosts earn from rooms that would otherwise sit dark.
      </p>

      <div className="grid gap-6 md:grid-cols-3 mt-12">
        {[
          { icon: Camera, title: "Built for creators", text: "Every feature — hourly booking, gear lists, capacity filters — is designed around how productions actually work." },
          { icon: HeartHandshake, title: "Hosts first, too", text: "Clear deposits, verified guests and 24/7 support mean listing your space feels safe, not stressful." },
          { icon: Lightbulb, title: "Transparent pricing", text: "The hourly rate you see is the rate you pay. No surprise fees at the studio door." },
        ].map(({ icon: Icon, title, text }) => (
          <article key={title} className="card bg-base-100 border border-base-300 p-6">
            <span className="bg-primary/10 text-primary rounded-2xl p-3 w-fit"><Icon size={26} /></span>
            <h2 className="font-semibold text-lg mt-4">{title}</h2>
            <p className="text-sm opacity-70 mt-2 leading-relaxed">{text}</p>
          </article>
        ))}
      </div>

      <div className="text-center mt-14">
        <h2 className="text-3xl font-bold">Your next shoot deserves a better set</h2>
        <Link href="/studios" className="btn btn-primary btn-lg mt-6 gap-2">
          Explore Studios <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}
