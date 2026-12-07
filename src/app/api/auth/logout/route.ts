
import { NextResponse } from "next/server";
import { createAuthClient } from "@/lib/supabase/server-auth";

export async function POST() {
  try {
    const supabase = await createAuthClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error.message);

      return NextResponse.json(
        { error: "Unable to logout" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout server error:", error);

    return NextResponse.json(
      { error: "Logout failed" },
      { status: 500 }
    );
  }
}
