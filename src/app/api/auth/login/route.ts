
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { createAuthClient } from "@/lib/supabase/server-auth";

export async function POST(request: Request) {
  try {
    const { guNumber, password } = await request.json();

    // Validate input
    if (!guNumber || !password) {
      return NextResponse.json(
        { error: "GU Number and password are required" },
        { status: 400 }
      );
    }

    // Find user profile using GU Number
    const adminClient = createAdminClient();

    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("auth_email, role")
      .eq("gu_number", guNumber.trim().toUpperCase())
      .single();

    // Check profile and email mapping
    if (profileError || !profile?.auth_email) {
      console.error("PROFILE LOOKUP ERROR:", profileError?.message);

      return NextResponse.json(
        { error: "GU Number not found or Auth email is not mapped" },
        { status: 401 }
      );
    }

    // Authenticate user with Supabase Auth
    const supabase = await createAuthClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: profile.auth_email,
      password,
    });

    // Show exact authentication error temporarily for debugging
    if (error || !data.user) {
      console.error("SUPABASE AUTH LOGIN ERROR:", error?.message);

      return NextResponse.json(
        { error: error?.message || "User authentication failed" },
        { status: 401 }
      );
    }

    // Login successful
    return NextResponse.json({
      message: "Login successful",
      role: profile.role,
    });
  } catch (error) {
    console.error("LOGIN SERVER ERROR:", error);

    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
