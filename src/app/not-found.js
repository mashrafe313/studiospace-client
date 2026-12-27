import Link from "next/link";
import { Aperture, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <div className="flex justify-center mb-6">
        <span className="bg-primary/10 text-primary rounded-full p-6">
          <Aperture size={64} />
        </span>
      </div>
      <p className="text-7xl font-bold font-display text-primary">404</p>
      <h1 className="text-3xl font-bold mt-3">This set doesn&apos;t exist</h1>
      <p className="opacity-70 mt-3 leading-relaxed">
        The page you&apos;re looking for may have moved, or the shoot wrapped early.
        Let&apos;s get you back to spaces that are ready to book.
      </p>
      <Link href="/" className="btn btn-primary mt-8 gap-2">
        <Home size={18} /> Return to Home
      </Link>
    </div>
  );
}
