
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function TestConnection() {
  const [status, setStatus] = useState("Checking...");

  useEffect(() => {
    async function test() {
      try {
        const supabase = createClient();
        const { error } = await supabase.auth.getSession();

        if (error) {
          setStatus("Error: " + error.message);
        } else {
          setStatus("Supabase client initialized successfully!");
        }
      } catch (err) {
        setStatus(
          err instanceof Error ? err.message : "Unknown error"
        );
      }
    }

    test();
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="rounded-xl bg-white p-8 shadow-lg">
        <h1 className="mb-4 text-xl font-bold">
          Supabase Connection Test
        </h1>
        <p>{status}</p>
      </div>
    </main>
  );
}
