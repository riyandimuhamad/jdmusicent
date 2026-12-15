"use client";

import React, { useState } from "react";
import { useAuth } from "@/components/admin/AuthContext";
import Image from "next/image";
import { LogIn, User, Lock, AlertCircle, Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    const res = await login(username, password);
    if (!res.success) {
      setError(res.error);
    }
    
    setLoading(false);
  };

  const field =
    "w-full rounded-lg border border-line bg-white py-3 pl-11 pr-4 text-[15px] text-ink placeholder-stone/60 transition-colors focus:border-brass focus:outline-none focus:ring-2 focus:ring-brass/25";

  return (
    <div className="relative z-50 grid min-h-screen w-full bg-ivory lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="jd-drift pointer-events-none absolute -inset-[8%]"
          style={{ background: "radial-gradient(760px 460px at 100% 0%, rgba(184,146,74,0.12), transparent 66%)" }}
        />
        <div className="relative flex items-center gap-3">
          <span className="relative h-10 w-10 overflow-hidden rounded-lg">
            <Image src="/logo-3d.png" alt="" fill sizes="40px" className="object-cover" />
          </span>
          <span className="leading-tight">
            <span className="block font-serif text-[19px]">JD Music Entertainment</span>
            <span className="block text-[10px] uppercase tracking-[0.22em] text-brass">Panel admin</span>
          </span>
        </div>
        <div className="relative max-w-md">
          <p className="font-serif text-[34px] leading-[1.15]">Pesanan, klien, dan undangan dalam satu tempat.</p>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-300">
            Pantau booking live music, kelola undangan digital, dan kirim tautan ke tamu dari sini.
          </p>
        </div>
        <p className="relative text-[12px] text-slate-400">Akses khusus tim JD Music.</p>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="jd-rise w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <p className="font-serif text-[22px] text-ink">JD Music</p>
            <p className="text-[10px] uppercase tracking-[0.22em] text-brass-deep">Panel admin</p>
          </div>
          <h1 className="font-serif text-[30px] font-medium text-ink">Masuk</h1>
          <p className="mt-2 text-[14.5px] text-stone">Gunakan akun admin yang diberikan Super Admin.</p>

          {error && (
            <div className="mt-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-800" role="alert">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="admin-username" className="mb-1.5 block text-[13px] font-medium text-ink">Username</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-stone" />
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className={field}
                  placeholder="Masukkan username"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="admin-password" className="block text-[13px] font-medium text-ink">Password</label>
                <button
                  type="button"
                  onClick={() => setShowForgot((v) => !v)}
                  aria-expanded={showForgot}
                  aria-controls="forgot-hint"
                  className="text-[12.5px] text-brass-deep underline-offset-4 hover:underline"
                >
                  Lupa password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-stone" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className={`${field} pr-11`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-stone transition-colors hover:text-ink"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" /> : <Eye className="h-[18px] w-[18px]" aria-hidden="true" />}
                </button>
              </div>
              {showForgot && (
                <p id="forgot-hint" className="mt-2 rounded-xl bg-sand/40 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-ink">
                  Password hanya bisa direset oleh Super Admin lewat menu Manajemen Admin. Hubungi Super Admin tim JD Music.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-navy py-3.5 text-[14.5px] font-medium text-white transition-colors hover:bg-navy-soft disabled:opacity-70"
            >
              {loading ? (
                <span>Memproses...</span>
              ) : (
                <>
                  <LogIn className="h-[18px] w-[18px]" />
                  <span>Masuk</span>
                </>
              )}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
