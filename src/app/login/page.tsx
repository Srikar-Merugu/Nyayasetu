"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Scale, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }

      if (data.user.role === "ADMIN" || data.user.role === "FACULTY") {
        router.push("/admin");
      } else if (!data.user.onboardingCompleted) {
        router.push("/onboarding");
      } else {
        router.push("/app");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#FAF9F6] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#0B192C] text-[#C2A373]">
            <Scale className="h-5 w-5" />
          </div>
          <span className="font-serif text-2xl font-bold text-[#0B192C]">
            NyayaSetu
          </span>
        </Link>

        <div className="mt-8 border border-[#D8D2C5] bg-white p-8 shadow-sm">
          <h1 className="font-serif text-2xl font-bold text-[#0B192C]">
            Sign in to Your Workspace
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Access your degree subjects, AI Law Professor, and study planner.
          </p>

          {error && (
            <div className="mt-4 flex items-center gap-2 border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                Email Address
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#0B192C] focus:outline-none"
                placeholder="student@nyayasetu.in"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                Password
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#0B192C] focus:outline-none"
                placeholder="••••••••"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full bg-[#0B192C] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132844] disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#6B7280]">
            New to NyayaSetu?{" "}
            <Link href="/signup" className="font-semibold text-[#0B192C] underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
