"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";

export default function ErrorPage({ reset }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <span className="inline-flex bg-error/10 text-error rounded-full p-5">
        <TriangleAlert size={48} />
      </span>
      <h1 className="text-3xl font-bold mt-6">Something went wrong on set</h1>
      <p className="opacity-70 mt-3">
        An unexpected error interrupted this page. Try again, or head back home.
      </p>
      <div className="flex justify-center gap-3 mt-8">
        <button onClick={() => reset()} className="btn btn-primary">Try again</button>
        <Link href="/" className="btn btn-outline">Return to Home</Link>
      </div>
    </div>
  );
}
