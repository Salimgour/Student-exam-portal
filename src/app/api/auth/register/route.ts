
import { NextResponse } from "next/server";
import { createAdminClient as createServiceClient } from "@/lib/supabase/server";
export async function POST(request: Request) {
  const supabaseAdmin = createServiceClient();

  try {
    const { guNumber, fullName, password } = await request.json();

    if (!guNumber || !fullName || !password) {
      return NextResponse.json(
        { error: "GU Number, Full Name and Password are required" },
        { status: 400 }
      );
    }

    const cleanGuNumber = String(guNumber).trim().toUpperCase();
    const cleanFullName = String(fullName).trim();

    if (cleanFullName.length < 2 || String(password).length < 6) {
      return NextResponse.json(
        { error: "Name must be valid and password must be at least 6 characters" },
        { status: 400 }
      );
    }

    // 1. Check GU Number in admin registry
    const { data: registry, error: registryError } = await supabaseAdmin
      .from("student_registry")
      .select("id, gu_number, is_registered")
      .eq("gu_number", cleanGuNumber)
      .maybeSingle();

    if (registryError) throw registryError;

    if (!registry) {
      return NextResponse.json(
        { error: "GU Number not found. Contact Admin." },
        { status: 404 }
      );
    }

    // 2. Check if already registered
    if (registry.is_registered) {
      return NextResponse.json(
        { error: "This GU Number is already registered. Please login." },
        { status: 409 }
      );
    }

    // 3. Create internal email mapping for Supabase Auth
    const authEmail = `${cleanGuNumber.toLowerCase()}@student-portal.local`;

    // 4. Create Supabase Auth user
    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email: authEmail,
        password: String(password),
        email_confirm: true,
        user_metadata: {
          gu_number: cleanGuNumber,
          full_name: cleanFullName,
        },
      });

    if (authError) {
      console.error("Auth registration error:", authError.message);
      return NextResponse.json(
        { error: "Unable to create account. Please contact Admin." },
        { status: 500 }
      );
    }

    const userId = authData.user.id;

    // 5. Create student profile
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .insert({
        id: userId,
        gu_number: cleanGuNumber,
        full_name: cleanFullName,
        role: "student",
        auth_email: authEmail,
        is_blocked: false,
      });

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(userId);
      console.error("Profile creation error:", profileError.message);

      return NextResponse.json(
        { error: "Unable to save student profile." },
        { status: 500 }
      );
    }

    // 6. Mark GU Number as registered
    const { error: updateError } = await supabaseAdmin
      .from("student_registry")
      .update({ is_registered: true })
      .eq("id", registry.id)
      .eq("is_registered", false);

    if (updateError) {
      await supabaseAdmin.from("profiles").delete().eq("id", userId);
      await supabaseAdmin.auth.admin.deleteUser(userId);

      console.error("Registry update error:", updateError.message);

      return NextResponse.json(
        { error: "Unable to complete registration." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Registration successful. Please login.",
    });
  } catch (error) {
    console.error("Registration API error:", error);

    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
