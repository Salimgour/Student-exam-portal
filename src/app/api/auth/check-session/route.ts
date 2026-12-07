
import { NextResponse } from "next/server";
import { createAuthClient } from "@/lib/supabase/server-auth";
import { createAdminClient as createServiceClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabaseAuth = await createAuthClient();

    const {
      data: { user },
      error: authError,
    } = await supabaseAuth.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const supabaseAdmin = createServiceClient();

    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("id, gu_number, full_name, role, is_blocked")
      .eq("id", user.id)
      .single();

    if (error || !profile) {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 404 }
      );
    }

    if (profile.is_blocked) {
      await supabaseAuth.auth.signOut();

      return NextResponse.json(
        { error: "Your account has been blocked by admin" },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      student: profile,
    });
  } catch (error) {
    console.error("Session verification error:", error);

    return NextResponse.json(
      { error: "Session verification failed" },
      { status: 500 }
    );
  }
}
