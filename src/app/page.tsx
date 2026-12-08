
import Link from "next/link";
import {
  GraduationCap,
  BookOpen,
  ArrowRight,
  Sparkles,
  Brain,
} from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white flex items-center justify-center px-5 py-12">

      <div className="w-full max-w-7xl mx-auto">

        {/* Header */}
        <header className="text-center mb-14">

          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-400/10 px-5 py-2 text-sm text-blue-200 mb-7">
            <Sparkles size={16} />
            Student Exam Preparation Portal
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Welcome to
            <span className="block mt-3 bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              Exam Preparation Portal
            </span>
          </h1>

          <p className="mt-6 text-slate-300 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Learn daily, practice your answers, and prepare for
            your examinations with confidence.
          </p>

        </header>

        {/* Portal Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">

          {/* Student Login */}
          <Link
            href="/login"
            className="group min-h-[320px] flex flex-col rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-blue-400/50 hover:bg-blue-500/10 hover:shadow-2xl hover:shadow-blue-950/30"
          >

            <div className="w-16 h-16 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-7 group-hover:bg-blue-500/30 transition">
              <BookOpen size={34} />
            </div>

            <h2 className="text-2xl font-bold mb-4">
              Student Login
            </h2>

            <p className="text-slate-400 leading-relaxed">
              Login to your account and access daily topics,
              submit handwritten answers, and track your
              exam preparation.
            </p>

            <div className="mt-auto pt-8 flex items-center justify-between text-blue-400 font-semibold">
              <span>Login to Portal</span>
              <ArrowRight
                size={22}
                className="group-hover:translate-x-2 transition-transform"
              />
            </div>

          </Link>

          {/* Student Registration */}
          <Link
            href="/register"
            className="group min-h-[320px] flex flex-col rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-emerald-400/50 hover:bg-emerald-500/10 hover:shadow-2xl hover:shadow-emerald-950/30"
          >

            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-7 group-hover:bg-emerald-500/30 transition">
              <GraduationCap size={34} />
            </div>

            <h2 className="text-2xl font-bold mb-4">
              Student Registration
            </h2>

            <p className="text-slate-400 leading-relaxed">
              Create your student account, join the portal,
              and start your daily exam preparation journey.
            </p>

            <div className="mt-auto pt-8 flex items-center justify-between text-emerald-400 font-semibold">
              <span>Create Account</span>
              <ArrowRight
                size={22}
                className="group-hover:translate-x-2 transition-transform"
              />
            </div>

          </Link>

          {/* Practice Quiz */}
          <Link
            href="/quiz"
            className="group min-h-[320px] flex flex-col rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-purple-400/50 hover:bg-purple-500/10 hover:shadow-2xl hover:shadow-purple-950/30"
          >

            <div className="w-16 h-16 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-7 group-hover:bg-purple-500/30 transition">
              <Brain size={34} />
            </div>

            <h2 className="text-2xl font-bold mb-4">
              Practice Quiz
            </h2>

            <p className="text-slate-400 leading-relaxed">
              Practice Computer Science MCQs, test your knowledge,
              answer timed questions, and check your score instantly.
              No login or registration required.
            </p>

            <div className="mt-auto pt-8 flex items-center justify-between text-purple-400 font-semibold">
              <span>Start Quiz</span>
              <ArrowRight
                size={22}
                className="group-hover:translate-x-2 transition-transform"
              />
            </div>

          </Link>

        </div>

        {/* Footer */}
        <footer className="text-center mt-14 text-slate-500 text-sm">
          <p>Student Exam Preparation Portal</p>
          <p className="mt-2">© 2026 All Rights Reserved</p>
        </footer>

      </div>

    </main>
  );
}
