
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const { resetSecret, newPassword } = await request.json();

    // Temporary endpoint protection
    if (!resetSecret || resetSecret !== process.env.ADMIN_RESET_SECRET) {
      return NextResponse.json(
        { error: "Unauthorized request" },
        { status: 401 }
      );
    }

    // Validate new password
    if (!newPassword || newPassword.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long" },
        { status: 400 }
      );
    }

    // Server-side Supabase Admin client
    const adminClient = createAdminClient();

    // Find admin Auth user by email
    const { data: usersData, error: usersError } =
      await adminClient.auth.admin.listUsers();

    if (usersError) {
      console.error("LIST USERS ERROR:", usersError.message);

      return NextResponse.json(
        { error: "Unable to fetch Auth users" },
        { status: 500 }
      );
    }

    const adminEmail = "salimgada2882000@gmail.com";

    const adminUser = usersData.users.find(
      (user) => user.email?.toLowerCase() === adminEmail.toLowerCase()
    );

    if (!adminUser) {
      return NextResponse.json(
        { error: "Admin Auth user not found" },
        { status: 404 }
      );
    }

    // Update admin password
    const { data, error } = await adminClient.auth.admin.updateUserById(
      adminUser.id,
      {
        password: newPassword,
        email_confirm: true,
      }
    );

    if (error) {
      console.error("PASSWORD UPDATE ERROR:", error.message);

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Admin password updated successfully",
      userId: data.user.id,
    });
  } catch (error) {
    console.error("ADMIN RESET ERROR:", error);

    return NextResponse.json(
      { error: "Password reset failed" },
      { status: 500 }
    );
  }
}
