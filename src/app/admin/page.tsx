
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

type Quiz = {
  id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  is_published: boolean;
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
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [quizTitle, setQuizTitle] = useState("");
  const [quizDescription, setQuizDescription] = useState("");
  const [quizDuration, setQuizDuration] = useState("20");
  const [selectedQuizId, setSelectedQuizId] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctOption, setCorrectOption] = useState("A");
  const [quizBusy, setQuizBusy] = useState(false);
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
  const [resettingStudent, setResettingStudent] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [confirmAdminPassword, setConfirmAdminPassword] = useState("");
  const [changingAdminPassword, setChangingAdminPassword] = useState(false);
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

      const { data: quizData, error: quizError } = await supabase
        .from("quizzes")
        .select("id, title, description, duration_minutes, is_published, created_at")
        .order("created_at", { ascending: false });
      if (quizError) throw quizError;
      setQuizzes(quizData ?? []);
      if (quizData?.length && !selectedQuizId) setSelectedQuizId(quizData[0].id);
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

  const createQuiz = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!quizTitle.trim()) return setError("Enter quiz title.");
    const duration = Number(quizDuration);
    if (!Number.isInteger(duration) || duration < 1 || duration > 240) {
      return setError("Quiz duration must be between 1 and 240 minutes.");
    }
    setQuizBusy(true);
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) { router.replace("/login"); return; }
      const { data, error: insertError } = await supabase.from("quizzes").insert({
        title: quizTitle.trim(),
        description: quizDescription.trim() || null,
        duration_minutes: duration,
        is_published: false,
        created_by: user.id,
      }).select("id").single();
      if (insertError) throw insertError;
      setSelectedQuizId(data.id);
      setQuizTitle("");
      setQuizDescription("");
      setSuccess("Quiz draft created. Now add questions below.");
      await loadDashboard();
    } catch (err) {
      console.error("Quiz create error:", err);
      setError("Quiz create nahi hua. Check Supabase tables/RLS and try again.");
    } finally { setQuizBusy(false); }
  };

  const addQuizQuestion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!selectedQuizId) return setError("Select a quiz first.");
    if (![optionA, optionB, optionC, optionD].every((v) => v.trim())) return setError("Fill all four options.");
    setQuizBusy(true);
    try {
      const { error: insertError } = await supabase.from("quiz_questions").insert({
        quiz_id: selectedQuizId,
        question_text: questionText.trim(),
        option_a: optionA.trim(),
        option_b: optionB.trim(),
        option_c: optionC.trim(),
        option_d: optionD.trim(),
        correct_option: correctOption,
      });
      if (insertError) throw insertError;
      setQuestionText(""); setOptionA(""); setOptionB(""); setOptionC(""); setOptionD(""); setCorrectOption("A");
      setSuccess("Question added to quiz.");
    } catch (err) {
      console.error("Question add error:", err);
      setError("Question add nahi hua. Check quiz_questions table/RLS.");
    } finally { setQuizBusy(false); }
  };

  const toggleQuizPublish = async (quiz: Quiz) => {
    setError(""); setSuccess(""); setQuizBusy(true);
    try {
      const { count, error: countError } = await supabase.from("quiz_questions")
        .select("id", { count: "exact", head: true }).eq("quiz_id", quiz.id);
      if (countError) throw countError;
      if (!quiz.is_published && (!count || count < 1)) return setError("Publish karne se pehle at least 1 question add karein.");
      const { error: updateError } = await supabase.from("quizzes")
        .update({ is_published: !quiz.is_published }).eq("id", quiz.id);
      if (updateError) throw updateError;
      setSuccess(quiz.is_published ? "Quiz unpublished." : "Quiz published for students.");
      await loadDashboard();
    } catch (err) {
      console.error("Quiz publish error:", err);
      setError("Quiz publish status update nahi hua.");
    } finally { setQuizBusy(false); }
  };

  const resetStudentPassword = async (student: Student) => {
    const newPassword = window.prompt(
      `Enter a new password for ${student.full_name} (${student.gu_number}). Minimum 8 characters:`
    );

    if (!newPassword) return;

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    const confirmed = window.confirm(
      `Reset password for ${student.full_name}? They will need to use this new password to login.`
    );

    if (!confirmed) return;

    setResettingStudent(student.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/admin/reset-student-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: student.id, newPassword }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Student password reset failed.");
      }

      setSuccess(`Password reset successfully for ${student.full_name} (${student.gu_number}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Student password reset failed.");
    } finally {
      setResettingStudent("");
    }
  };

  const changeAdminPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newAdminPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (newAdminPassword !== confirmAdminPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setChangingAdminPassword(true);

    try {
      const response = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: newAdminPassword }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Admin password change failed.");
      }

      setSuccess("Admin password changed successfully.");
      setNewAdminPassword("");
      setConfirmAdminPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Admin password change failed.");
    } finally {
      setChangingAdminPassword(false);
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
              <div className="overflow-x-auto"><table className="w-full border-collapse text-left text-sm"><thead><tr className="bg-slate-100"><th className="border p-3">GU Number</th><th className="border p-3">Student Name</th><th className="border p-3">Status</th><th className="border p-3">Action</th></tr></thead><tbody>{students.map((student) => <tr key={student.id}><td className="border p-3">{student.gu_number}</td><td className="border p-3">{student.full_name}</td><td className="border p-3">{student.is_blocked ? <span className="font-semibold text-red-600">Blocked</span> : <span className="font-semibold text-green-600">Active</span>}</td><td className="border p-3"><div className="flex flex-wrap gap-2"><button onClick={() => handleBlock(student)} disabled={updatingStudent === student.id} className={`rounded-lg px-3 py-2 text-xs font-medium disabled:opacity-50 ${student.is_blocked ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{updatingStudent === student.id ? "Updating..." : student.is_blocked ? "Unblock" : "Block"}</button><button onClick={() => resetStudentPassword(student)} disabled={resettingStudent === student.id} className="rounded-lg bg-orange-50 px-3 py-2 text-xs font-medium text-orange-700 disabled:opacity-50">{resettingStudent === student.id ? "Resetting..." : "Reset Password"}</button></div></td></tr>)}</tbody></table></div>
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
          <h3 className="mb-4 text-lg font-bold text-slate-800">Admin Password Settings</h3>
          <p className="mb-4 text-sm text-slate-500">
            Change your own admin login password here. Use at least 8 characters.
          </p>
          <form onSubmit={changeAdminPassword} className="grid gap-3 sm:max-w-xl">
            <input
              type="password"
              autoComplete="new-password"
              placeholder="New password"
              value={newAdminPassword}
              onChange={(e) => setNewAdminPassword(e.target.value)}
              required
              minLength={8}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Confirm new password"
              value={confirmAdminPassword}
              onChange={(e) => setConfirmAdminPassword(e.target.value)}
              required
              minLength={8}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              disabled={changingAdminPassword}
              className="w-fit rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {changingAdminPassword ? "Updating Password..." : "Change Admin Password"}
            </button>
          </form>
        </section>

        <section className="mb-7 rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-4"><h3 className="text-xl font-bold text-slate-800">Quiz Management</h3><p className="text-sm text-slate-500">Create a quiz, add MCQ questions, then publish it for students.</p></div>
          <form onSubmit={createQuiz} className="mb-6 grid gap-3 md:grid-cols-2">
            <input value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} placeholder="Quiz title (e.g. Operating Systems Test)" required className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-500 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            <input value={quizDuration} onChange={(e) => setQuizDuration(e.target.value)} type="number" min="1" max="240" placeholder="Duration in minutes" required className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-500 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            <textarea value={quizDescription} onChange={(e) => setQuizDescription(e.target.value)} placeholder="Quiz instructions / description" className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-500 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 md:col-span-2" rows={2} />
            <button disabled={quizBusy} className="rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{quizBusy ? "Please wait..." : "Create Quiz Draft"}</button>
          </form>
          <div className="mb-5 rounded-lg border border-indigo-100 bg-indigo-50 p-4">
            <h4 className="mb-3 font-semibold text-slate-800">Add MCQ Question</h4>
            <form onSubmit={addQuizQuestion} className="grid gap-3 md:grid-cols-2">
              <select value={selectedQuizId} onChange={(e) => setSelectedQuizId(e.target.value)} required className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 md:col-span-2 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
                <option value="">Select quiz draft</option>{quizzes.map((q) => <option key={q.id} value={q.id}>{q.title} {q.is_published ? "(Published)" : "(Draft)"}</option>)}
              </select>
              <textarea value={questionText} onChange={(e) => setQuestionText(e.target.value)} placeholder="Question text" required rows={3} className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-500 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 md:col-span-2" />
              <input value={optionA} onChange={(e) => setOptionA(e.target.value)} placeholder="Option A" required className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-500 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              <input value={optionB} onChange={(e) => setOptionB(e.target.value)} placeholder="Option B" required className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-500 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              <input value={optionC} onChange={(e) => setOptionC(e.target.value)} placeholder="Option C" required className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-500 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              <input value={optionD} onChange={(e) => setOptionD(e.target.value)} placeholder="Option D" required className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-500 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              <label className="flex items-center gap-3 text-sm font-medium">Correct answer
                <select value={correctOption} onChange={(e) => setCorrectOption(e.target.value)} className="rounded-lg border border-slate-300 bg-white p-2 text-slate-900 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"><option>A</option><option>B</option><option>C</option><option>D</option></select>
              </label>
              <button disabled={quizBusy || !selectedQuizId} className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{quizBusy ? "Saving..." : "Add Question"}</button>
            </form>
          </div>
          <h4 className="mb-3 font-semibold text-slate-800">Existing Quizzes</h4>
          {quizzes.length ? <div className="overflow-x-auto"><table className="w-full border-collapse text-left text-sm"><thead><tr className="bg-slate-100"><th className="border p-3">Quiz</th><th className="border p-3">Duration</th><th className="border p-3">Status</th><th className="border p-3">Action</th></tr></thead><tbody>{quizzes.map((q) => <tr key={q.id}><td className="border p-3"><strong>{q.title}</strong><div className="text-xs text-slate-500">{q.description}</div></td><td className="border p-3">{q.duration_minutes} min</td><td className="border p-3">{q.is_published ? <span className="font-semibold text-green-600">Published</span> : <span className="font-semibold text-orange-600">Draft</span>}</td><td className="border p-3"><button onClick={() => toggleQuizPublish(q)} disabled={quizBusy} className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${q.is_published ? "bg-orange-50 text-orange-700" : "bg-green-50 text-green-700"}`}>{q.is_published ? "Unpublish" : "Publish"}</button></td></tr>)}</tbody></table></div> : <p className="text-sm text-slate-500">No quizzes created yet.</p>}
        </section>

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
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
            className="mb-6 w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => handleBlock(student)}
                                disabled={updatingStudent === student.id}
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
                              <button
                                onClick={() => resetStudentPassword(student)}
                                disabled={resettingStudent === student.id}
                                className="rounded-lg bg-orange-50 px-3 py-2 text-xs font-medium text-orange-700 disabled:opacity-50"
                              >
                                {resettingStudent === student.id
                                  ? "Resetting..."
                                  : "Reset Password"}
                              </button>
                            </div>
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
