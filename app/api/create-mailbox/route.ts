import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const functionUrl = process.env.SUPABASE_FUNCTION_URL;

if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL env var is required");
}

if (!serviceRoleKey) {
  throw new Error("SUPABASE_SERVICE_ROLE_KEY env var is required");
}

if (!functionUrl) {
  throw new Error("SUPABASE_FUNCTION_URL env var is required");
}

const supabaseFunctionUrl = functionUrl;

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") ?? req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing access token" }, { status: 401 });
    }

    const accessToken = authHeader.slice("Bearer ".length);

    const [{ data: userData, error: userError }, body] = await Promise.all([
      supabaseAdmin.auth.getUser(accessToken),
      req.json().catch(() => ({})),
    ] as const);

    if (userError || !userData?.user) {
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
    }

    const user = userData.user;
    const userName = (body?.userName as string | undefined) ?? (user.user_metadata?.full_name as string | undefined);

    const functionResponse = await fetch(supabaseFunctionUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serviceRoleKey}`,
      },
      body: JSON.stringify({
        userId: user.id,
        userEmail: user.email,
        userName,
      }),
      cache: "no-store",
    });

    const payload = await functionResponse.json().catch(() => ({ success: false, error: "Unexpected response" }));

    return NextResponse.json(payload, { status: functionResponse.status });
  } catch (error) {
    console.error("/api/create-mailbox error", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
