"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Scale, AlertCircle } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
        setLoading(false);
        return;
      }
      router.push("/onboarding");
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
            Create Your Student Account
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Next, you will configure your degree, university, and semester.
          </p>

          {error && (
            <div className="mt-4 flex items-center justify-between gap-2 border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </span>
              {error.toLowerCase().includes("already exists") && (
                <Link href="/login" className="shrink-0 font-semibold underline">
                  Sign in &rarr;
                </Link>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                Full Name
              </label>
              <input
                required
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#0B192C] focus:outline-none"
                placeholder="Aarav Sharma"
              />
            </div>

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
                placeholder="aarav@example.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#0B192C] focus:outline-none"
                placeholder="+91 98765 43210"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
                Password (min. 8 characters)
              </label>
              <input
                required
                minLength={8}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full border border-[#D8D2C5] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:border-[#0B192C] focus:outline-none"
                placeholder="Create a strong password"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full bg-[#0B192C] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132844] disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Continue to Academic Setup"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#6B7280]">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-[#0B192C] underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
