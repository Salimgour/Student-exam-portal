
import { NextResponse } from "next/server";
import { createAuthClient } from "@/lib/supabase/server-auth";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    // Verify logged-in admin session
    const authClient = await createAuthClient();
    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please login again." },
        { status: 401 }
      );
    }

    // Verify admin role from profiles
    const adminClient = createAdminClient();

    const { data: adminProfile, error: profileError } =
      await adminClient
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (profileError || adminProfile?.role !== "admin") {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 }
      );
    }

    // Get student ID and new password
    const { studentId, newPassword } = await request.json();

    if (!studentId || !newPassword) {
      return NextResponse.json(
        { error: "Student ID and password are required." },
        { status: 400 }
      );
    }

    if (typeof newPassword !== "string" || newPassword.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    // Verify target student exists and is a student
    const { data: student, error: studentError } =
      await adminClient
        .from("profiles")
        .select("id, role")
        .eq("id", studentId)
        .single();

    if (
      studentError ||
      !student ||
      student.role !== "student"
    ) {
      return NextResponse.json(
        { error: "Student not found." },
        { status: 404 }
      );
    }

    // Update password in Supabase Auth
    const { error: updateError } =
      await adminClient.auth.admin.updateUserById(
        student.id,
        { password: newPassword }
      );

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Student password reset successfully.",
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
