"use client";

import { useEffect, useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getPostLoginPath } from "@/lib/auth-navigation";

function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Loader2 className="h-7 w-7 animate-spin text-emerald-600" aria-label="Loading" />
    </main>
  );
}

export default function AuthGate({ children }) {
  const { user, loading, setupError, logOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/login";
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (loading || setupError) return;
    if (!user && !isLoginPage) {
      const next = `${window.location.pathname}${window.location.search}`;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    } else if (user && isLoginPage) {
      router.replace(getPostLoginPath(window.location.search, window.location.origin));
    }
  }, [loading, setupError, user, isLoginPage, router]);

  const handleLogout = async () => {
    setLogoutError("");
    setLoggingOut(true);
    try {
      await logOut();
    } catch (error) {
      setLogoutError(error.message);
    } finally {
      setLoggingOut(false);
    }
  };

  if (loading) return <LoadingScreen />;

  if (setupError && !isLoginPage) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16">
        <div className="card border-amber-200 bg-amber-50">
          <h1 className="font-bold text-amber-950">Authentication setup required</h1>
          <p className="mt-2 text-sm text-amber-900">{setupError}</p>
        </div>
      </main>
    );
  }

  if (!isLoginPage && !user) return <LoadingScreen />;
  if (isLoginPage && user) return <LoadingScreen />;

  if (isLoginPage) return children;

  return (
    <>
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <span className="truncate text-sm font-medium text-zinc-600">
            Signed in as <span className="font-semibold text-zinc-900">{user.email}</span>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="btn-secondary shrink-0"
          >
            {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
            Log out
          </button>
        </div>
      </header>
      {logoutError && (
        <p role="alert" className="mx-auto mt-3 max-w-5xl px-4 text-sm text-rose-700">
          Could not log out: {logoutError}
        </p>
      )}
      {children}
    </>
  );
}
