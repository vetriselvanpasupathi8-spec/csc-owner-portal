'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import useAuthStore from '@/store/auth';

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const success = await login(username, password);
      if (success !== false) {
        router.push('/');
      } else {
        setError('Invalid username or password.');
      }
    } catch (err) {
      setError(err?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4">
      {error && (
        <div className="p-2.5 text-[11px] text-red-600 bg-red-50 border border-red-200 rounded">
          {error}
        </div>
      )}

      {/* Username */}
      <div>
        <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
          Username
        </label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="you@company.com"
          className="w-full px-3.5 py-2.5 bg-white border border-[#cbd5e1] rounded-md text-[13px] text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-1 focus:ring-[#214dbd] transition-all shadow-sm"
          required
        />
      </div>

      {/* Password */}
      <div>
        <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
          Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 bg-white border border-[#cbd5e1] rounded-md text-[13px] text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-1 focus:ring-[#214dbd] transition-all pr-10 shadow-sm"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#64748b]"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Forgot Password Link */}
      <div className="text-right pt-0.5">
        <a href="#" className="text-[11.5px] font-medium text-[#214dbd] hover:underline">
          Forgot password?
        </a>
      </div>

      {/* Exact Sign-in Button Color from the first template */}
      <button
        type="submit"
        disabled={loading}
        className="w-full mt-2 h-[40px] px-[6px] bg-gradient-to-r from-[#3b73ff] via-[#2563eb] to-[#1d4ed8] disabled:opacity-50 text-white font-medium text-[14px] rounded-[10px] transition duration-200 ease-out shadow-[0_18px_40px_rgba(37,99,235,0.18)] hover:shadow-[0_22px_50px_rgba(37,99,235,0.24)] active:translate-y-[1px] focus:outline-none focus:ring-2 focus:ring-[#8fb5ff] focus:ring-offset-2 focus:ring-offset-[#eff2f8]"
      >
        {loading ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  );
}