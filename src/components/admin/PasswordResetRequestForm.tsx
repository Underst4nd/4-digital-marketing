"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export function PasswordResetRequestForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSent(false);

    try {
      const supabase = createClient();
      const redirectTo = new URL(
        "/admin/reset-password",
        window.location.origin
      ).toString();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo }
      );

      if (resetError) {
        console.error("[auth] Password reset request failed.", {
          message: resetError.message,
          code: resetError.code,
        });
        setError("Could not send a reset email. Please try again.");
        return;
      }

      setSent(true);
    } catch (requestError) {
      console.error("[auth] Password reset request failed.", requestError);
      setError("Could not send a reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white px-8 py-8 shadow-sm">
      <div className="mb-5 text-center">
        <h1 className="text-[16px] font-semibold text-slate-900">
          Reset Admin Password
        </h1>
        <p className="mt-2 text-[13px] text-slate-500">
          Enter your admin email and we&apos;ll send a password reset link.
        </p>
      </div>

      {sent && (
        <p
          role="status"
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800"
        >
          If an account exists for that email, a password reset link has been
          sent.
        </p>
      )}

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
            htmlFor="reset-email"
            className="block text-[11px] font-medium text-slate-700"
          >
            Email
          </label>
          <input
            id="reset-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 text-[13px] text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center rounded-lg bg-[#4338CA] py-3 text-[14px] font-medium text-white transition hover:bg-[#3730A3] disabled:opacity-60"
        >
          {loading ? "Sending..." : "Send reset link"}
        </button>
      </form>
    </div>
  );
}
