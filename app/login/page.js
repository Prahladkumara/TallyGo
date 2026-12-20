"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getPostLoginPath } from "@/lib/auth-navigation";

export default function LoginPage() {
  const { signIn, signUp, signInWithGoogle, setupError, redirectError } = useAuth();
  const router = useRouter();
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const goToApp = () => {
    router.replace(getPostLoginPath(window.location.search, window.location.origin));
  };

  const submitEmail = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (creatingAccount) {
        await signUp(email, password);
      } else {
        await signIn(email, password);
      }
      goToApp();
    } catch (authError) {
      setError(authError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const submitGoogle = async () => {
    setError("");
    setSubmitting(true);
    try {
      await signInWithGoogle();
      goToApp();
    } catch (authError) {
      setError(authError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setCreatingAccount((current) => !current);
    setError("");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-50 via-zinc-50 to-white px-4 py-12">
      <section className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-lg font-black text-white shadow-lg shadow-emerald-600/20">
            T
          </div>
          <h1 className="text-3xl font-black tracking-tight text-zinc-950">TallyGo</h1>
          <p className="mt-2 text-sm text-zinc-600">Good trips are better when everyone is on the same page.</p>
        </div>

        <div className="card p-6 shadow-lg shadow-zinc-900/5 sm:p-8">
          <h2 className="text-xl font-bold text-zinc-900">
            {creatingAccount ? "Create your account" : "Welcome back"}
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            {creatingAccount ? "Sign up to start organizing shared expenses." : "Sign in to pick up where you left off."}
          </p>

          {setupError && (
            <div role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <p className="font-semibold">Firebase setup is incomplete.</p>
              <p className="mt-1">{setupError}</p>
              <p className="mt-2">Enable Email/Password and Google under Authentication → Sign-in method in your Firebase project.</p>
            </div>
          )}
          {(error || redirectError) && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error || redirectError}</p>}

          <form onSubmit={submitEmail} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-zinc-700">Email address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="input input-with-icon"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-zinc-700">Password</label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={creatingAccount ? "new-password" : "current-password"}
                  minLength={6}
                  required
                  className="input input-with-icon"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>
            </div>
            <button type="submit" disabled={submitting || !!setupError} className="btn-primary w-full">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {creatingAccount ? "Create account" : "Sign in with email"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-zinc-400">
            <span className="h-px flex-1 bg-zinc-200" />
            or continue with
            <span className="h-px flex-1 bg-zinc-200" />
          </div>
          <button
            type="button"
            onClick={submitGoogle}
            disabled={submitting || !!setupError}
            className="btn-secondary w-full"
          >
            <span aria-hidden="true" className="font-black text-base text-emerald-700">G</span>
            Google
          </button>

          <p className="mt-6 text-center text-sm text-zinc-600">
            {creatingAccount ? "Already have an account?" : "New to TallyGo?"}{" "}
            <button type="button" onClick={switchMode} className="font-semibold text-emerald-700 hover:text-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600">
              {creatingAccount ? "Sign in" : "Create an account"}
            </button>
          </p>
        </div>
        <p className="mt-5 text-center text-xs text-zinc-500">Your trips stay private to your account on this browser.</p>
      </section>
    </main>
  );
}
