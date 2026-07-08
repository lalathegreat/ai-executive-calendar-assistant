"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export function Login() {
  const [email, setEmail] = useState("user@example.com");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await signIn("credentials", { email, callbackUrl: "/dashboard" });
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-4">
      <div className="w-full max-w-sm rounded-lg border border-neutral-900 bg-neutral-900/20 p-8 shadow-2xl backdrop-blur-md">
        <div className="mb-8 text-center">
          <h1 className="text-xl font-light tracking-wide text-neutral-100">Quiet Assistant</h1>
          <p className="mt-2 text-xs uppercase tracking-widest text-neutral-500 font-semibold">Calm AI Scheduling</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs uppercase tracking-wider text-neutral-500 font-medium">Email Address</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm text-neutral-200 outline-none focus:border-neutral-700 transition"
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded bg-neutral-200 py-2.5 text-sm font-medium text-neutral-950 hover:bg-neutral-300 transition duration-150 disabled:opacity-50"
          >
            {loading ? "Entering..." : "Enter Workspace"}
          </button>
        </form>
      </div>
    </div>
  );
}
