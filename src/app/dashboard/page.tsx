
"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  LogOut,
  Upload,
  FileImage,
  CheckCircle,
} from "lucide-react";

type Student = {
  id: string;
  full_name: string;
  gu_number: string;
  role: string;
  is_blocked: boolean;
};

type Topic = {
  id: string;
  title: string;
  description: string;
  assigned_date: string;
};

export default function Dashboard() {
  const [files, setFiles] = useState<File[]>([]);
  const [student, setStudent] = useState<Student | null>(null);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Verify login session and student status
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch("/api/auth/check-session");

        if (!response.ok) {
          window.location.href = "/login";
          return;
        }

        const result = await response.json();

        if (!result.student || result.student.role !== "student") {
          window.location.href = "/login";
          return;
        }

        setStudent(result.student);

        // Fetch today's topic
        const topicResponse = await fetch("/api/student/today-topic");

        if (topicResponse.ok) {
          const topicResult = await topicResponse.json();
          setTopic(topicResult.topic);
        }
      } catch (error) {
        console.error("Session verification failed:", error);
        window.location.href = "/login";
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  // Select answer photos
  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  // Submit answer photos
  const handleSubmit = async () => {
    if (files.length === 0) {
      alert("Please upload your answer photos!");
      return;
    }

    if (!topic) {
      alert("No topic assigned today!");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();

      formData.append("topicId", topic.id);

      files.forEach((file) => {
        formData.append("photos", file);
      });

      const response = await fetch("/api/student/upload-answer", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.error || "Submission failed");
        return;
      }

      alert("Answer submitted successfully!");

      setFiles([]);
    } catch (error) {
      console.error("Submission error:", error);
      alert("Unable to submit answer. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      window.location.href = "/login";
    }
  };

  // Loading screen
  if (loading || !student) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-lg font-semibold text-blue-600">
          Verifying your account...
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100">
      {/* Navbar */}
      <nav className="flex items-center justify-between bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center gap-2">
          <GraduationCap className="text-blue-600" size={30} />

          <h1 className="text-lg font-bold text-slate-800">
            Student Exam Portal
          </h1>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600"
        >
          <LogOut size={18} />
          Logout
        </button>
      </nav>

      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* Welcome */}
        <div className="mb-7">
          <h2 className="text-2xl font-bold text-slate-800">
            Welcome, {student.full_name}!
          </h2>

          <p className="mt-1 text-slate-500">
            Complete your daily exam preparation.
          </p>
        </div>

        {/* Student Details */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Student Name
            </p>

            <h3 className="mt-2 font-semibold text-slate-800">
              {student.full_name}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              GU Number
            </p>

            <h3 className="mt-2 font-semibold text-slate-800">
              {student.gu_number}
            </h3>
          </div>
        </div>

        {/* Today's Topic */}
        <section className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800">
              <BookOpen className="text-blue-600" />
              Today's Topic
            </h3>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-600">
              Daily Practice
            </span>
          </div>

          <h2 className="text-xl font-bold text-blue-700">
            {topic?.title || "No topic assigned today"}
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            {topic?.description ||
              "Please check again later for today's topic."}
          </p>

          <div className="mt-4 flex items-center gap-2 text-sm text-slate-400">
            <CalendarDays size={17} />

            {topic?.assigned_date
              ? new Date(topic.assigned_date).toLocaleDateString("en-IN")
              : "Not assigned"}
          </div>
        </section>

        {/* Upload Section */}
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="mb-2 text-lg font-bold text-slate-800">
            Submit Your Answer
          </h3>

          <p className="mb-5 text-sm text-slate-500">
            Upload photographs of your handwritten answers.
            You can select multiple images.
          </p>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/50 px-4 py-10 text-center hover:bg-blue-50">
            <Upload size={35} className="mb-3 text-blue-600" />

            <span className="font-semibold text-slate-700">
              Click to upload photos
            </span>

            <span className="mt-2 text-xs text-slate-400">
              PNG, JPG or JPEG
            </span>

            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              multiple
              onChange={handleUpload}
              className="hidden"
            />
          </label>

          {/* Selected Files */}
          {files.length > 0 && (
            <div className="mt-5 space-y-3">
              <h4 className="font-semibold text-slate-700">
                Selected Photos ({files.length})
              </h4>

              {files.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-lg bg-slate-50 p-3"
                >
                  <FileImage className="text-blue-600" />

                  <span className="flex-1 truncate text-sm">
                    {file.name}
                  </span>

                  <CheckCircle
                    className="text-green-600"
                    size={18}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={uploading || !topic}
            className="mt-6 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {uploading ? "Uploading Answers..." : "Submit Answer"}
          </button>
        </section>
      </div>
    </main>
  );
}
