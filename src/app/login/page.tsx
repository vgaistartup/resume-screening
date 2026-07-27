'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/db/services';
import { Award, ShieldAlert, LogIn, Mail, Lock } from 'lucide-react';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('recruiter@oraclescreen.com');
  const [password, setPassword] = useState('••••••••');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { user, error: loginError } = await authService.login(email);
      if (loginError) {
        setError(loginError.message);
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gray-950 px-4 py-8">
      {/* Background glow effects */}
      <div className="pointer-events-none absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-orange-600/5 blur-[150px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-amber-500/5 blur-[150px]" />

      {/* Main Header Logo */}
      <div className="mx-auto flex w-full max-w-md items-center justify-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-600 font-bold text-white shadow-[0_4px_12px_rgba(249,115,22,0.15)]">
          <Award className="h-7 w-7" />
        </div>
        <div className="text-left">
          <h1 className="bg-gradient-to-r from-gray-900 via-gray-700 to-orange-600 bg-clip-text text-2xl font-black tracking-tight text-transparent">
            OracleScreen
          </h1>
          <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
            Domain-Master Oracle ERP ATS
          </p>
        </div>
      </div>

      {/* Content Form */}
      <div className="mx-auto my-auto w-full max-w-md">
        <div className="glass-card rounded-2xl p-8">
          <div className="mb-6 text-center">
            <h2 className="text-lg font-bold text-gray-300">Recruiter Workspace</h2>
            <p className="text-xs text-gray-400 mt-1">
              Enter your credentials to manage Oracle candidates
            </p>
          </div>

          {error && (
            <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/10 p-3.5 text-xs text-red-400">
              <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Recruiter Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-gray-800 bg-gray-900/50 py-2.5 pl-10 pr-4 text-sm text-gray-400 placeholder-gray-600 outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 transition-all duration-200"
                  placeholder="name@company.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Security Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-gray-800 bg-gray-900/50 py-2.5 pl-10 pr-4 text-sm text-gray-400 placeholder-gray-600 outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 transition-all duration-200"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 py-3 text-sm font-bold text-white transition-all duration-300 hover:bg-orange-500 hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] disabled:opacity-50"
            >
              {loading ? (
                <span>Establishing session...</span>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Authenticate Recruiter</span>
                </>
              )}
            </button>
          </form>

          {/* Quick instructions for demo */}
          <div className="mt-6 border-t border-gray-800/80 pt-4 text-center">
            <p className="text-[10px] text-gray-500 leading-relaxed">
              Tip: Click button directly to login in demo mock-mode
            </p>
          </div>
        </div>
      </div>

      {/* Footer disclaimer */}
      <footer className="mx-auto w-full max-w-2xl text-center text-[10px] leading-relaxed text-gray-600">
        Plausibility triage from public information — not a certified background check. 
        Verify formally before any adverse hiring decision.
      </footer>
    </div>
  );
}
