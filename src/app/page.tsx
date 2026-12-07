
import Link from "next/link";
import {
  GraduationCap,
  BookOpen,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-6xl">

        <header className="text-center mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-sm text-blue-200 mb-6">
            <Sparkles size={16} />
            Student Exam Preparation Portal
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
            Welcome to{" "}
            <span className="text-blue-400">Exam Portal</span>
          </h1>

          <p className="mt-5 text-slate-300 text-lg max-w-2xl mx-auto">
            Learn daily, practice your answers, and prepare for your
            examinations with confidence.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <Link
            href="/login"
            className="group rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl hover:bg-blue-500/10 hover:border-blue-400/50 transition-all hover:-translate-y-2"
          >
            <div className="w-16 h-16 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-6">
              <BookOpen size={32} />
            </div>

            <h2 className="text-2xl font-bold mb-3">
              Student Login
            </h2>

            <p className="text-slate-400 mb-8">
              Login to access daily topics, submit handwritten answers,
              and track your preparation.
            </p>

            <div className="flex items-center gap-2 text-blue-400 font-semibold">
              Login as Student
              <ArrowRight className="group-hover:translate-x-2 transition-transform" />
            </div>
          </Link>

          <Link
            href="/register"
            className="group rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl hover:bg-emerald-500/10 hover:border-emerald-400/50 transition-all hover:-translate-y-2"
          >
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-6">
              <GraduationCap size={32} />
            </div>

            <h2 className="text-2xl font-bold mb-3">
              Student Registration
            </h2>

            <p className="text-slate-400 mb-8">
              Register your account to join the portal and start
              your exam preparation.
            </p>

            <div className="flex items-center gap-2 text-emerald-400 font-semibold">
              Create Account
              <ArrowRight className="group-hover:translate-x-2 transition-transform" />
            </div>
          </Link>

          <Link
            href="/login"
            className="group rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl hover:bg-purple-500/10 hover:border-purple-400/50 transition-all hover:-translate-y-2"
          >
            <div className="w-16 h-16 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-6">
              <ShieldCheck size={32} />
            </div>

            <h2 className="text-2xl font-bold mb-3">
              Admin Login
            </h2>

            <p className="text-slate-400 mb-8">
              Access the administration dashboard to manage students,
              topics, and submissions.
            </p>

            <div className="flex items-center gap-2 text-purple-400 font-semibold">
              Login as Admin
              <ArrowRight className="group-hover:translate-x-2 transition-transform" />
            </div>
          </Link>

        </div>

        <footer className="text-center mt-14 text-slate-500 text-sm">
          Student Exam Preparation Portal © 2026
        </footer>

      </div>
    </main>
  );
}
