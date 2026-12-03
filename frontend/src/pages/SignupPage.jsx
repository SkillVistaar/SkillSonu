import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { USER_TYPES } from '../data/userTypes'

const RING_RADIUS_PCT = 38
const DEMO_OTP = '123456'

export default function SignupPage({ initialRole = 'candidate', onBackHome }) {
  const [selectedRole, setSelectedRole] = useState(initialRole)
  const [step, setStep] = useState('select-role') // 'select-role' | 'verify-email' | 'signup-form' | 'submitted'

  // Email & Demo OTP state
  const [email, setEmail] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpInput, setOtpInput] = useState('')
  const [emailError, setEmailError] = useState('')

  // Role-specific form state
  const [formValues, setFormValues] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    setSelectedRole(initialRole)
  }, [initialRole])

  const activeRole = USER_TYPES.find((r) => r.id === selectedRole) || USER_TYPES[0]
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

  const resetOtpFlow = () => {
    setOtpSent(false)
    setOtpInput('')
    setEmailError('')
  }

  const handleSelectRole = (roleId) => {
    setSelectedRole(roleId)
    setFormValues({})
    setFormError('')
    resetOtpFlow()
  }

  const handleContinueToEmail = () => {
    resetOtpFlow()
    setStep('verify-email')
  }

  const handleSendOtp = (e) => {
    e.preventDefault()
    setEmailError('')
    if (!isValidEmail) {
      setEmailError('Please enter a valid email address.')
      return
    }
    setOtpSent(true)
    setOtpInput('')
  }

  const handleVerifyOtp = (e) => {
    e.preventDefault()
    setEmailError('')
    if (otpInput.trim() !== DEMO_OTP) {
      setEmailError(`Invalid OTP. Please enter demo OTP ${DEMO_OTP}.`)
      return
    }
    setFormValues({ email: email.trim() })
    setFormError('')
    setStep('signup-form')
  }

  const handleSubmitForm = (e) => {
    e.preventDefault()
    setFormError('')

    const roleFields = activeRole.fields.filter((f) => f.name !== 'email')
    for (const field of roleFields) {
      const val = (formValues[field.name] || '').trim()
      if (field.required && !val) {
        setFormError(`Please enter ${field.label}.`)
        return
      }
      if (field.type === 'password' && val.length < 8) {
        setFormError('Password must be at least 8 characters.')
        return
      }
    }

    setStep('submitted')
  }

  // Step 1: Circular User-Type Selector (start of every signup page)
  if (step === 'select-role') {
    return (
      <div className="px-4 py-10 sm:py-14 max-w-lg mx-auto w-full flex-1 flex items-center justify-center">
        <div className="w-full bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-sm flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-xs font-medium text-slate-600">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Unified National Skill Portal SignUp</span>
          </div>

          <h1 className="mt-4 text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 text-center">
            SignUp to SkillVistaar
          </h1>

          {/* Circular Role Selector */}
          <div className="relative w-[290px] h-[290px] sm:w-[330px] sm:h-[330px] my-8">
            <div className="absolute inset-[12%] rounded-full border-2 border-dashed border-slate-200 pointer-events-none" />

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-slate-50 border border-slate-200/80 shadow-inner flex flex-col items-center justify-center text-center px-3">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Selected
              </span>
              <span className="mt-0.5 text-sm sm:text-base font-bold text-blue-600">
                {activeRole.name}
              </span>
            </div>

            {USER_TYPES.map((role, index) => {
              const Icon = role.icon
              const isSelected = role.id === activeRole.id
              const angleRad = ((-90 + index * 72) * Math.PI) / 180
              const leftPct = 50 + RING_RADIUS_PCT * Math.cos(angleRad)
              const topPct = 50 + RING_RADIUS_PCT * Math.sin(angleRad)

              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleSelectRole(role.id)}
                  title={role.name}
                  aria-label={`Select ${role.name}`}
                  aria-pressed={isSelected}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                    isSelected
                      ? 'w-[70px] h-[70px] sm:w-[78px] sm:h-[78px] bg-blue-600 text-white shadow-lg shadow-blue-600/30 scale-105 z-10'
                      : 'w-14 h-14 sm:w-16 sm:h-16 bg-white text-slate-700 border border-slate-200 shadow-sm hover:border-blue-300 hover:text-blue-600 hover:scale-105'
                  }`}
                >
                  <Icon className={isSelected ? 'w-7 h-7' : 'w-6 h-6'} strokeWidth={1.8} />
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={handleContinueToEmail}
            className="w-full py-3.5 px-5 rounded-xl bg-[#0b132b] hover:bg-[#152042] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <span>Continue to Email Verification</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {onBackHome && (
            <button
              type="button"
              onClick={onBackHome}
              className="mt-4 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
            >
              Back to Home
            </button>
          )}
        </div>
      </div>
    )
  }

  // Step 2: Email & Demo OTP Verification (common start for every role's signup form)
  if (step === 'verify-email') {
    return (
      <div className="px-4 py-10 sm:py-14 max-w-lg mx-auto w-full flex-1 flex items-center justify-center">
        <div className="w-full bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-xs font-medium text-slate-600">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Unified National Skill Portal SignUp</span>
            </div>

            <h1 className="mt-4 text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900">
              SignUp to SkillVistaar
            </h1>

            <p className="mt-3 text-base font-semibold text-slate-800">
              Verify Email Address
            </p>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => {
                resetOtpFlow()
                setStep('select-role')
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Change Persona ({activeRole.name})</span>
            </button>
          </div>

          {emailError && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {emailError}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="verify-email"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="verify-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setEmailError('')
                    }}
                    placeholder="e.g. yourname@example.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!isValidEmail}
                className={`w-full py-3.5 px-5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                  isValidEmail
                    ? 'bg-[#0b132b] hover:bg-[#152042] text-white shadow-sm cursor-pointer'
                    : 'bg-slate-300 text-white cursor-not-allowed'
                }`}
              >
                <span>Send Verification Code</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-5">
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200/80 text-xs text-blue-900 flex items-center justify-between gap-2">
                <div>
                  <p className="font-medium">
                    Verification code sent to <span className="font-semibold">{email}</span>
                  </p>
                  <p className="mt-0.5 text-blue-700">
                    Demo OTP: <span className="font-mono font-bold tracking-wider">{DEMO_OTP}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetOtpFlow}
                  className="text-xs font-semibold text-blue-700 hover:text-blue-900 underline shrink-0"
                >
                  Change
                </button>
              </div>

              <div>
                <label
                  htmlFor="otp-code"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Enter 6-Digit OTP <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => {
                      setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))
                      setEmailError('')
                    }}
                    placeholder="Enter 123456"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm font-mono tracking-widest text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={otpInput.length !== 6}
                className={`w-full py-3.5 px-5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                  otpInput.length === 6
                    ? 'bg-[#0b132b] hover:bg-[#152042] text-white shadow-sm cursor-pointer'
                    : 'bg-slate-300 text-white cursor-not-allowed'
                }`}
              >
                <span>Verify &amp; Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    )
  }

  // Step 4: Confirmation Screen
  if (step === 'submitted') {
    return (
      <div className="px-4 py-14 max-w-md mx-auto w-full">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {activeRole.name} Account Created
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Your <span className="font-medium text-blue-600">{activeRole.name}</span> signup for{' '}
            <span className="font-medium text-slate-900">{email}</span> has been recorded.
          </p>

          <div className="mt-6 flex flex-col gap-2">
            <button
              type="button"
              onClick={onBackHome}
              className="w-full py-2.5 rounded-xl bg-[#0b132b] hover:bg-[#152042] text-white text-sm font-medium transition-colors"
            >
              Back to Home
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('')
                resetOtpFlow()
                setFormValues({})
                setStep('select-role')
              }}
              className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium border border-slate-200 transition-colors"
            >
              Sign Up Another Role
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Step 3: Role-Specific Signup Form (after Email + OTP verification)
  const ActiveIcon = activeRole.icon
  const roleSpecificFields = activeRole.fields.filter((f) => f.name !== 'email')

  return (
    <div className="px-4 py-10 sm:py-14 max-w-lg mx-auto w-full">
      <button
        type="button"
        onClick={() => setStep('verify-email')}
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 mb-5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Email Verification</span>
      </button>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
          <div className="w-11 h-11 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
            <ActiveIcon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              {activeRole.name} SignUp
            </p>
            <h2 className="text-xl font-bold text-slate-900">
              Complete your {activeRole.name} registration
            </h2>
          </div>
        </div>

        {/* Verified Email Pill */}
        <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Verified email: <span className="font-semibold">{email}</span>
          </span>
        </div>

        <form onSubmit={handleSubmitForm} className="mt-5 space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {formError}
            </div>
          )}

          {roleSpecificFields.map((field) => {
            const isPassword = field.type === 'password'
            return (
              <div key={field.name}>
                <label
                  htmlFor={field.name}
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  {field.label}
                </label>
                <div className="relative">
                  <input
                    id={field.name}
                    type={isPassword && showPassword ? 'text' : field.type}
                    value={formValues[field.name] || ''}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        [field.name]: e.target.value,
                      }))
                    }
                    placeholder={field.placeholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {isPassword && (
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>
            )
          })}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#0b132b] hover:bg-[#152042] text-white text-sm font-semibold shadow-sm transition-colors"
          >
            Create {activeRole.name} Account
          </button>
        </form>
      </div>
    </div>
  )
}
