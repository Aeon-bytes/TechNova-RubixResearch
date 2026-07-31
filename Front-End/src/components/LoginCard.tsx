import React, { useState } from 'react';
import { User } from '../types';

interface LoginCardProps {
  onSignIn: (user: User) => void;
}

export const LoginCard: React.FC<LoginCardProps> = ({ onSignIn }) => {
  const [email, setEmail] = useState('researcher@university.edu');
  const [password, setPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSignIn({
      email: email || 'researcher@university.edu',
      name: email.includes('elena') ? 'Dr. Elena Rostova' : 'Dr. Elena Rostova',
      role: 'Senior Researcher',
      department: 'Department of Physics',
      avatarUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAKdZ84VbXhbKYaIdCqZD5pdIdtpGAlhF9Wg0ShTEd0ruXUhZZIZ0zn5W-CS27oT-eJSOLTFBIvMeqPeMw-KZCAxpr4VHAXdYC1GW75JvSJqBOUR9uyRcWMcEOlNbh4oFSqbPMuDbuEpDfZtqZGWFG6RSTQpRQvE4ppuE6L8ec0xFnfFfLfz9_-6Fn82XNFtig9UL8FZ3hAEkaDUHzDLhRO1rhlCmnUy05U_jGAklPlgYOfQ27-B35k',
    });
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotSubmitted(true);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4">
      <div className="bg-white/90 border border-black/10 rounded-2xl w-full max-w-md p-8 md:p-10 shadow-xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Accent Bar */}
        <div className="absolute top-0 left-0 w-full h-1 bg-[#1A1A1A]"></div>

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="font-serif font-bold italic text-3xl md:text-4xl text-[#1A1A1A] mb-2 tracking-tight">
            Rubix Research
          </h1>
          <p className="font-sans text-xs md:text-sm text-[#1A1A1A]/70 uppercase tracking-widest font-bold">
            Academic Research Management
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Input */}
          <div>
            <label htmlFor="email" className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70 mb-2">
              Email address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-[#1A1A1A]/50 text-lg">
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
                className="block w-full pl-10 pr-3.5 py-2.5 bg-white border border-black/15 rounded-xl text-xs text-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-shadow"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="password" className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-xs text-[#1A1A1A] hover:underline font-bold focus:outline-none"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-[#1A1A1A]/50 text-lg">
                  lock
                </span>
              </div>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="block w-full pl-10 pr-3.5 py-2.5 bg-white border border-black/15 rounded-xl text-xs text-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A] transition-shadow"
              />
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-black/20 text-[#1A1A1A] focus:ring-[#1A1A1A] bg-white cursor-pointer"
            />
            <label htmlFor="remember-me" className="ml-2.5 block text-xs text-[#1A1A1A]/70 cursor-pointer font-sans">
              Remember me for 30 days
            </label>
          </div>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-xs text-xs font-bold uppercase tracking-widest text-[#F5F2ED] bg-[#1A1A1A] hover:bg-black focus:outline-none transition-all cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </form>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#F5F2ED] border border-black/20 rounded-2xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              onClick={() => {
                setShowForgotModal(false);
                setForgotSubmitted(false);
              }}
              className="absolute top-4 right-4 text-[#1A1A1A]/60 hover:text-black"
            >
              ✕
            </button>

            <h3 className="font-serif font-bold italic text-xl text-[#1A1A1A] mb-2">Reset Password</h3>
            <p className="text-xs text-[#1A1A1A]/60 mb-4 font-sans">
              Enter your institutional email address to receive password reset instructions.
            </p>

            {forgotSubmitted ? (
              <div className="bg-white/90 p-4 rounded-xl border border-black/15 text-xs text-[#1A1A1A] text-center space-y-2 font-sans shadow-xs">
                <span className="material-symbols-outlined text-2xl text-[#10b981]">check_circle</span>
                <p className="font-bold">Reset Link Sent!</p>
                <p className="text-[#1A1A1A]/70">Please check your email inbox at {forgotEmail || 'your email'}.</p>
                <button
                  onClick={() => {
                    setShowForgotModal(false);
                    setForgotSubmitted(false);
                  }}
                  className="mt-2 text-xs text-[#1A1A1A] underline font-bold"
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
                  className="w-full px-3.5 py-2.5 bg-white border border-black/15 rounded-xl text-xs text-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#1A1A1A] text-[#F5F2ED] rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors"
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
