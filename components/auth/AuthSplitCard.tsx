"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Loader2, RefreshCw } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import { closeBookTo } from "./bookClose";
import { evaluatePassword, generateStrongPassword } from "@/lib/password";
import "@/app/(auth)/auth-marginalia.css";

interface AuthSplitCardProps {
  initialMode: "login" | "register";
}

const emailRegex = /^\S+@\S+\.\S+$/;

export default function AuthSplitCard({ initialMode }: AuthSplitCardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/shop";
  const verified = searchParams.get("verified");

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const isRegister = mode === "register";

  const loginBoxRef = useRef<HTMLFormElement>(null);
  const registerBoxRef = useRef<HTMLFormElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Sync inert so off-screen panel elements are skipped by Tab / screen readers
  useEffect(() => {
    const loginEl = loginBoxRef.current as (HTMLFormElement & { inert: boolean }) | null;
    const regEl = registerBoxRef.current as (HTMLFormElement & { inert: boolean }) | null;
    if (loginEl) loginEl.inert = isRegister;
    if (regEl) regEl.inert = !isRegister;
  }, [isRegister]);

  // Browser back/forward popstate support
  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname.includes("register")) {
        setMode("register");
      } else if (window.location.pathname.includes("login")) {
        setMode("login");
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const switchMode = (nextMode: "login" | "register") => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setLoginError("");
    setRegError("");
    const targetPath = nextMode === "register" ? "/register" : "/login";
    if (typeof window !== "undefined") {
      window.history.pushState({ authMode: nextMode }, "", targetPath);
      document.title =
        nextMode === "register"
          ? "Create account | Smart Prep Station"
          : "Sign in | Smart Prep Station";
    }
  };

  // --- Login state ---
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginRemember, setLoginRemember] = useState(true);
  const [loginShowPw, setLoginShowPw] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [loginFieldErrs, setLoginFieldErrs] = useState<{
    email?: boolean;
    password?: boolean;
  }>({});

  // --- Register state ---
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regShowPw, setRegShowPw] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");
  const [regFieldErrs, setRegFieldErrs] = useState<{
    first?: boolean;
    last?: boolean;
    email?: boolean;
    password?: boolean;
  }>({});

  const pwEval = evaluatePassword(regPassword, regEmail);

  const barWidth = !regPassword
    ? "0%"
    : pwEval.score === 1
    ? "25%"
    : pwEval.score === 2
    ? "50%"
    : pwEval.score === 3
    ? "75%"
    : "100%";

  const barColor =
    pwEval.score <= 1
      ? "#a33a2a"
      : pwEval.score === 2
      ? "#b5742a"
      : pwEval.score === 3
      ? "#7b7166"
      : "#9c4a2f";

  const handleSuggestPassword = () => {
    const strong = generateStrongPassword();
    setRegPassword(strong);
    setRegShowPw(true);
    setRegFieldErrs((p) => ({ ...p, password: false }));
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailOk = emailRegex.test(loginEmail.trim());
    const pwOk = loginPassword.length > 0;
    setLoginFieldErrs({ email: !emailOk, password: !pwOk });
    if (!emailOk || !pwOk) return;

    setLoginLoading(true);
    setLoginError("");
    setUnverifiedEmail("");

    try {
      const result = await signIn("credentials", {
        email: loginEmail.trim(),
        password: loginPassword,
        redirect: false,
      });

      if (result?.error) {
        if (result.error === "EMAIL_NOT_VERIFIED") {
          setLoginError("Please verify your email before signing in.");
          setUnverifiedEmail(loginEmail.trim());
        } else {
          setLoginError("Invalid email or password. Please try again.");
        }
        return;
      }

      if (result?.ok) {
        const sessionRes = await fetch("/api/auth/session");
        const session = await sessionRes.json();
        const dest = session?.user?.role === "ADMIN" ? "/admin" : callbackUrl;
        // The login page closes like a book, then the destination shows behind it
        closeBookTo(stageRef.current, () => {
          router.push(dest);
          router.refresh();
        });
      }
    } catch {
      setLoginError("Something went wrong. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fOk = firstName.trim().length >= 1;
    const lOk = lastName.trim().length >= 1;
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const eOk = emailRegex.test(regEmail.trim());
    const pwCheck = evaluatePassword(regPassword, regEmail.trim());
    const pOk = pwCheck.isValid;

    setRegFieldErrs({
      first: !fOk,
      last: !lOk,
      email: !eOk,
      password: !pOk,
    });

    if (!fOk || !lOk || fullName.length < 2 || !eOk || !pOk) {
      if (!pOk && pwCheck.reason) {
        setRegError(pwCheck.reason);
      }
      return;
    }

    setRegLoading(true);
    setRegError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName,
          email: regEmail.trim(),
          password: regPassword,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        setRegError(result.error || "Registration failed. Please try again.");
        return;
      }

      router.push(
        `/verify-email?email=${encodeURIComponent(regEmail.trim())}&sent=true`
      );
    } catch {
      setRegError("Something went wrong. Please try again.");
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="auth-marginalia" ref={stageRef}>
      <SiteHeader withPortals />

      <main className="m-stage is-split">
        <div className={`auth-card ${isRegister ? "active" : ""}`}>
          {/* Diagonal sweeping curtains (Login-Page-3 choreography) */}
          <div className="curved-shape" aria-hidden="true" />
          <div className="curved-shape2" aria-hidden="true" />

          {/* ================= LOGIN FORM (Left Half) ================= */}
          <form
            ref={loginBoxRef}
            id="v-login"
            className="form-box login"
            onSubmit={handleLoginSubmit}
            noValidate
          >
            <div className="form-inner">
            <div className="anim" style={{ ["--D" as string]: 0, ["--S" as string]: 0 }}>
              <div className="m-eyebrow">YOUR ACCOUNT</div>
              <h1 className="m-h1">
                Welcome <em>back!</em>
              </h1>
            </div>

            {verified && (
              <div
                className="m-banner m-banner-ok anim"
                style={{ ["--D" as string]: 1, ["--S" as string]: 1 }}
              >
                Email verified. Sign in below to begin.
              </div>
            )}

            {loginError && (
              <div
                className="m-banner m-banner-err anim flex items-center justify-between gap-2"
                style={{ ["--D" as string]: 1, ["--S" as string]: 1 }}
              >
                <span>{loginError}</span>
                {unverifiedEmail && (
                  <Link
                    href={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
                    className="m-link shrink-0"
                  >
                    Verify →
                  </Link>
                )}
              </div>
            )}

            <div className="anim" style={{ ["--D" as string]: 1, ["--S" as string]: 1 }}>
              <div className={`m-field ${loginFieldErrs.email ? "err" : ""}`}>
                <input
                  id="l-mail"
                  type="email"
                  placeholder=" "
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    if (loginFieldErrs.email)
                      setLoginFieldErrs((p) => ({ ...p, email: false }));
                  }}
                />
                <label htmlFor="l-mail">Email address</label>
              </div>
              {loginFieldErrs.email && (
                <p className="m-msg">Enter a valid email, like name@example.com.</p>
              )}
            </div>

            <div className="anim" style={{ ["--D" as string]: 2, ["--S" as string]: 2 }}>
              <div className={`m-field ${loginFieldErrs.password ? "err" : ""}`}>
                <input
                  id="l-pass"
                  type={loginShowPw ? "text" : "password"}
                  placeholder=" "
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    if (loginFieldErrs.password)
                      setLoginFieldErrs((p) => ({ ...p, password: false }));
                  }}
                />
                <label htmlFor="l-pass">Password</label>
                <button
                  type="button"
                  className="m-eye"
                  onClick={() => setLoginShowPw((v) => !v)}
                  aria-label={loginShowPw ? "Hide password" : "Show password"}
                >
                  {loginShowPw ? (
                    <EyeOff className="w-[17px] h-[17px]" strokeWidth={1.6} />
                  ) : (
                    <Eye className="w-[17px] h-[17px]" strokeWidth={1.6} />
                  )}
                </button>
              </div>
              {loginFieldErrs.password && (
                <p className="m-msg">Enter your password.</p>
              )}
            </div>

            <div
              className="m-split anim"
              style={{ ["--D" as string]: 3, ["--S" as string]: 3 }}
            >
              <label className="m-chk">
                <input
                  type="checkbox"
                  checked={loginRemember}
                  onChange={(e) => setLoginRemember(e.target.checked)}
                />
                Keep me signed in
              </label>
              <Link href="/forgot-password" className="m-link">
                Forgot password?
              </Link>
            </div>

            <button
              className="m-btn wide anim"
              type="submit"
              disabled={loginLoading}
              style={{ ["--D" as string]: 4, ["--S" as string]: 4 }}
            >
              {loginLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </button>

            <div
              className="m-or anim"
              style={{ ["--D" as string]: 5, ["--S" as string]: 5 }}
            >
              or
            </div>

            <button
              className="m-btn ghost wide anim"
              type="button"
              onClick={() => signIn("google", { callbackUrl })}
              style={{ ["--D" as string]: 5, ["--S" as string]: 5 }}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>

            <p
              className="m-alt anim"
              style={{ ["--D" as string]: 6, ["--S" as string]: 6 }}
            >
              New here?{" "}
              <button
                type="button"
                className="m-link"
                onClick={() => switchMode("register")}
              >
                Create an account
              </button>
            </p>
            </div>
          </form>

          {/* ================= LOGIN ASIDE INFO (Right Curtain) ================= */}
          <aside
            className="info-content login"
            aria-hidden={isRegister}
          >
            <span
              className="m-pill anim"
              style={{ ["--D" as string]: 0, ["--S" as string]: 0 }}
            >
              SMART PREP STATION
            </span>
            <h2
              className="cv-heading anim"
              style={{ ["--D" as string]: 1, ["--S" as string]: 1 }}
            >
              Ready to <em>excel</em> again.
            </h2>
            <p
              className="cv-copy anim"
              style={{ ["--D" as string]: 2, ["--S" as string]: 2 }}
            >
              Sign in to access your saved study materials, browse past papers, track your orders, and continue your journey towards better grades.
            </p>
          </aside>

          {/* ================= REGISTER FORM (Right Half) ================= */}
          <form
            ref={registerBoxRef}
            id="v-register"
            className="form-box register"
            onSubmit={handleRegisterSubmit}
            noValidate
          >
            <div className="form-inner">
            <div className="anim" style={{ ["--D" as string]: 17, ["--S" as string]: 0 }}>
              <div className="m-eyebrow">JOIN SMART PREP STATION</div>
              <h1 className="m-h1">
                Your journey to <em>better grades.</em>
              </h1>
            </div>

            {regError && (
              <div
                className="m-banner m-banner-err anim"
                style={{ ["--D" as string]: 18, ["--S" as string]: 1 }}
              >
                {regError}
              </div>
            )}

            <div
              className="m-row2 anim"
              style={{ ["--D" as string]: 18, ["--S" as string]: 1 }}
            >
              <div>
                <div className={`m-field ${regFieldErrs.first ? "err" : ""}`}>
                  <input
                    id="r-first"
                    placeholder=" "
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      if (regFieldErrs.first)
                        setRegFieldErrs((p) => ({ ...p, first: false }));
                    }}
                  />
                  <label htmlFor="r-first">First name</label>
                </div>
                {regFieldErrs.first && (
                  <p className="m-msg">Add your first name.</p>
                )}
              </div>

              <div>
                <div className={`m-field ${regFieldErrs.last ? "err" : ""}`}>
                  <input
                    id="r-last"
                    placeholder=" "
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      if (regFieldErrs.last)
                        setRegFieldErrs((p) => ({ ...p, last: false }));
                    }}
                  />
                  <label htmlFor="r-last">Last name</label>
                </div>
                {regFieldErrs.last && (
                  <p className="m-msg">Add your last name.</p>
                )}
              </div>
            </div>

            <div className="anim" style={{ ["--D" as string]: 19, ["--S" as string]: 2 }}>
              <div className={`m-field ${regFieldErrs.email ? "err" : ""}`}>
                <input
                  id="r-mail"
                  type="email"
                  placeholder=" "
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => {
                    setRegEmail(e.target.value);
                    if (regFieldErrs.email)
                      setRegFieldErrs((p) => ({ ...p, email: false }));
                  }}
                />
                <label htmlFor="r-mail">Email address</label>
              </div>
              {regFieldErrs.email && (
                <p className="m-msg">Enter a valid email, like name@example.com.</p>
              )}
            </div>

            <div className="anim" style={{ ["--D" as string]: 20, ["--S" as string]: 3 }}>
              <div className={`m-field ${regFieldErrs.password ? "err" : ""}`}>
                <input
                  id="r-pass"
                  type={regShowPw ? "text" : "password"}
                  placeholder=" "
                  autoComplete="new-password"
                  value={regPassword}
                  onChange={(e) => {
                    setRegPassword(e.target.value);
                    setRegError("");
                    if (regFieldErrs.password)
                      setRegFieldErrs((p) => ({ ...p, password: false }));
                  }}
                />
                <label htmlFor="r-pass">Password</label>
                <button
                  type="button"
                  onClick={handleSuggestPassword}
                  title="Generate a strong password"
                  className="absolute right-11 top-1/2 -translate-y-1/2 text-[11px] font-medium px-2 py-1 rounded-full transition-colors cursor-pointer inline-flex items-center gap-1"
                  style={{
                    color: "var(--accent)",
                    background: "rgba(156, 74, 47, 0.08)",
                  }}
                >
                  <RefreshCw className="w-3 h-3" />
                  Suggest
                </button>
                <button
                  type="button"
                  className="m-eye"
                  onClick={() => setRegShowPw((v) => !v)}
                  aria-label={regShowPw ? "Hide password" : "Show password"}
                >
                  {regShowPw ? (
                    <EyeOff className="w-[17px] h-[17px]" strokeWidth={1.6} />
                  ) : (
                    <Eye className="w-[17px] h-[17px]" strokeWidth={1.6} />
                  )}
                </button>
              </div>

              <div className="m-bar">
                <i style={{ width: barWidth, backgroundColor: barColor }} />
              </div>
              <p className="m-hint">
                {regPassword.length === 0
                  ? ""
                  : pwEval.isValid
                  ? `${pwEval.label} — ready to create account.`
                  : pwEval.reason}
              </p>
            </div>

            <button
              className="m-btn wide anim"
              type="submit"
              disabled={regLoading}
              style={{ ["--D" as string]: 21, ["--S" as string]: 4 }}
            >
              {regLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating account…
                </>
              ) : (
                "Create account"
              )}
            </button>

            <div
              className="m-or anim"
              style={{ ["--D" as string]: 22, ["--S" as string]: 5 }}
            >
              or
            </div>

            <button
              className="m-btn ghost wide anim"
              type="button"
              onClick={() => signIn("google", { callbackUrl })}
              style={{ ["--D" as string]: 22, ["--S" as string]: 5 }}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>

            <p
              className="m-alt anim"
              style={{ ["--D" as string]: 23, ["--S" as string]: 6 }}
            >
              Already have an account?{" "}
              <button
                type="button"
                className="m-link"
                onClick={() => switchMode("login")}
              >
                Sign in
              </button>
            </p>
            </div>
          </form>

          {/* ================= REGISTER ASIDE INFO (Left Curtain) ================= */}
          <aside
            className="info-content register"
            aria-hidden={!isRegister}
          >
            <span
              className="m-pill anim"
              style={{ ["--D" as string]: 17, ["--S" as string]: 0 }}
            >
              NEW STUDENT
            </span>
            <h2
              className="cv-heading anim"
              style={{ ["--D" as string]: 18, ["--S" as string]: 1 }}
            >
              Register <em>now!</em>
            </h2>
            <p
              className="cv-copy anim"
              style={{ ["--D" as string]: 19, ["--S" as string]: 2 }}
            >
              Your one-stop study destination for past papers, subject notes, revision booklets, and everything you need to prepare better.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
