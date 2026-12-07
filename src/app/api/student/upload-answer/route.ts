
import { NextResponse } from "next/server";
import { createAuthClient } from "@/lib/supabase/server-auth";
import { createAdminClient as createServiceClient } from "@/lib/supabase/server";;

export async function POST(request: Request) {
  try {
    // Verify logged-in student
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

    // Server-side database client
    const supabaseAdmin = createServiceClient();

    // Check student profile and blocked status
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

    if (profile.is_blocked) {
      await supabaseAuth.auth.signOut();

      return NextResponse.json(
        { error: "Your account has been blocked by admin" },
        { status: 403 }
      );
    }

    // Read submitted form data
    const formData = await request.formData();

    const topicId = formData.get("topicId");
    const files = formData.getAll("photos");

    if (!topicId || typeof topicId !== "string") {
      return NextResponse.json(
        { error: "Topic ID is required" },
        { status: 400 }
      );
    }

    const validFiles = files.filter(
      (file): file is File => file instanceof File && file.size > 0
    );

    if (validFiles.length === 0) {
      return NextResponse.json(
        { error: "Please select answer photos" },
        { status: 400 }
      );
    }

    if (validFiles.length > 10) {
      return NextResponse.json(
        { error: "Maximum 10 photos allowed" },
        { status: 400 }
      );
    }

    // Verify topic exists
    const { data: topic, error: topicError } = await supabaseAdmin
      .from("topics")
      .select("id")
      .eq("id", topicId)
      .single();

    if (topicError || !topic) {
      return NextResponse.json(
        { error: "Topic not found" },
        { status: 404 }
      );
    }

    // Upload photos to private Supabase Storage bucket
    const photoPaths: string[] = [];

    for (const file of validFiles) {
      if (!["image/jpeg", "image/png"].includes(file.type)) {
        return NextResponse.json(
          { error: "Only JPG and PNG images are allowed" },
          { status: 400 }
        );
      }

      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Each photo must be under 5 MB" },
          { status: 400 }
        );
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

      const filePath = `${user.id}/${topicId}/${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabaseAdmin.storage
        .from("answer-photos")
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        console.error("Photo upload error:", uploadError.message);

        return NextResponse.json(
          { error: "Unable to upload answer photos" },
          { status: 500 }
        );
      }

      photoPaths.push(filePath);
    }

    // Save submission record in database
    const { error: submissionError } = await supabaseAdmin
      .from("submissions")
      .insert({
        student_id: user.id,
        topic_id: topicId,
        photo_paths: photoPaths,
        submitted_at: new Date().toISOString(),
      });

    if (submissionError) {
      console.error("Submission database error:", submissionError.message);

      return NextResponse.json(
        { error: "Photos uploaded but submission record could not be saved" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Answer submitted successfully",
      photoCount: photoPaths.length,
    });
  } catch (error) {
    console.error("Upload answer API error:", error);

    return NextResponse.json(
      { error: "Unable to submit answer" },
      { status: 500 }
    );
  }
}
