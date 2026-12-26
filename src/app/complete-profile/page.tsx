"use client";

import { useSession } from "next-auth/react";
import { logoutBrowserSession } from "@/lib/browser-logout";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Phone, Sparkles, UserRound } from "lucide-react";
import { validateMobile } from "@/lib/phone-validation";

const countryOptions = [
  { label: "Somalia", code: "+252", iso: "so" },
  { label: "Kenya", code: "+254", iso: "ke" },
  { label: "Ethiopia", code: "+251", iso: "et" },
  { label: "United States", code: "+1", iso: "us" },
  { label: "United Kingdom", code: "+44", iso: "gb" },
  { label: "UAE", code: "+971", iso: "ae" },
];

export default function CompleteProfilePage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [fullname, setFullname] = useState(session?.user?.fullname ?? "");
  const [countryCode, setCountryCode] = useState("+252");
  const [mobile, setMobile] = useState("");
  const [prefixOpen, setPrefixOpen] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const selectedCountry = countryOptions.find((country) => country.code === countryCode) ?? countryOptions[0];
  const mobileValidation = validateMobile(countryCode, mobile);
  const showMobileError = Boolean(mobile) && !mobileValidation.ok;
  const validation = useMemo(() => {
    if (fullname.trim().length < 3) return "Full name must be at least 3 characters.";
    const mobileValidation = validateMobile(countryCode, mobile);
    if (!mobileValidation.ok) return mobileValidation.error;
    return "";
  }, [countryCode, fullname, mobile]);

  if (status === "loading") {
    return <div className="flex min-h-[calc(100vh-56px)] items-center justify-center bg-[#f8faff] text-sm font-bold text-slate-500">Loading...</div>;
  }

  if (!session) {
    router.replace("/login");
    return null;
  }

  const activeSession = session;

  async function saveProfile() {
    setError("");
    if (validation) {
      setError(validation);
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/auth/complete-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullname, countryCode, mobile }),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        setError(payload.error ?? "Failed to complete profile.");
        return;
      }

      await update();
      const role = activeSession.user.role;
      router.replace(role === "admin" ? "/dashboard/admin" : role === "teacher" ? "/dashboard/teacher" : role === "blogger" ? "/dashboard/blogger" : "/dashboard/student");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-56px)] items-center justify-center bg-[#f8faff] px-4 py-6">
      <section className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/70">
        <div className="bg-slate-950 px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-200">Sarmad Profile</p>
              <h1 className="text-xl font-black">Complete your profile</h1>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <p className="text-sm leading-6 text-slate-600">
            Add your full name and mobile number to continue with your Sarmad account.
          </p>
          {error && <div className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-600">{error}</div>}

          <div>
            <label className="text-xs font-black uppercase tracking-wide text-slate-500">Full name</label>
            <div className="relative mt-1">
              <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={fullname}
                onChange={(event) => setFullname(event.target.value)}
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
                placeholder="Your full name"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-black uppercase tracking-wide text-slate-500">Mobile</label>
            <div className="mt-1 grid grid-cols-[120px_minmax(0,1fr)] gap-2">
              <div
                className="relative"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setPrefixOpen(false);
                }}
              >
                <button
                  type="button"
                  onClick={() => setPrefixOpen((current) => !current)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-3 text-sm font-bold outline-none transition hover:bg-slate-50 focus:border-blue-500"
                >
                  <span className="flex items-center gap-2">
                    <FlagImage iso={selectedCountry.iso} label={selectedCountry.label} />
                    {selectedCountry.code}
                  </span>
                  <ChevronDown className={`h-4 w-4 text-slate-400 transition ${prefixOpen ? "rotate-180" : ""}`} />
                </button>
                {prefixOpen && (
                  <div className="absolute left-0 top-[calc(100%+0.25rem)] z-20 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
                    {countryOptions.map((country) => (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() => {
                          setCountryCode(country.code);
                          setPrefixOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <FlagImage iso={country.iso} label={country.label} />
                        {country.code}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="relative">
                <Phone className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${showMobileError ? "text-red-500" : "text-slate-400"}`} />
                <input
                  value={mobile}
                  onChange={(event) => setMobile(event.target.value.replace(/[^\d\s-]/g, ""))}
                  placeholder="Mobile number"
                  className={`w-full rounded-xl border py-3 pl-10 pr-3 text-sm outline-none ${showMobileError ? "border-red-300 bg-red-50/40 text-red-700 focus:border-red-500" : "border-slate-200 focus:border-blue-500"}`}
                />
              </div>
            </div>
            <p className={`mt-1 text-[11px] font-bold leading-tight ${showMobileError ? "text-red-600" : "text-slate-500"}`}>
              {showMobileError
                ? mobileValidation.error
                : "Somali numbers must start with 61, 77, 68, 62, or 71 and have seven more digits."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={saveProfile}
              disabled={saving}
              className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-black text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Continue"}
            </button>
            <button
              onClick={() => logoutBrowserSession("/login")}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-50"
            >
              Sign out
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function FlagImage({ iso, label }: { iso: string; label: string }) {
  return (
    <span
      aria-label={`${label} flag`}
      className="block h-4 w-6 shrink-0 overflow-hidden rounded-[3px] bg-cover bg-center shadow-sm ring-1 ring-slate-200"
      style={{ backgroundImage: `url(https://flagcdn.com/w40/${iso}.png)` }}
    />
  );
}
