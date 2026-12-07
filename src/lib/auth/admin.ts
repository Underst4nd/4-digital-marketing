import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

type SupabaseServerClient = NonNullable<Awaited<ReturnType<typeof createClient>>>;

export type AdminAuthResult =
  | { authorized: true; user: User }
  | {
      authorized: false;
      reason: "unconfigured" | "unauthenticated" | "forbidden";
    };

export async function isAuthorizedAdminUser(
  user: User,
  supabase: SupabaseServerClient
): Promise<boolean> {
  const adminEmailEnv = process.env.ADMIN_EMAIL?.trim();
  if (adminEmailEnv) {
    const allowedEmails = adminEmailEnv
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const userEmail = user.email?.toLowerCase() ?? "";
    if (allowedEmails.length > 0 && !allowedEmails.includes(userEmail)) {
      console.warn("[admin-auth] Denied: user email is not in ADMIN_EMAIL.");
      return false;
    }
  }

  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("[admin-auth] admin_users lookup failed.", {
      code: error.code,
      message: error.message,
    });
    return false;
  }

  if (!data) {
    console.warn("[admin-auth] Denied: no matching admin_users row.");
    return false;
  }

  return true;
}

export async function getAuthorizedAdmin(): Promise<AdminAuthResult> {
  const supabase = await createClient();
  if (!supabase) {
    return { authorized: false, reason: "unconfigured" };
  }

  // getUser() validates the session JWT with Supabase Auth server
  // so expired or revoked sessions are rejected immediately.
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { authorized: false, reason: "unauthenticated" };
  }

  const allowed = await isAuthorizedAdminUser(user, supabase);
  if (!allowed) {
    return { authorized: false, reason: "forbidden" };
  }

  return { authorized: true, user };
}

export async function requireAuthorizedAdmin(): Promise<User> {
  const result = await getAuthorizedAdmin();

  if (!result.authorized) {
    if (result.reason === "forbidden") {
      redirect("/admin/login?error=unauthorized");
    }
    if (result.reason === "unconfigured") {
      redirect("/admin/login?error=unconfigured");
    }
    redirect("/admin/login?error=session_required");
  }

  return result.user;
}

export async function requireAuthorizedAdminApi(): Promise<
  { user: User; errorResponse: null } | { user: null; errorResponse: NextResponse }
> {
  const result = await getAuthorizedAdmin();

  if (!result.authorized) {
    if (result.reason === "unconfigured") {
      return {
        user: null,
        errorResponse: NextResponse.json(
          { error: "Supabase Auth is not configured." },
          { status: 503 }
        ),
      };
    }

    if (result.reason === "forbidden") {
      return {
        user: null,
        errorResponse: NextResponse.json(
          { error: "Forbidden: administrator privileges required." },
          { status: 403 }
        ),
      };
    }

    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized: valid admin session required." },
        { status: 401 }
      ),
    };
  }

  return { user: result.user, errorResponse: null };
}
