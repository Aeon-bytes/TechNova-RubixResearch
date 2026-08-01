import React, { useState } from 'react';
import { User } from '../types';
import { loginApi, registerApi } from '../api/authApi';

interface LoginCardProps {
  onSignIn: (user: User) => void;
}

export const LoginCard: React.FC<LoginCardProps> = ({ onSignIn }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('researcher@university.edu');
  const [password, setPassword] = useState('password123');
  const [role, setRole] = useState<'STUDENT' | 'STAFF' | 'ADMIN'>('STUDENT');
  const [department, setDepartment] = useState('Department of Physics');
  
  // UI states
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Forgot Password Modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  const handleTabSwitch = (newMode: 'signin' | 'signup') => {
    setMode(newMode);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'signin') {
        const response = await loginApi({ mail: email, password });
        const user: User = {
          id: response.user.userId,
          userId: response.user.userId,
          email: response.user.mail,
          name: response.user.name,
          role: response.user.role,
          department: response.user.department,
          token: response.accessToken,
        };
        onSignIn(user);
      } else {
        // Sign Up Mode
        const response = await registerApi({
          name: name.trim() || 'Researcher',
          mail: email,
          password,
          role,
          department: department.trim() || 'Department of Physics',
        });
        const user: User = {
          id: response.user.userId,
          userId: response.user.userId,
          email: response.user.mail,
          name: response.user.name,
          role: response.user.role,
          department: response.user.department,
          token: response.accessToken,
        };
        onSignIn(user);
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      const msg = err?.message || 'An error occurred during authentication.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotSubmitted(true);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 font-sans">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-8 md:p-10 shadow-lg relative overflow-hidden animate-in fade-in duration-150">
        {/* Top Accent Bar: Primary Blue */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-600"></div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-50 text-blue-600 mb-3">
            <span className="material-symbols-outlined text-3xl">school</span>
          </div>
          <h1 className="font-extrabold text-2xl md:text-3xl text-slate-900 tracking-tight">
            Rubix Research
          </h1>
          <p className="text-xs text-purple-700 uppercase tracking-wider font-bold mt-1">
            Educational Portal & Research Management
          </p>
        </div>

        {/* Sign In / Sign Up Mode Switcher */}
        <div className="flex border border-slate-200 rounded-xl p-1 bg-slate-100 mb-6">
          <button
            type="button"
            onClick={() => handleTabSwitch('signin')}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
              mode === 'signin'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch('signup')}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
              mode === 'signup'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Message Alert */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-sans flex items-start gap-3 animate-in fade-in duration-150">
            <span className="material-symbols-outlined text-red-500 text-lg shrink-0 mt-0.5">
              error
            </span>
            <div className="flex-1">
              <p className="font-bold text-red-800">
                {error.toLowerCase().includes('email already in use')
                  ? 'Registration Conflict'
                  : 'Authentication Error'}
              </p>
              <p className="mt-0.5 text-red-700">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-700 text-sm font-bold ml-1 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-5 font-sans">
          {/* Sign Up Fields: Name */}
          {mode === 'signup' && (
            <div>
              <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-slate-400 text-lg">
                    person
                  </span>
                </div>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Elena Rostova"
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>
          )}

          {/* Email Input */}
          <div>
            <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Email address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-slate-400 text-lg">
                  mail
                </span>
              </div>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="researcher@university.edu"
                className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Password
              </label>
              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs text-blue-600 hover:underline font-bold focus:outline-none cursor-pointer"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-slate-400 text-lg">
                  lock
                </span>
              </div>
              <input
                id="password"
                type="password"
                required
                minLength={mode === 'signup' ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'Minimum 8 characters' : '••••••••'}
                className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>
            {mode === 'signup' && (
              <p className="text-[10px] text-slate-500 mt-1">Must be at least 8 characters long.</p>
            )}
          </div>

          {/* Sign Up Fields: Role & Department */}
          {mode === 'signup' && (
            <>
              <div>
                <label htmlFor="role" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Academic Role
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-slate-400 text-lg">
                      badge
                    </span>
                  </div>
                  <select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all appearance-none cursor-pointer"
                  >
                    <option value="STUDENT">Student / PhD Candidate</option>
                    <option value="STAFF">Academic Staff / Researcher</option>
                    <option value="ADMIN">Administrator / Lab Manager</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="department" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Department
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-slate-400 text-lg">
                      school
                    </span>
                  </div>
                  <input
                    id="department"
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Department of Physics"
                    className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
              </div>
            </>
          )}

          {/* Remember Me */}
          {mode === 'signin' && (
            <div className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 bg-white cursor-pointer"
              />
              <label htmlFor="remember-me" className="ml-2.5 block text-xs text-slate-600 cursor-pointer font-sans font-medium">
                Remember me for 30 days
              </label>
            </div>
          )}

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-xs text-xs font-bold uppercase tracking-wider text-white bg-blue-600 hover:bg-blue-700 focus:outline-none transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
                  Processing...
                </>
              ) : mode === 'signin' ? (
                'Sign In'
              ) : (
                'Register & Continue'
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-sm w-full p-6 shadow-xl relative font-sans">
            <button
              onClick={() => {
                setShowForgotModal(false);
                setForgotSubmitted(false);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-sm font-bold"
            >
              ✕
            </button>

            <h3 className="font-bold text-lg text-slate-900 mb-1">Reset Password</h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter your institutional email address to receive password reset instructions.
            </p>

            {forgotSubmitted ? (
              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-xs text-slate-800 text-center space-y-2 font-sans shadow-xs">
                <span className="material-symbols-outlined text-2xl text-emerald-600">check_circle</span>
                <p className="font-bold text-slate-900">Reset Link Sent!</p>
                <p className="text-slate-600">Please check your email inbox at {forgotEmail || 'your email'}.</p>
                <button
                  onClick={() => {
                    setShowForgotModal(false);
                    setForgotSubmitted(false);
                  }}
                  className="mt-2 text-xs text-blue-600 underline font-bold cursor-pointer"
                >
                  Back to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4 font-sans">
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="researcher@university.edu"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  Send Reset Link
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
