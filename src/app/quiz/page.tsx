
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const questions = [
  {
    question: "Which language is primarily used to build the structure of a web page?",
    options: ["CSS", "HTML", "JavaScript", "Python"],
    answer: 1,
    explanation: "HTML defines the structure and content of a web page.",
  },
  {
    question: "Which data structure follows LIFO?",
    options: ["Queue", "Array", "Stack", "Linked List"],
    answer: 2,
    explanation: "Stack follows Last In, First Out (LIFO).",
  },
  {
    question: "Which SQL command retrieves data from a table?",
    options: ["INSERT", "UPDATE", "DELETE", "SELECT"],
    answer: 3,
    explanation: "SELECT is used to retrieve records from a database.",
  },
  {
    question: "Which operating system is open source?",
    options: ["Linux", "Windows", "macOS", "iOS"],
    answer: 0,
    explanation: "Linux is an open-source operating system.",
  },
  {
    question: "What does CPU stand for?",
    options: [
      "Central Processing Unit",
      "Computer Personal Unit",
      "Central Program Utility",
      "Control Processing User",
    ],
    answer: 0,
    explanation: "CPU stands for Central Processing Unit.",
  },
  {
    question: "Which protocol is used to transfer web pages?",
    options: ["FTP", "HTTP", "SMTP", "SNMP"],
    answer: 1,
    explanation: "HTTP is used for transferring web resources.",
  },
  {
    question: "Which Java keyword is used to inherit a class?",
    options: ["implements", "inherits", "extends", "super"],
    answer: 2,
    explanation: "The extends keyword is used for class inheritance in Java.",
  },
  {
    question: "Which number system uses only 0 and 1?",
    options: ["Decimal", "Octal", "Hexadecimal", "Binary"],
    answer: 3,
    explanation: "The binary number system uses digits 0 and 1.",
  },
  {
    question: "Which database key uniquely identifies a record?",
    options: ["Foreign Key", "Primary Key", "Candidate Value", "Duplicate Key"],
    answer: 1,
    explanation: "A primary key uniquely identifies each row in a table.",
  },
  {
    question: "Which of these is a JavaScript library?",
    options: ["React", "MySQL", "Apache", "Linux"],
    answer: 0,
    explanation: "React is a JavaScript library for building user interfaces.",
  },
];

export default function QuizPage() {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number[]>(Array(questions.length).fill(-1));
  const [time, setTime] = useState(600);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted || time <= 0) return;

    const timer = setInterval(() => {
      setTime((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [submitted, time <= 0]);

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const score = questions.reduce(
    (total, q, index) => total + (selected[index] === q.answer ? 1 : 0),
    0
  );

  const answered = selected.filter((value) => value !== -1).length;

  const restart = () => {
    setCurrent(0);
    setSelected(Array(questions.length).fill(-1));
    setTime(600);
    setSubmitted(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto">

        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Practice Quiz</h1>
            <p className="text-blue-200 mt-2">
              Student Exam Preparation Portal
            </p>
          </div>

          <Link
            href="/"
            className="bg-white/10 px-4 py-2 rounded-lg hover:bg-white/20"
          >
            Home
          </Link>
        </header>

        {!submitted ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white/10 p-5 rounded-xl">
                <p className="text-blue-200 text-sm">Question</p>
                <h2 className="text-2xl font-bold">
                  {current + 1} / {questions.length}
                </h2>
              </div>

              <div className="bg-white/10 p-5 rounded-xl">
                <p className="text-blue-200 text-sm">Answered</p>
                <h2 className="text-2xl font-bold">
                  {answered} / {questions.length}
                </h2>
              </div>

              <div className="bg-white/10 p-5 rounded-xl">
                <p className="text-blue-200 text-sm">Time Remaining</p>
                <h2 className={`text-2xl font-bold ${time < 60 ? "text-red-400" : ""}`}>
                  {formatTime(time)}
                </h2>
              </div>
            </div>

            <div className="bg-white text-slate-900 rounded-2xl p-6 md:p-10 shadow-xl">
              <div className="h-2 bg-slate-200 rounded-full mb-8">
                <div
                  className="h-2 bg-blue-600 rounded-full"
                  style={{ width: `${((current + 1) / questions.length) * 100}%` }}
                />
              </div>

              <h2 className="text-xl md:text-2xl font-bold mb-8">
                Q{current + 1}. {questions[current].question}
              </h2>

              <div className="space-y-4">
                {questions[current].options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      const updated = [...selected];
                      updated[current] = index;
                      setSelected(updated);
                    }}
                    className={`w-full text-left p-4 rounded-xl border-2 transition ${
                      selected[current] === index
                        ? "border-blue-600 bg-blue-50 text-blue-800"
                        : "border-slate-200 hover:border-blue-400"
                    }`}
                  >
                    <span className="font-semibold mr-3">
                      {String.fromCharCode(65 + index)}.
                    </span>
                    {option}
                  </button>
                ))}
              </div>

              <div className="flex justify-between mt-10 gap-3">
                <button
                  disabled={current === 0}
                  onClick={() => setCurrent(current - 1)}
                  className="px-6 py-3 rounded-lg bg-slate-200 text-slate-800 disabled:opacity-40"
                >
                  Previous
                </button>

                {current === questions.length - 1 ? (
                  <button
                    onClick={() => setSubmitted(true)}
                    className="px-6 py-3 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700"
                  >
                    Submit Quiz
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrent(current + 1)}
                    className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
                  >
                    Next Question
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white text-slate-900 rounded-2xl p-6 md:p-10">
            <div className="text-center">
              <h2 className="text-3xl font-bold">Quiz Completed!</h2>
              <p className="text-slate-500 mt-3">Your final result</p>

              <div className="my-8">
                <p className="text-6xl font-bold text-blue-600">
                  {score}/{questions.length}
                </p>
                <p className="text-xl mt-3">
                  {Math.round((score / questions.length) * 100)}% Score
                </p>
              </div>

              <button
                onClick={restart}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
              >
                Retake Quiz
              </button>
            </div>

            <h3 className="text-xl font-bold mt-10 mb-5">Answer Review</h3>

            <div className="space-y-5">
              {questions.map((q, index) => (
                <div key={index} className="border rounded-xl p-5">
                  <p className="font-semibold">
                    Q{index + 1}. {q.question}
                  </p>

                  <p className={`mt-3 ${selected[index] === q.answer ? "text-green-600" : "text-red-600"}`}>
                    Your Answer: {selected[index] === -1 ? "Not Answered" : q.options[selected[index]]}
                  </p>

                  <p className="text-green-700 mt-2">
                    Correct Answer: {q.options[q.answer]}
                  </p>

                  <p className="text-slate-500 mt-2">
                    Explanation: {q.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
