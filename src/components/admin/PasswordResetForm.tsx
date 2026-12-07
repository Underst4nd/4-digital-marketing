"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type ResetStatus = "checking" | "ready" | "invalid" | "updated";

export function PasswordResetForm() {
  const clientRef = useRef<ReturnType<typeof createClient> | null>(null);
  const [status, setStatus] = useState<ResetStatus>("checking");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | null = null;
    const url = new URL(window.location.href);
    const recoveryLink =
      url.searchParams.has("code") ||
      new URLSearchParams(url.hash.slice(1)).get("type") === "recovery";

    const initialize = async () => {
      try {
        const supabase = createClient();
        clientRef.current = supabase;
        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
          if (active && event === "PASSWORD_RECOVERY" && session) {
            setStatus("ready");
            setError(null);
          }
        });
        unsubscribe = () => subscription.unsubscribe();

        const { data, error: sessionError } = await supabase.auth.getSession();
        if (!active) {
          return;
        }

        if (sessionError) {
          console.error("[auth] Password reset session check failed.", {
            message: sessionError.message,
            code: sessionError.code,
          });
          setError("This reset link is invalid or expired.");
          setStatus("invalid");
          return;
        }

        if (recoveryLink && data.session) {
          setStatus("ready");
          return;
        }

        setError("This reset link is invalid or expired.");
        setStatus("invalid");
      } catch (clientError) {
        if (!active) {
          return;
        }
        console.error(
          "[auth] Password reset client initialization failed.",
          clientError
        );
        setError("Password reset is temporarily unavailable.");
        setStatus("invalid");
      }
    };

    void initialize();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    const supabase = clientRef.current;
    if (!supabase) {
      setError("Password reset is temporarily unavailable.");
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        console.error("[auth] Password update failed.", {
          message: updateError.message,
          code: updateError.code,
        });
        setError("Could not update the password. Request a new reset link.");
        return;
      }

      setPassword("");
      setConfirmPassword("");
      setStatus("updated");
    } catch (updateError) {
      console.error("[auth] Password update failed.", updateError);
      setError("Could not update the password. Request a new reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white px-8 py-8 shadow-sm">
      <div className="mb-5 text-center">
        <h1 className="text-[16px] font-semibold text-slate-900">
          Choose a new password
        </h1>
        <p className="mt-2 text-[13px] text-slate-500">
          Use at least 8 characters.
        </p>
      </div>

      {status === "checking" && (
        <p role="status" className="text-center text-[13px] text-slate-500">
          Checking reset link...
        </p>
      )}

      {status === "invalid" && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-800"
        >
          {error ?? "This reset link is invalid or expired."}{" "}
          <Link className="font-semibold underline" href="/admin/forgot-password">
            Request a new link
          </Link>
          .
        </div>
      )}

      {status === "updated" && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800"
        >
          Password updated. You can now sign in with your new password.
        </div>
      )}

      {status === "ready" && (
        <>
          {error && (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-800"
            >
              {error}
            </p>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="new-password"
                className="block text-[11px] font-medium text-slate-700"
              >
                New password
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 text-[13px] text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="confirm-password"
                className="block text-[11px] font-medium text-slate-700"
              >
                Confirm new password
              </label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 text-[13px] text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-lg bg-[#4338CA] py-3 text-[14px] font-medium text-white transition hover:bg-[#3730A3] disabled:opacity-60"
            >
              {loading ? "Updating..." : "Update password"}
            </button>
          </form>
        </>
      )}

      {status === "updated" && (
        <Link
          href="/admin/login"
          className="mt-4 block text-center text-[13px] font-medium text-indigo-600 hover:text-indigo-700"
        >
          Go to Admin login
        </Link>
      )}
    </div>
  );
}
