"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

interface AdminLoginFormProps {
  redirectTo?: string;
  initialError?: string;
}

function getSafeRedirect(target?: string): string {
  if (!target || !target.startsWith("/admin") || target.startsWith("//")) {
    return "/admin";
  }
  return target;
}

export function AdminLoginForm({
  redirectTo,
  initialError,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(payload.error ?? "Authentication failed.");
        return;
      }

      router.push(getSafeRedirect(redirectTo));
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white px-8 py-8 shadow-sm">
      <div className="mb-5 flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] text-white">
          <Lock className="h-5 w-5" />
        </span>
        <h1 className="mt-2 text-[13px] font-semibold text-sky-600">
          Sign in as Admin
        </h1>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-800"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-[11px] font-medium text-slate-700"
          >
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 text-[13px] text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-[11px] font-medium text-slate-700"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 text-[13px] text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-1 flex w-full items-center justify-center rounded-lg bg-[#4338CA] py-3 text-[14px] font-medium text-white transition hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
        >
          <span>{loading ? "Signing in..." : "Log In"}</span>
        </button>
      </form>
      <Link
        href="/admin/forgot-password"
        className="mt-4 block text-center text-[13px] font-medium text-indigo-600 hover:text-indigo-700"
      >
        Forgot password?
      </Link>
    </div>
  );
}
