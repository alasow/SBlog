"use client";

import { signIn, useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ChevronDown, LockKeyhole, Mail, Phone, Sparkles, UserRound, X } from "lucide-react";
import { validateMobile } from "@/lib/phone-validation";
import { FaFacebookF, FaGithub, FaGoogle } from "react-icons/fa";
import SarmadLogo from "@/components/SarmadLogo";

const countryCodes = [
  { label: "Somalia", code: "+252", flag: "🇸🇴" },
  { label: "Kenya", code: "+254", flag: "🇰🇪" },
  { label: "Ethiopia", code: "+251", flag: "🇪🇹" },
  { label: "United States", code: "+1", flag: "🇺🇸" },
  { label: "United Kingdom", code: "+44", flag: "🇬🇧" },
  { label: "UAE", code: "+971", flag: "🇦🇪" },
];

const isoByPrefix: Record<string, string> = {
  "+252": "so",
  "+254": "ke",
  "+251": "et",
  "+1": "us",
  "+44": "gb",
  "+971": "ae",
};

const countryOptions = countryCodes.map((country) => ({
  label: country.label,
  code: country.code,
  iso: isoByPrefix[country.code],
}));

function localCallback() {
  const value = new URLSearchParams(window.location.search).get("callbackUrl");
  return value?.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : null;
}

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [signupSaving, setSignupSaving] = useState(false);
  const [signupError, setSignupError] = useState("");
  const [verificationSentTo, setVerificationSentTo] = useState("");
  const [prefixOpen, setPrefixOpen] = useState(false);
  const [emailExists, setEmailExists] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [signup, setSignup] = useState({
    fullname: "",
    countryCode: "+252",
    mobile: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    setSessionExpired(new URLSearchParams(window.location.search).get("reason") === "session-expired");
  }, []);

  const signupValidation = useMemo(() => {
    if (signup.fullname.trim().length < 3) return "Full name must be at least 3 characters.";
    const mobileValidation = validateMobile(signup.countryCode, signup.mobile);
    if (!mobileValidation.ok) return mobileValidation.error;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signup.email.trim())) return "Enter a valid email address.";
    if (emailExists) return "An account already exists for this email.";
    if (signup.password.length < 8) return "Password must be at least 8 characters.";
    return "";
  }, [emailExists, signup]);
  const selectedCountry = countryOptions.find((country) => country.code === signup.countryCode) ?? countryOptions[0];
  const passwordStrength = getPasswordStrength(signup.password);
  const mobileValidation = validateMobile(signup.countryCode, signup.mobile);
  const showMobileError = Boolean(signup.mobile) && !mobileValidation.ok;

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role) {
      const role = session.user.role;

      if (!session.user.profileComplete) {
        router.replace("/complete-profile");
      } else if (localCallback()) {
        router.replace(localCallback()!);
      } else if (role === "admin") {
        router.replace("/dashboard/admin");
      } else if (role === "teacher") {
        router.replace("/dashboard/teacher");
      } else if (role === "blogger") {
        router.replace("/dashboard/blogger");
      } else {
        router.replace("/dashboard/student");
      }
    }
  }, [status, session, router]);

  useEffect(() => {
    const emailValue = signup.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      setEmailExists(false);
      setCheckingEmail(false);
      return;
    }

    let cancelled = false;
    setCheckingEmail(true);
    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/auth/check-email?email=${encodeURIComponent(emailValue)}`);
        const payload = (await response.json()) as { exists?: boolean };
        if (!cancelled) setEmailExists(Boolean(payload.exists));
      } catch {
        if (!cancelled) setEmailExists(false);
      } finally {
        if (!cancelled) setCheckingEmail(false);
      }
    }, 450);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [signup.email]);

  async function handleCredentialsLogin() {
    setError("");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl: localCallback() || undefined,
    });

    if (res?.error) {
      setError(res.error === "EMAIL_NOT_VERIFIED" ? "Please verify your email before signing in." : "Invalid email or password");
    }
  }

  async function handleSignup() {
    setSignupError("");
    setVerificationSentTo("");
    if (signupValidation) {
      setSignupError(signupValidation);
      return;
    }

    setSignupSaving(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signup),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !payload.ok) {
        setSignupError(payload.error ?? "Failed to create account.");
        return;
      }

      setVerificationSentTo(signup.email);
      setEmail(signup.email);
    } catch (err) {
      setSignupError(err instanceof Error ? err.message : "Failed to create account.");
    } finally {
      setSignupSaving(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100dvh-3rem)] w-full flex-1 bg-[#f8faff]">
      <section className="relative hidden min-h-[calc(100dvh-3rem)] w-[44%] flex-col justify-between overflow-hidden bg-[#373dbb] px-10 py-6 text-white lg:flex xl:px-14 xl:py-8" aria-label="Sarmad learning platform">
        <div className="pointer-events-none absolute -right-20 top-20 h-64 w-64 rounded-full border border-white/15" />
        <div className="pointer-events-none absolute -right-10 top-32 h-44 w-44 rounded-full border border-white/15" />
        <SarmadLogo variant="dark" />

        <div className="relative z-10 mt-10 max-w-md">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-100"><span className="h-0.5 w-5 bg-[#f59e0b]" />Sarmad Academic</p>
          <h1 className="mt-3 max-w-sm text-3xl font-semibold leading-tight text-white">Your next step starts here.</h1>
          <p className="mt-3 max-w-sm text-sm leading-6 text-indigo-100">Return to your courses, pick up where you left off, and keep moving toward your goals.</p>
        </div>

        <div className="relative mx-auto my-3 min-h-[180px] w-full max-w-lg flex-1 xl:my-5" aria-hidden="true">
          <div className="absolute right-[12%] top-[12%] h-32 w-52 rotate-[-25deg] rounded-[50%] border border-white/60">
            <span className="absolute inset-0 rotate-[58deg] rounded-[50%] border border-white/50" />
          </div>
          <div className="absolute right-[28%] top-[16%] h-9 w-9 rounded-full bg-[#f6bd4d] shadow-[0_0_0_8px_rgba(246,189,77,0.18)]" />
          <div className="absolute bottom-[18%] left-[12%] h-[100px] w-[220px] -rotate-3 skew-y-[-5deg] rounded-md bg-gradient-to-r from-white via-white to-[#e5e8ff] shadow-[0_14px_22px_rgba(16,26,100,0.22)]">
            <span className="absolute bottom-2 left-1/2 top-2 border-l border-[#c7cbee]" />
            <span className="absolute inset-x-5 bottom-4 top-4 border-y border-[#c5c9ee]" />
          </div>
          <div className="absolute bottom-[42%] left-[54%] h-[62px] w-[38px] rotate-[33deg] rounded-[90%_0_90%_0] bg-[#74c4a4]" />
          <span className="pointer-events-none absolute left-[8%] top-[22%] h-1.5 w-1.5 animate-[sarmadStarDriftA_6.5s_ease-in-out_infinite] rounded-full bg-white/90 shadow-[0_0_12px_rgba(255,255,255,0.8)] motion-reduce:animate-none" />
          <span className="pointer-events-none absolute right-[10%] top-[15%] h-1.5 w-1.5 animate-[sarmadStarDriftB_7.8s_ease-in-out_infinite] rounded-full bg-amber-200 shadow-[0_0_12px_rgba(253,230,138,0.8)] motion-reduce:animate-none" />
          <span className="pointer-events-none absolute left-[4%] top-[55%] h-1 w-1 animate-[sarmadStarDriftC_8.6s_ease-in-out_infinite] rounded-full bg-white/80 shadow-[0_0_9px_rgba(255,255,255,0.75)] motion-reduce:animate-none" />
          <span className="pointer-events-none absolute right-[7%] bottom-[17%] h-1.5 w-1.5 animate-[sarmadStarDriftB_7.8s_ease-in-out_infinite] rounded-full bg-white/90 shadow-[0_0_12px_rgba(255,255,255,0.75)] [animation-delay:-2.2s] motion-reduce:animate-none" />
          <span className="pointer-events-none absolute left-[26%] bottom-[7%] h-1 w-1 animate-[sarmadStarDriftA_6.5s_ease-in-out_infinite] rounded-full bg-amber-100 shadow-[0_0_9px_rgba(254,243,199,0.75)] [animation-delay:-3.4s] motion-reduce:animate-none" />
          <span className="pointer-events-none absolute right-[23%] top-[38%] h-1 w-1 animate-[sarmadStarDriftC_8.6s_ease-in-out_infinite] rounded-full bg-white/75 shadow-[0_0_9px_rgba(255,255,255,0.75)] [animation-delay:-4.1s] motion-reduce:animate-none" />
        </div>

        <p className="relative z-10 text-[11px] text-indigo-100">Learn with purpose. Grow with confidence.</p>
      </section>

      <section className="flex min-w-0 flex-1 items-start justify-center px-5 py-4 sm:px-10 sm:py-5 lg:items-center lg:px-12 lg:py-8" aria-labelledby="login-title">
        <div className="w-full max-w-[400px]">
          <div className="mb-5 lg:hidden"><SarmadLogo variant="light" /></div>
          <h2 id="login-title" className="text-[27px] font-semibold leading-tight text-[#0f172a]">Welcome back</h2>
          <p className="mt-1.5 text-sm text-slate-500">Sign in to continue your learning journey.</p>

          {sessionExpired && <div role="status" className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-900">Your session expired. Sign in again to continue.</div>}

          {error && <div role="alert" className="mt-5 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</div>}

          <form className="mt-4 space-y-3" onSubmit={(event) => { event.preventDefault(); void handleCredentialsLogin(); }}>
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-slate-700">Email address</label>
              <input id="login-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="h-11 w-full rounded-md border border-[#dfe5ef] bg-white px-3 text-sm text-[#0f172a] outline-none transition focus:border-[#373dbb] focus:ring-2 focus:ring-[#373dbb]/15" />
            </div>
            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-medium text-slate-700">Password</label>
              <div className="relative">
                <input id="login-password" type={passwordVisible ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="h-11 w-full rounded-md border border-[#dfe5ef] bg-white px-3 pr-16 text-sm text-[#0f172a] outline-none transition focus:border-[#373dbb] focus:ring-2 focus:ring-[#373dbb]/15" />
                <button type="button" onClick={() => setPasswordVisible((visible) => !visible)} className="absolute inset-y-0 right-0 rounded-r-md px-3 text-xs font-medium text-[#373dbb] hover:bg-[#eef0ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#373dbb]" aria-label={passwordVisible ? "Hide password" : "Show password"}>{passwordVisible ? "Hide" : "Show"}</button>
              </div>
            </div>
            <button type="submit" className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#2e34a4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2">Sign in</button>
          </form>

          <div className="my-4 flex items-center gap-3 text-[10px] font-medium tracking-[0.08em] text-slate-400"><span className="h-px flex-1 bg-[#dfe5ef]" />OR CONTINUE WITH<span className="h-px flex-1 bg-[#dfe5ef]" /></div>

          <div className="space-y-2">
            <button type="button" onClick={() => signIn("google")} className="flex min-h-9 w-full items-center justify-between rounded-md border border-[#dfe5ef] bg-white px-3.5 text-sm text-slate-700 transition hover:bg-[#f8faff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb]"><span>Continue with Google</span><FaGoogle className="h-4 w-4 text-red-500" aria-hidden="true" /></button>
            <button type="button" onClick={() => signIn("github")} className="flex min-h-9 w-full items-center justify-between rounded-md border border-[#dfe5ef] bg-white px-3.5 text-sm text-slate-700 transition hover:bg-[#f8faff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb]"><span>Continue with GitHub</span><FaGithub className="h-4 w-4 text-slate-900" aria-hidden="true" /></button>
            <button type="button" onClick={() => signIn("facebook")} className="flex min-h-9 w-full items-center justify-between rounded-md border border-[#dfe5ef] bg-white px-3.5 text-sm text-slate-700 transition hover:bg-[#f8faff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb]"><span>Continue with Facebook</span><FaFacebookF className="h-4 w-4 text-blue-600" aria-hidden="true" /></button>
          </div>

          <p className="mt-4 text-center text-sm text-slate-500">New to Sarmad? <button type="button" onClick={() => { setSignupOpen(true); setSignupError(""); setVerificationSentTo(""); }} className="font-semibold text-[#373dbb] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb]">Create an account</button></p>
        </div>
      </section>

      {signupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-slate-950/60 p-2 sm:p-4">
          <section className="flex max-h-[calc(100dvh-1rem)] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-2xl">
            <div className="shrink-0 bg-[#373dbb] px-5 py-4 text-white">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-indigo-100">Sarmad Account</p>
                    <h2 className="text-lg font-black">Create your account</h2>
                  </div>
                </div>
                <button onClick={() => setSignupOpen(false)} className="rounded-lg bg-white/10 p-2 hover:bg-white/20" aria-label="Close signup">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 sm:p-5">
              {verificationSentTo ? (
                <div className="py-4 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="mt-5 text-xl font-black text-slate-950">Verification sent</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    We sent a verification link to <span className="font-black text-slate-950">{verificationSentTo}</span>. Please verify your email within 3 minutes.
                  </p>
                  <button
                    onClick={() => {
                      setSignupOpen(false);
                      setVerificationSentTo("");
                    }}
                    className="mt-6 rounded-md bg-[#373dbb] px-5 py-3 text-sm font-semibold text-white hover:bg-[#2e34a4]"
                  >
                    Go back to login
                  </button>
                </div>
              ) : (
              <>
              {signupError && <div className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-600">{signupError}</div>}

              <LabeledInput
                icon={<UserRound className="h-4 w-4" />}
                label="Full name"
                value={signup.fullname}
                onChange={(value) => setSignup((current) => ({ ...current, fullname: value }))}
                placeholder="Your full name"
                compact
              />

              <div>
                <label className="text-xs font-black uppercase tracking-wide text-slate-500">Mobile</label>
                <div className="mt-1 grid grid-cols-[112px_minmax(0,1fr)] gap-2">
                  <div
                    className="relative"
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) {
                        setPrefixOpen(false);
                      }
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setPrefixOpen((current) => !current)}
                      className="flex h-10 w-full items-center justify-between rounded-md border border-slate-200 px-3 text-sm font-bold outline-none transition hover:bg-slate-50 focus:border-[#373dbb]"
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
                              setSignup((current) => ({ ...current, countryCode: country.code }));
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
                      value={signup.mobile}
                      onChange={(event) => setSignup((current) => ({ ...current, mobile: event.target.value.replace(/[^\d\s-]/g, "") }))}
                      placeholder="Mobile number"
                      className={`h-10 w-full rounded-md border py-2 pl-10 pr-3 text-sm outline-none ${showMobileError ? "border-red-300 bg-red-50/40 text-red-700 focus:border-red-500" : "border-slate-200 focus:border-[#373dbb]"}`}
                    />
                  </div>
                </div>
                <p className={`mt-1 text-[11px] font-bold leading-tight ${showMobileError ? "text-red-600" : "text-slate-500"}`}>
                  {showMobileError ? mobileValidation.error : "Enter the local number without the country prefix."}
                </p>
              </div>

              <LabeledInput
                icon={<Mail className="h-4 w-4" />}
                label="Email"
                value={signup.email}
                onChange={(value) => setSignup((current) => ({ ...current, email: value }))}
                placeholder="you@example.com"
                error={emailExists ? "An account already exists for this email." : ""}
                helper={checkingEmail ? "Checking email..." : ""}
                compact
              />

              <LabeledInput
                icon={<LockKeyhole className="h-4 w-4" />}
                label="Password"
                type="password"
                value={signup.password}
                onChange={(value) => setSignup((current) => ({ ...current, password: value }))}
                placeholder="At least 8 characters"
                compact
              />
              <div className="space-y-1">
                <div className="flex h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <span className={`${passwordStrength.width} ${passwordStrength.bar} transition-all`} />
                </div>
                <p className={`text-[11px] font-black leading-tight ${passwordStrength.textColor}`}>
                  Password strength: {passwordStrength.label}
                </p>
              </div>

              <button
                onClick={handleSignup}
                disabled={signupSaving}
                className="w-full rounded-md bg-[#373dbb] py-2.5 text-sm font-semibold text-white transition hover:bg-[#2e34a4] disabled:opacity-60"
              >
                {signupSaving ? "Creating account..." : "Create Sarmad Account"}
              </button>
              </>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function LabeledInput({
  icon,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  compact = false,
  error = "",
  helper = "",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  compact?: boolean;
  error?: string;
  helper?: string;
}) {
  return (
    <div>
      <label className="text-xs font-black uppercase tracking-wide text-slate-500">{label}</label>
      <div className="relative mt-1">
        <span className={`absolute left-3 top-1/2 -translate-y-1/2 ${error ? "text-red-500" : "text-slate-400"}`}>{icon}</span>
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-md border pl-10 pr-3 text-sm outline-none ${error ? "border-red-300 bg-red-50/40 text-red-700 focus:border-red-500" : "border-slate-200 focus:border-[#373dbb]"} ${compact ? "h-10 py-2" : "py-3"}`}
        />
      </div>
      {(error || helper) && (
        <p className={`mt-1 text-[11px] font-bold leading-tight ${error ? "text-red-600" : "text-slate-500"}`}>
          {error || helper}
        </p>
      )}
    </div>
  );
}

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password) {
    return { label: "Weak", width: "w-0", bar: "bg-red-500", textColor: "text-slate-400" };
  }

  if (score <= 2) {
    return { label: "Weak", width: "w-1/3", bar: "bg-red-500", textColor: "text-red-600" };
  }

  if (score <= 4) {
    return { label: "Medium", width: "w-2/3", bar: "bg-amber-500", textColor: "text-amber-600" };
  }

  return { label: "Strong", width: "w-full", bar: "bg-emerald-500", textColor: "text-emerald-600" };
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
