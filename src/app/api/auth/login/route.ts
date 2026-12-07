import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { createAuthClient } from "@/lib/supabase/server-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const guNumber = body.guNumber;
    const password = body.password;

    // 1. Validate input
    if (!guNumber || !password) {
      return NextResponse.json(
        { error: "GU Number and password are required" },
        { status: 400 }
      );
    }

    const normalizedGuNumber = String(guNumber).trim().toUpperCase();

    // 2. Server-side admin client
    const adminClient = createAdminClient();

    // 3. Find profile using GU Number
    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("id, gu_number, auth_email, role, is_blocked")
      .eq("gu_number", normalizedGuNumber)
      .maybeSingle();

    if (profileError) {
      console.error("PROFILE LOOKUP ERROR:", profileError.message);

      return NextResponse.json(
        { error: "Unable to find user profile" },
        { status: 500 }
      );
    }

    // 4. Check profile exists
    if (!profile || !profile.auth_email) {
      return NextResponse.json(
        { error: "GU Number not found or Auth email is not mapped" },
        { status: 401 }
      );
    }

    // 5. Check blocked status
    if (profile.is_blocked === true) {
      return NextResponse.json(
        {
          error:
            "Your account has been blocked by the administrator. Please contact admin.",
        },
        { status: 403 }
      );
    }

    // 6. Cookie-aware Supabase Auth client
    const supabase = await createAuthClient();

    // 7. Authenticate user
    const { data, error } = await supabase.auth.signInWithPassword({
      email: profile.auth_email.trim(),
      password: String(password),
    });

    // 8. Handle authentication error
    if (error || !data.user) {
      console.error("SUPABASE AUTH LOGIN ERROR:", error?.message);

      return NextResponse.json(
        { error: "Invalid GU Number or password" },
        { status: 401 }
      );
    }

    // 9. Confirm Auth user matches profile
    if (data.user.id !== profile.id) {
      console.error("AUTH USER ID DOES NOT MATCH PROFILE ID");

      await supabase.auth.signOut();

      return NextResponse.json(
        { error: "Authenticated user does not match the profile" },
        { status: 403 }
      );
    }

    // 10. Successful login
    return NextResponse.json({
      message: "Login successful",
      role: profile.role,
      guNumber: profile.gu_number,
    });
  } catch (error) {
    console.error("LOGIN SERVER ERROR:", error);

    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}