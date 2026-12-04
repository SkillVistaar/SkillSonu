import { useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import {
  authenticateUser,
  clearActiveSession,
  getActiveSession,
} from '../utils/authStore'
import AdminDashboard from './AdminDashboard'

export default function LoginPage({ onNavigateSignup, onBackHome, onAuthChange }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [rememberDevice, setRememberDevice] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [forgotNotice, setForgotNotice] = useState('')
  const [sessionUser, setSessionUser] = useState(() => getActiveSession())

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    setForgotNotice('')

    const result = authenticateUser(identifier, password, rememberDevice)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setSessionUser(result.user)
    if (onAuthChange) onAuthChange(result.user)
  }

  const handleSignOut = () => {
    clearActiveSession()
    setSessionUser(null)
    setPassword('')
    setError('')
    if (onAuthChange) onAuthChange(null)
  }

  // Hardcore Super Admin Dashboard
  if (sessionUser?.role === 'admin') {
    return (
      <AdminDashboard
        adminUser={sessionUser}
        onSignOut={handleSignOut}
        onBackPortal={onBackHome}
      />
    )
  }

  // Authenticated Workspace View
  if (sessionUser) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 py-12 bg-[linear-gradient(to_right,#e2e8f028_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f028_1px,transparent_1px)] bg-[size:36px_36px]">
        <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#0b132b] via-blue-700 to-emerald-500" />
          <div className="p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-600">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{sessionUser.roleName} Workspace</span>
            </span>
            <h2 className="mt-3 text-xl font-bold text-slate-900">
              Signed in to SkillVistaar
            </h2>
            <div className="mt-2 inline-flex px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-mono font-semibold text-blue-700">
              {sessionUser.username}
            </div>

            <div className="mt-5 text-left bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Email</span>
                <span className="font-medium text-slate-900 truncate">{sessionUser.email}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Mobile</span>
                <span className="font-medium text-slate-900">+91 {sessionUser.mobile}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Role</span>
                <span className="font-medium text-slate-900">{sessionUser.roleName}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={onBackHome}
                className="w-full py-2.5 rounded-xl bg-[#0b132b] hover:bg-[#152042] text-white text-sm font-medium transition-colors"
              >
                Go to Home
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium border border-slate-200 inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const canSubmit = identifier.trim().length > 0 && password.length > 0

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-10 sm:py-14 bg-[linear-gradient(to_right,#e2e8f028_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f028_1px,transparent_1px)] bg-[size:36px_36px]">
      <div className="w-full max-w-[460px] bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm">
        {/* Top Gradient Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#2c3e50] via-[#1f6f78] to-[#00d084]" />

        <div className="p-7 sm:p-10">
          {/* Header */}
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
              <span>Unified National Skill Portal Sign In</span>
            </div>

            <h1 className="mt-4 text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900">
              Sign In to SkillVistaar
            </h1>
          </div>

          {error && (
            <div className="mt-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          {forgotNotice && (
            <div className="mt-5 p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-medium">
              {forgotNotice}
            </div>
          )}

          {/* Sign In Form */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-sm font-semibold text-slate-800 mb-2"
              >
                Email, Mobile Number, or Username <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value)
                    setError('')
                  }}
                  placeholder="Email, 10-digit mobile, or @role.handle"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-100/80 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-slate-800 mb-2"
              >
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="••••••••••"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 bg-slate-100/80 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember this device + Forgot password */}
            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Remember this device</span>
              </label>

              <button
                type="button"
                onClick={() =>
                  setForgotNotice(
                    'Password reset via Email / Mobile OTP will be enabled once backend mail/SMS is connected.'
                  )
                }
                className="font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!canSubmit}
              className={`w-full py-3.5 px-5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors ${
                canSubmit
                  ? 'bg-[#566773] hover:bg-[#0b132b] shadow-sm cursor-pointer'
                  : 'bg-[#566773]/70 cursor-not-allowed'
              }`}
            >
              <span>Sign In to Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Bottom Create New Account Link */}
          <div className="mt-7 pt-5 border-t border-slate-100 text-center text-sm text-slate-500">
            <span>Don&apos;t have a SkillVistaar account? </span>
            <button
              type="button"
              onClick={onNavigateSignup}
              className="font-semibold text-slate-900 underline underline-offset-4 hover:text-blue-700 transition-colors"
            >
              Create New Account
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

