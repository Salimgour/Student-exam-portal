
import { NextResponse } from "next/server";
import { createAuthClient } from "@/lib/supabase/server-auth";
import { createAdminClient as createServiceClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    // 1. Verify logged-in user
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

    // 2. Verify admin role
    const { data: profile, error: profileError } = await supabaseAuth
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    // 3. Get photo path from request
    const body = await request.json();
    const { path } = body;

    if (
      typeof path !== "string" ||
      !path.trim() ||
      path.includes("..") ||
      path.startsWith("/")
    ) {
      return NextResponse.json(
        { error: "Invalid photo path" },
        { status: 400 }
      );
    }

    // 4. Create Supabase Admin Client
    const supabaseAdmin = createServiceClient();

    // 5. Generate signed URL for private storage
    const { data, error } = await supabaseAdmin.storage
      .from("answer-photos")
      .createSignedUrl(path, 300);

    if (error) {
      console.error("Supabase signed URL error:", error.message);

      return NextResponse.json(
        { error: "Unable to generate photo URL" },
        { status: 500 }
      );
    }

    // 6. Return photo URL
    return NextResponse.json({
      success: true,
      url: data.signedUrl,
    });
  } catch (error) {
    console.error("Photo URL API error:", error);

    return NextResponse.json(
      { error: "Unable to load photo" },
      { status: 500 }
    );
  }
}
