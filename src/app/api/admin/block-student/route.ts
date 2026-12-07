
import { NextResponse } from "next/server";
import { createAuthClient } from "@/lib/supabase/server-auth";
import { createAdminClient as createServiceClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    // Verify logged-in user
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

    // Verify admin role
    const { data: profile } = await supabaseAuth
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    // Read request
    const { studentId, blocked } = await request.json();

    if (!studentId || typeof blocked !== "boolean") {
      return NextResponse.json(
        { error: "Invalid request" },
        { status: 400 }
      );
    }

    // Update through server-only service role client
    const supabaseAdmin = createServiceClient();

    const { error } = await supabaseAdmin
      .from("profiles")
      .update({ is_blocked: blocked })
      .eq("id", studentId)
      .eq("role", "student");

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: blocked
        ? "Student blocked successfully"
        : "Student unblocked successfully",
    });
  } catch (error) {
    console.error("Block student API error:", error);

    return NextResponse.json(
      { error: "Unable to update student status" },
      { status: 500 }
    );
  }
}
