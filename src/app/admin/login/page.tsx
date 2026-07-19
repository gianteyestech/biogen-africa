"use client";
import { useActionState } from "react";
import { adminLogin } from "../actions";
import Image from "next/image";

const goldGrad = "linear-gradient(135deg, #F0C040 0%, #C9A84C 55%, #B8922B 100%)";

type LoginState = { error?: string } | null;

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState<LoginState, FormData>(adminLogin, null);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "linear-gradient(135deg, #0D0D0D 0%, #1a1400 50%, #0D0D0D 100%)" }}
    >
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: "radial-gradient(circle at 25% 25%, #C9A84C 1px, transparent 1px), radial-gradient(circle at 75% 75%, #C9A84C 1px, transparent 1px)",
        backgroundSize: "60px 60px"
      }} />

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-[#181818] border border-[#C9A84C]/20 rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="px-8 pt-10 pb-6 text-center border-b border-[#C9A84C]/10">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-2xl border-2 border-[#C9A84C]/50 overflow-hidden bg-black flex items-center justify-center">
                <Image src="/ideal-logo.png" alt="Ideal Dry Fruit" width={56} height={56} className="object-cover" />
              </div>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">CMS Admin</h1>
            <p className="text-sm text-gray-400 mt-1">Ideal Dry Fruit — Content Manager</p>
          </div>

          {/* Form */}
          <form action={action} className="px-8 py-8 space-y-5">
            {state?.error && (
              <div className="bg-red-950/50 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">
                {state.error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
                Admin Password
              </label>
              <input
                type="password"
                name="password"
                id="admin-password"
                required
                autoFocus
                placeholder="Enter your password"
                className="w-full px-4 py-3.5 bg-[#111] border border-gray-700 rounded-xl text-white placeholder-gray-600 outline-none focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C]/30 transition-all text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full py-3.5 rounded-xl font-black text-sm uppercase tracking-wider text-[#0D0D0D] transition-all hover:opacity-90 active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
              style={{ background: goldGrad }}
            >
              {pending ? (
                <>
                  <span className="w-4 h-4 border-2 border-[#0D0D0D]/40 border-t-[#0D0D0D] rounded-full animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign In to CMS →"
              )}
            </button>

            <p className="text-center text-xs text-gray-600">
              Protected area — authorized personnel only
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
