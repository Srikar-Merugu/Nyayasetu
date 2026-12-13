import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Settings, ShieldCheck } from "lucide-react";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b border-[#E2DFD7] pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
          <Settings className="h-4 w-4" /> Account &amp; Privacy
        </div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">
          Settings
        </h1>
      </div>

      <div className="border border-[#D8D2C5] bg-white p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-[#0B192C]">
          Academic Profile
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 text-sm">
          <div><strong className="text-[#0B192C]">Full Name:</strong> {user.fullName}</div>
          <div><strong className="text-[#0B192C]">Email:</strong> {user.email}</div>
          <div><strong className="text-[#0B192C]">Degree:</strong> {user.profile?.programme?.name || "Not set"}</div>
          <div><strong className="text-[#0B192C]">University:</strong> {user.profile?.university?.name || "Not set"}</div>
          <div><strong className="text-[#0B192C]">Semester:</strong> {user.profile?.semester?.label || "Not set"}</div>
          <div><strong className="text-[#0B192C]">Language:</strong> {user.profile?.preferredLanguage || "en"}</div>
        </div>
        <div className="pt-2">
          <Link
            href="/onboarding"
            className="inline-block bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132844]"
          >
            Edit Academic Profile
          </Link>
        </div>
      </div>

      <div className="border border-[#D8D2C5] bg-[#F3F0E8] p-6 text-sm text-[#374151]">
        <div className="flex items-center gap-2 font-semibold text-[#0B192C]">
          <ShieldCheck className="h-4 w-4 text-[#8C6D3F]" />
          DPDP Act Data &amp; Privacy Controls
        </div>
        <p className="mt-2 text-xs leading-relaxed">
          Your personal notes, bookmarks, exam attempts, and AI chat sessions
          are strictly isolated to your authenticated user ID. No personal data
          is shared with third parties.
        </p>
      </div>
    </div>
  );
}
