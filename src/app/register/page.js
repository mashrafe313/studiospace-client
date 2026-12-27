"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Aperture, Check, Eye, EyeOff, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const { register, loginWithGoogle } = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const rules = [
    { label: "At least 6 characters", ok: password.length >= 6 },
    { label: "One uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "One lowercase letter", ok: /[a-z]/.test(password) },
  ];
  const passwordValid = rules.every((r) => r.ok);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!passwordValid) {
      setFormError("Password must have an uppercase letter, a lowercase letter and at least 6 characters.");
      return;
    }
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    try {
      await register({
        name: form.get("name"),
        email: form.get("email"),
        photo: form.get("photo"),
        password,
      });
      toast.success("Account created — please log in.");
      router.push("/login");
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
        router.push("/");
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
          <h1 className="text-3xl font-bold mt-4">Register</h1>
          <p className="opacity-70 mt-1 text-sm">Join StudioSpace as a creator or host.</p>
        </div>

        {formError && (
          <div role="alert" className="alert alert-error mb-4 text-sm"><span>{formError}</span></div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="form-control">
            <span className="label-text font-medium mb-1">Name</span>
            <input name="name" required placeholder="Your full name" className="input input-bordered w-full" />
          </label>
          <label className="form-control">
            <span className="label-text font-medium mb-1">Email</span>
            <input name="email" type="email" required placeholder="you@example.com" className="input input-bordered w-full" />
          </label>
          <label className="form-control">
            <span className="label-text font-medium mb-1">Photo URL</span>
            <input name="photo" type="url" placeholder="https://…/your-photo.jpg" className="input input-bordered w-full" />
          </label>
          <label className="form-control">
            <span className="label-text font-medium mb-1">Password</span>
            <span className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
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
          <ul className="text-sm space-y-1">
            {rules.map((r) => (
              <li key={r.label} className={`flex items-center gap-2 ${r.ok ? "text-success" : "opacity-60"}`}>
                {r.ok ? <Check size={15} /> : <X size={15} />} {r.label}
              </li>
            ))}
          </ul>
          <button type="submit" disabled={submitting} className="btn btn-primary w-full">
            {submitting ? <span className="loading loading-spinner loading-sm" /> : "Register"}
          </button>
        </form>

        <div className="divider">OR</div>
        <button onClick={handleGoogle} className="btn btn-outline w-full">
          Continue with Google
        </button>

        <p className="text-center text-sm mt-6">
          Already have an account?{" "}
          <Link href="/login" className="link link-primary font-medium">Login</Link>
        </p>
      </div>
    </div>
  );
}
