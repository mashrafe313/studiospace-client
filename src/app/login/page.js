"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Aperture, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/>
    </svg>
  );
}

function LoginForm() {
  const { login, loginWithGoogle } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/";
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    try {
      await login({ email: form.get("email"), password: form.get("password") });
      toast.success("Welcome back to StudioSpace!");
      router.push(from);
    } catch (err) {
      setFormError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    try {
      const u = await loginWithGoogle();
      if (u) {
        toast.success("Signed in with Google");
        router.push(from);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="card bg-base-100 border border-base-300 shadow-lg p-8">
        <div className="text-center mb-6">
          <span className="inline-flex bg-primary text-primary-content rounded-2xl p-3">
            <Aperture size={28} />
          </span>
          <h1 className="text-3xl font-bold mt-4">Login</h1>
          <p className="opacity-70 mt-1 text-sm">Welcome back, creator.</p>
        </div>

        {formError && (
          <div role="alert" className="alert alert-error mb-4 text-sm"><span>{formError}</span></div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="form-control">
            <span className="label-text font-medium mb-1">Email</span>
            <input name="email" type="email" required placeholder="you@example.com" className="input input-bordered w-full" />
          </label>
          <label className="form-control">
            <span className="label-text font-medium mb-1">Password</span>
            <span className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="Your password"
                className="input input-bordered w-full pr-11"
              />
              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
          <div className="text-right">
            <button
              type="button"
              className="link link-primary text-sm"
              onClick={() => toast.info("Password reset is disabled for this demo — use the examiner account from the README.")}
            >
              Forgot Password?
            </button>
          </div>
          <button type="submit" disabled={submitting} className="btn btn-primary w-full">
            {submitting ? <span className="loading loading-spinner loading-sm" /> : "Login"}
          </button>
        </form>

        <div className="divider">OR</div>
        <button onClick={handleGoogle} className="btn btn-outline w-full gap-2">
          <GoogleIcon /> Continue with Google
        </button>

        <p className="text-center text-sm mt-6">
          New to StudioSpace?{" "}
          <Link href="/register" className="link link-primary font-medium">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center"><span className="loading loading-spinner loading-lg text-primary" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
