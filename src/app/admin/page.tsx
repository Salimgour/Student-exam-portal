
"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  BookOpen,
  Users,
  FileImage,
  LogOut,
  PlusCircle,
  CalendarDays,
  Loader2,
  RefreshCw,
  Eye,
  ShieldBan,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Topic = {
  id: string;
  title: string;
  description: string | null;
  assigned_date: string;
  created_at: string;
};

type Student = {
  id: string;
  gu_number: string;
  full_name: string;
  role: string;
  is_blocked: boolean;
};

type RegistryStudent = {
  id: string;
  gu_number: string;
  is_registered: boolean;
};

type Submission = {
  id: string;
  student_id: string;
  topic_id: string;
  photo_paths: string[];
  submitted_at: string;
};

type SubmissionView = Submission & {
  student?: Student;
  photoUrls: string[];
};

export default function AdminDashboard() {
  const router = useRouter();
  const supabase = createClient();

  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");

  const [totalStudents, setTotalStudents] = useState(0);
  const [registeredStudents, setRegisteredStudents] = useState(0);
  const [pendingStudents, setPendingStudents] = useState(0);
  const [totalTopics, setTotalTopics] = useState(0);
  const [totalSubmissions, setTotalSubmissions] = useState(0);

  const [topics, setTopics] = useState<Topic[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [registryStudents, setRegistryStudents] = useState<RegistryStudent[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionView[]>([]);

  const [selectedTopic, setSelectedTopic] = useState("");
  const [submissionLoading, setSubmissionLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingStudent, setUpdatingStudent] = useState("");
  const [dashboardView, setDashboardView] = useState<"registered" | "pending" | "submissions" | "topics" | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profileError || profile?.role !== "admin") {
        router.replace("/dashboard");
        return;
      }

      const { count: total, error: totalError } = await supabase
        .from("student_registry")
        .select("*", { count: "exact", head: true });

      if (totalError) throw totalError;

      const { count: registered, error: registeredError } =
        await supabase
          .from("student_registry")
          .select("*", { count: "exact", head: true })
          .eq("is_registered", true);

      if (registeredError) throw registeredError;

      const { count: pending, error: pendingError } =
        await supabase
          .from("student_registry")
          .select("*", { count: "exact", head: true })
          .eq("is_registered", false);

      if (pendingError) throw pendingError;

      const { data: topicData, error: topicError } = await supabase
        .from("topics")
        .select("id, title, description, assigned_date, created_at")
        .order("assigned_date", { ascending: false });

      if (topicError) throw topicError;

      const { count: submissionCount, error: submissionError } =
        await supabase
          .from("submissions")
          .select("*", { count: "exact", head: true });

      if (submissionError) throw submissionError;

      const { data: studentData, error: studentError } =
        await supabase
          .from("profiles")
          .select("id, gu_number, full_name, role, is_blocked")
          .eq("role", "student")
          .order("gu_number");

      if (studentError) throw studentError;

      const { data: registryData, error: registryError } = await supabase
  .from("student_registry")
  .select("id, gu_number, is_registered")
  .order("gu_number");

if (registryError) throw registryError;

      setTotalStudents(total ?? 0);
      setRegisteredStudents(registered ?? 0);
      setPendingStudents(pending ?? 0);
      setTopics(topicData ?? []);
      setTotalTopics(topicData?.length ?? 0);
      setTotalSubmissions(submissionCount ?? 0);
      setStudents(studentData ?? []);
      setRegistryStudents(registryData ?? []);

      if (topicData?.length && !selectedTopic) {
        setSelectedTopic(topicData[0].id);
      }
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError("Dashboard data load nahi hua. Please refresh.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadSubmissions = async (topicId: string) => {
    if (!topicId) {
      setSubmissions([]);
      return;
    }

    setSubmissionLoading(true);
    setError("");

    try {
      const { data, error: submissionError } = await supabase
        .from("submissions")
        .select("id, student_id, topic_id, photo_paths, submitted_at")
        .eq("topic_id", topicId)
        .order("submitted_at", { ascending: false });

      if (submissionError) throw submissionError;

      const rows = (data ?? []) as Submission[];

      const mapped = await Promise.all(
        rows.map(async (submission) => {
          const photoPaths = submission.photo_paths ?? [];

          const photoUrls = await Promise.all(
            photoPaths.map(async (path) => {
              try {
                const response = await fetch("/api/admin/photo-url", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({ path }),
                });

                const result = await response.json().catch(() => null);
                if (!response.ok || !result?.url) {
                  console.error("Photo URL API failed:", response.status, result);
                  return "";
                }
                return String(result.url);
              } catch {
                return "";
              }
            })
          );

          return {
            ...submission,
            student: students.find(
              (student) => student.id === submission.student_id
            ),
            photoUrls: photoUrls.filter(Boolean),
          };
        })
      );

      setSubmissions(mapped);
    } catch (err) {
      console.error("Submission loading error:", err);
      setError("Submissions load nahi hui. Please refresh.");
    } finally {
      setSubmissionLoading(false);
    }
  };

  useEffect(() => {
    if (selectedTopic && students.length > 0) {
      loadSubmissions(selectedTopic);
    }
  }, [selectedTopic, students]);

  const handlePublish = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!topic.trim()) {
      setError("Please enter a topic title.");
      return;
    }

    setPublishing(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const today = new Date();
      const assignedDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
      ].join("-");

      const { error: insertError } = await supabase
        .from("topics")
        .insert({
          title: topic.trim(),
          description: description.trim(),
          assigned_date: assignedDate,
          created_by: user.id,
        });

      if (insertError) throw insertError;

      setSuccess("Topic successfully published!");
      setTopic("");
      setDescription("");

      await loadDashboard();
    } catch (err) {
      console.error("Topic publishing error:", err);
      setError("Topic publish nahi hua. Please try again.");
    } finally {
      setPublishing(false);
    }
  };

  const handleBlock = async (student: Student) => {
    const action = student.is_blocked ? "unblock" : "block";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${student.full_name}?`
    );

    if (!confirmed) return;

    setUpdatingStudent(student.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/admin/block-student", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studentId: student.id,
          blocked: !student.is_blocked,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to update student");
      }

      setStudents((previous) =>
        previous.map((item) =>
          item.id === student.id
            ? { ...item, is_blocked: !item.is_blocked }
            : item
        )
      );

      setSuccess(
        student.is_blocked
          ? "Student unblocked successfully."
          : "Student blocked successfully."
      );
    } catch (err) {
      console.error("Block status error:", err);
      setError(
        err instanceof Error ? err.message : "Status update failed."
      );
    } finally {
      setUpdatingStudent("");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  };

  const submittedIds = new Set(
    submissions.map((submission) => submission.student_id)
  );

  const submittedStudents = students.filter((student) =>
    submittedIds.has(student.id)
  );

  const notSubmittedStudents = students.filter(
    (student) => !submittedIds.has(student.id)
  );

  const selectedTopicData = topics.find(
    (item) => item.id === selectedTopic
  );

  return (
    <main className="min-h-screen bg-slate-100">
      <nav className="flex items-center justify-between bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center gap-2">
          <GraduationCap size={30} className="text-blue-600" />
          <h1 className="text-lg font-bold text-slate-800">
            Exam Portal Admin
          </h1>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600 hover:bg-red-100"
        >
          <LogOut size={18} />
          Logout
        </button>
      </nav>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Admin Dashboard
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Manage daily topics, students and submissions.
            </p>
          </div>

          <button
            onClick={loadDashboard}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            icon={<Users className="mb-3 text-blue-600" size={28} />}
            title="Total Students"
            value={loading ? "--" : totalStudents}
          />
          <StatCard
            icon={<Users className="mb-3 text-green-600" size={28} />}
            title="Registered"
            value={loading ? "--" : registeredStudents}
            onClick={() => setDashboardView(dashboardView === "registered" ? null : "registered")}
            active={dashboardView === "registered"}
          />
          <StatCard
            icon={<Users className="mb-3 text-orange-500" size={28} />}
            title="Pending Registration"
            value={loading ? "--" : pendingStudents}
            onClick={() => setDashboardView(dashboardView === "pending" ? null : "pending")}
            active={dashboardView === "pending"}
          />
          <StatCard
            icon={<BookOpen className="mb-3 text-purple-600" size={28} />}
            title="Published Topics"
            value={loading ? "--" : totalTopics}
            onClick={() => setDashboardView(dashboardView === "topics" ? null : "topics")}
            active={dashboardView === "topics"}
          />
          <StatCard
            icon={<FileImage className="mb-3 text-pink-600" size={28} />}
            title="Submissions"
            value={loading ? "--" : totalSubmissions}
            onClick={() => setDashboardView(dashboardView === "submissions" ? null : "submissions")}
            active={dashboardView === "submissions"}
          />
        </div>

        {dashboardView && (
          <section className="mb-7 rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-800">
                {dashboardView === "registered" ? "Registered Students" : dashboardView === "pending" ? "Pending Registration GU Numbers" : dashboardView === "topics" ? "Published Topics" : "Topic Submissions"}
              </h3>
              <button onClick={() => setDashboardView(null)} className="rounded-lg border px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">Close List</button>
            </div>
            {dashboardView === "registered" && (students.length ? (
              <div className="overflow-x-auto"><table className="w-full border-collapse text-left text-sm"><thead><tr className="bg-slate-100"><th className="border p-3">GU Number</th><th className="border p-3">Student Name</th><th className="border p-3">Status</th><th className="border p-3">Action</th></tr></thead><tbody>{students.map((student) => <tr key={student.id}><td className="border p-3">{student.gu_number}</td><td className="border p-3">{student.full_name}</td><td className="border p-3">{student.is_blocked ? <span className="font-semibold text-red-600">Blocked</span> : <span className="font-semibold text-green-600">Active</span>}</td><td className="border p-3"><button onClick={() => handleBlock(student)} disabled={updatingStudent === student.id} className={`rounded-lg px-3 py-2 text-xs font-medium disabled:opacity-50 ${student.is_blocked ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{updatingStudent === student.id ? "Updating..." : student.is_blocked ? "Unblock" : "Block"}</button></td></tr>)}</tbody></table></div>
            ) : <p className="text-sm text-slate-500">No registered student profiles found.</p>)}
            {dashboardView === "pending" && (registryStudents.filter((item) => !item.is_registered).length ? (
              <div className="overflow-x-auto"><table className="w-full border-collapse text-left text-sm"><thead><tr className="bg-slate-100"><th className="border p-3">S.No.</th><th className="border p-3">GU Number</th><th className="border p-3">Registration Status</th></tr></thead><tbody>{registryStudents.filter((item) => !item.is_registered).map((student, index) => <tr key={student.id}><td className="border p-3">{index + 1}</td><td className="border p-3">{student.gu_number}</td><td className="border p-3 font-semibold text-orange-600">Pending</td></tr>)}</tbody></table></div>
            ) : <p className="text-sm text-slate-500">No pending GU numbers.</p>)}
            {dashboardView === "topics" && (topics.length ? (
              <div className="space-y-4">
                {topics.map((item) => (
                  <article key={item.id} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                    <h4 className="text-lg font-bold text-blue-700">{item.title}</h4>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                      {item.description || "No additional instructions."}
                    </p>
                    <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                      <CalendarDays size={15} /> Topic Date: {item.assigned_date}
                    </p>
                  </article>
                ))}
              </div>
            ) : <p className="text-sm text-slate-500">No topics have been published yet.</p>)}
            {dashboardView === "submissions" && (submissions.length ? (
              <div className="space-y-4">{submissions.map((submission) => <div key={submission.id} className="rounded-lg border p-4"><p className="font-semibold">{submission.student?.full_name || "Profile not found"} ({submission.student?.gu_number || "GU unknown"})</p><p className="text-sm text-slate-500">Submitted: {new Date(submission.submitted_at).toLocaleString("en-IN")}</p><div className="mt-3 flex flex-wrap gap-3">
                  {submission.photoUrls.map((url, index) => (
                    <a key={`${submission.id}-${index}`} href={url} target="_blank" rel="noopener noreferrer">
                      <img src={url} alt={`Answer ${index + 1}`} className="h-28 w-28 rounded border object-cover" />
                    </a>
                  ))}
                  {submission.photoUrls.length === 0 && (
                    <p className="text-sm text-red-600">Photo URL generate nahi hua. /api/admin/photo-url route check karein.</p>
                  )}
                </div></div>)}</div>
            ) : <p className="text-sm text-slate-500">No submissions loaded for selected topic. Choose a topic below to view submissions.</p>)}
          </section>
        )}

        <section className="mb-7 rounded-xl bg-white p-6 shadow-sm">
          <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-slate-800">
            <PlusCircle className="text-blue-600" />
            Publish Today&apos;s Topic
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
              disabled={publishing}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {publishing ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <PlusCircle size={18} />
                  Publish Topic
                </>
              )}
            </button>
          </form>
        </section>

        <section className="mb-7 rounded-xl bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-bold text-slate-800">
            Student Submission Management
          </h3>

          <label className="mb-2 block text-sm font-medium text-slate-700">
            Select Topic
          </label>

          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="mb-6 w-full rounded-lg border border-slate-300 bg-white p-3"
          >
            <option value="">Choose a topic</option>
            {topics.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title} - {item.assigned_date}
              </option>
            ))}
          </select>

          {selectedTopicData && (
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-blue-50 p-4">
                <p className="text-sm text-blue-700">Total Students</p>
                <h4 className="text-2xl font-bold text-blue-900">
                  {students.length}
                </h4>
              </div>
              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-sm text-green-700">Submitted</p>
                <h4 className="text-2xl font-bold text-green-900">
                  {submittedStudents.length}
                </h4>
              </div>
              <div className="rounded-lg bg-orange-50 p-4">
                <p className="text-sm text-orange-700">Not Submitted</p>
                <h4 className="text-2xl font-bold text-orange-900">
                  {notSubmittedStudents.length}
                </h4>
              </div>
            </div>
          )}

          {submissionLoading ? (
            <div className="flex items-center gap-2 py-6 text-slate-500">
              <Loader2 size={18} className="animate-spin" />
              Loading submissions...
            </div>
          ) : selectedTopic ? (
            <>
                            <h4 className="mb-4 text-lg font-bold text-orange-700">
                Not Submitted Students
              </h4>


              {notSubmittedStudents.length === 0 ? (
                <p className="text-sm text-slate-500">
                  All registered students have submitted.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-slate-100 text-slate-600">
                        <th className="p-3">GU Number</th>
                        <th className="p-3">Student Name</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {notSubmittedStudents.map((student) => (
                        <tr
                          key={student.id}
                          className="border-b border-slate-200"
                        >
                          <td className="p-3">{student.gu_number}</td>
                          <td className="p-3">{student.full_name}</td>
                          <td className="p-3">
                            {student.is_blocked ? (
                              <span className="text-red-600">Blocked</span>
                            ) : (
                              <span className="text-orange-600">
                                Not Submitted
                              </span>
                            )}
                          </td>
                          <td className="p-3">
                            <button
                              onClick={() => handleBlock(student)}
                              disabled={
                                updatingStudent === student.id
                              }
                              className={`rounded-lg px-3 py-2 text-xs font-medium disabled:opacity-50 ${
                                student.is_blocked
                                  ? "bg-green-50 text-green-700"
                                  : "bg-red-50 text-red-700"
                              }`}
                            >
                              {updatingStudent === student.id
                                ? "Updating..."
                                : student.is_blocked
                                  ? "Unblock"
                                  : "Block"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-slate-500">
              Publish a topic first to view student submissions.
            </p>
          )}
        </section>


      </div>
    </main>
  );
}

function StatCard({
  icon,
  title,
  value,
  onClick,
  active = false,
}: {
  icon: ReactNode;
  title: string;
  value: string | number;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} className={`w-full rounded-xl bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${onClick ? "cursor-pointer" : "cursor-default"} ${active ? "ring-2 ring-blue-500" : ""}`}>
      {icon}
      <p className="text-sm text-slate-500">{title}{onClick && <span className="ml-2 text-xs text-blue-600">Click to view</span>}</p>
      <h3 className="mt-1 text-2xl font-bold text-slate-800">{value}</h3>
    </button>
  );
}
