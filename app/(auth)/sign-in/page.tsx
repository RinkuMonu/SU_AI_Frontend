'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight } from 'lucide-react';

export default function SignInPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      localStorage.setItem(
        'dhandagrow_signed_in',
        JSON.stringify({ name: name.trim(), email: email.trim(), signedInAt: new Date().toISOString() })
      );
    } catch {}

    setTimeout(() => {
      router.push('/');
    }, 450);
  };

  return (
    <main className="portal-shell portal-auth min-h-screen w-full bg-[#070b19] text-white flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Ambient Radial Glows */}
      <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-purple-600/25 blur-[150px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[520px] h-[520px] rounded-full bg-pink-600/20 blur-[150px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-gradient-to-br from-[#111833]/95 via-[#0b1124]/95 to-[#170e2e]/95 backdrop-blur-xl border border-purple-500/30 p-6 sm:p-8 shadow-[0_25px_80px_rgba(124,58,237,0.35)] space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7d36fa] via-[#be32ff] to-[#f0449b] flex items-center justify-center mx-auto shadow-lg shadow-purple-500/40">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome to{' '}
            <span className="bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] bg-clip-text text-transparent">
              DhandaGrow
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Sign in to unlock your AI-powered marketing workspace
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-red-500/15 border border-red-500/40 px-3.5 py-2.5 text-xs text-red-200 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Full Name</label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-purple-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/[0.04] border border-white/15 focus:border-purple-400 focus:bg-white/[0.07] text-sm text-white placeholder:text-slate-500 focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Email Address</label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-purple-400 absolute left-3.5 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/[0.04] border border-white/15 focus:border-purple-400 focus:bg-white/[0.07] text-sm text-white placeholder:text-slate-500 focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Password</label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-purple-400 absolute left-3.5 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full h-11 pl-10 pr-10 rounded-xl bg-white/[0.04] border border-white/15 focus:border-purple-400 focus:bg-white/[0.07] text-sm text-white placeholder:text-slate-500 focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label="Toggle password visibility"
                className="absolute right-3 text-slate-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Confirm Password</label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-purple-400 absolute left-3.5 pointer-events-none" />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className="w-full h-11 pl-10 pr-10 rounded-xl bg-white/[0.04] border border-white/15 focus:border-purple-400 focus:bg-white/[0.07] text-sm text-white placeholder:text-slate-500 focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((p) => !p)}
                aria-label="Toggle confirm password visibility"
                className="absolute right-3 text-slate-400 hover:text-white cursor-pointer"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            disabled={isLoading}
            style={{ background: 'linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)' }}
            className="w-full h-12 rounded-full text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-purple-500/35 hover:brightness-110 hover:-translate-y-0.5 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 cursor-pointer disabled:opacity-60 mt-2"
          >
            <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-400">
          Already have an account?{' '}
          <Link href="/login/user" className="text-purple-300 hover:text-purple-200 font-medium underline underline-offset-2">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
