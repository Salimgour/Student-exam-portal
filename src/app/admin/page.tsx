
"use client";

import { useState } from "react";
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Users,
  FileImage,
  LogOut,
  PlusCircle,
  CalendarDays
} from "lucide-react";

export default function AdminDashboard() {
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [publishedTopic, setPublishedTopic] = useState("");
  const [publishedDescription, setPublishedDescription] = useState("");

  const handlePublish = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!topic.trim()) {
      alert("Please enter a topic!");
      return;
    }

    setPublishedTopic(topic);
    setPublishedDescription(description);

    alert("Topic published in this demo!");

    setTopic("");
    setDescription("");
  };

  return (
    <main className="min-h-screen bg-slate-100">

      {/* Navbar */}
      <nav className="flex items-center justify-between bg-white px-6 py-4 shadow-sm">

        <div className="flex items-center gap-2">
          <GraduationCap size={30} className="text-blue-600" />

          <h1 className="text-lg font-bold text-slate-800">
            Exam Portal Admin
          </h1>
        </div>

        <button
          onClick={() => window.location.href = "/login"}
          className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600"
        >
          <LogOut size={18} />
          Logout
        </button>

      </nav>

      <div className="mx-auto max-w-6xl px-4 py-8">

        {/* Heading */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800">
            Admin Dashboard
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Manage daily topics and student submissions.
          </p>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid gap-5 sm:grid-cols-3">

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <Users className="mb-3 text-blue-600" size={28} />
            <p className="text-sm text-slate-500">Total Students</p>
            <h3 className="mt-1 text-2xl font-bold">--</h3>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <BookOpen className="mb-3 text-green-600" size={28} />
            <p className="text-sm text-slate-500">Published Topics</p>
            <h3 className="mt-1 text-2xl font-bold">--</h3>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <FileImage className="mb-3 text-orange-500" size={28} />
            <p className="text-sm text-slate-500">Submissions</p>
            <h3 className="mt-1 text-2xl font-bold">--</h3>
          </div>

        </div>

        {/* Publish Topic */}
        <section className="mb-7 rounded-xl bg-white p-6 shadow-sm">

          <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-slate-800">
            <PlusCircle className="text-blue-600" />
            Publish Today's Topic
          </h3>

          <form onSubmit={handlePublish} className="space-y-4">

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Topic Title
              </label>

              <input
                type="text"
                placeholder="Enter today's topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Topic Description / Instructions
              </label>

              <textarea
                placeholder="Write instructions for students..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              <PlusCircle size={18} />
              Publish Topic
            </button>

          </form>

        </section>

        {/* Current Topic */}
        <section className="rounded-xl bg-white p-6 shadow-sm">

          <h3 className="mb-4 text-lg font-bold text-slate-800">
            Current Published Topic
          </h3>

          {publishedTopic ? (
            <div className="rounded-lg bg-blue-50 p-5">
              <h4 className="text-lg font-bold text-blue-700">
                {publishedTopic}
              </h4>

              <p className="mt-2 text-sm text-slate-600">
                {publishedDescription || "No additional instructions."}
              </p>

              <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <CalendarDays size={15} />
                Current demo session
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              No topic published in this demo session.
            </p>
          )}

        </section>

      </div>

    </main>
  );
}
