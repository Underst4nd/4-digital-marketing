import { NextResponse } from "next/server";
import { isAuthorizedAdminUser } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

interface LoginPayload {
  email?: unknown;
  password?: unknown;
}

export async function POST(request: Request) {
  let body: LoginPayload;
  try {
    body = (await request.json()) as LoginPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase Auth is not configured in .env.local." },
      { status: 503 }
    );
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const allowed = await isAuthorizedAdminUser(data.user, supabase);
  if (!allowed) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "This account is not authorized for administrator access." },
      { status: 403 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    },
    { status: 200 }
  );
}
