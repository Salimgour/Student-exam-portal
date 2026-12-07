
import { NextResponse } from "next/server";
import { createAuthClient } from "@/lib/supabase/server-auth";
import { createAdminClient as createServiceClient } from "@/lib/supabase/server";
export async function GET() {
  try {
    // Verify login
    const supabaseAuth = await createAuthClient();

    const {
      data: { user },
      error: authError,
    } = await supabaseAuth.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please login first" },
        { status: 401 }
      );
    }

    // Service client
    const supabaseAdmin = createServiceClient();

    // Verify student profile
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("id, role, is_blocked")
      .eq("id", user.id)
      .single();

    if (profileError || !profile || profile.role !== "student") {
      return NextResponse.json(
        { error: "Student profile not found" },
        { status: 403 }
      );
    }

    // Reject blocked student
    if (profile.is_blocked) {
      await supabaseAuth.auth.signOut();

      return NextResponse.json(
        { error: "Your account has been blocked by admin" },
        { status: 403 }
      );
    }

    // Get today's date in Indian timezone
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    // Fetch today's assigned topic
    const { data: topic, error: topicError } = await supabaseAdmin
      .from("topics")
      .select("id, title, description, assigned_date")
      .eq("assigned_date", today)
      .maybeSingle();

    if (topicError) {
      console.error("Topic fetch error:", topicError.message);

      return NextResponse.json(
        { error: "Unable to fetch today's topic" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      topic: topic ?? null,
    });
  } catch (error) {
    console.error("Today's topic API error:", error);

    return NextResponse.json(
      { error: "Unable to load today's topic" },
      { status: 500 }
    );
  }
}
