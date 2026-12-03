import { useState, useEffect } from 'react'
import { ArrowRight, Mail, Phone, ShieldCheck, Sparkles } from 'lucide-react'

function formatCountdown(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export default function OtpVerificationBox({
  targetLabel,
  targetIcon = 'mail',
  changeLabel,
  verifyButtonText,
  demoOtp,
  onChangeTarget,
  onResend,
  onVerified,
}) {
  const [otpInput, setOtpInput] = useState('')
  const [error, setError] = useState('')
  const [expiresIn, setExpiresIn] = useState(600) // 10 minutes
  const [resendIn, setResendIn] = useState(45)

  useEffect(() => {
    setOtpInput('')
    setError('')
    setExpiresIn(600)
    setResendIn(45)
  }, [demoOtp, targetLabel])

  useEffect(() => {
    const timer = setInterval(() => {
      setExpiresIn((prev) => (prev > 0 ? prev - 1 : 0))
      setResendIn((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (expiresIn === 0) {
      setError('Verification code expired. Please resend a new code.')
      return
    }
    if (otpInput.trim() !== demoOtp) {
      setError(`Invalid verification code. Enter ${demoOtp} or click Auto-fill.`)
      return
    }
    onVerified()
  }

  const TargetIcon = targetIcon === 'phone' ? Phone : Mail

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      {/* Code sent to row */}
      <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-slate-700 min-w-0">
          <TargetIcon className="w-4 h-4 text-blue-600 shrink-0" />
          <span className="truncate">
            Code sent to: <span className="font-semibold text-slate-900">{targetLabel}</span>
          </span>
        </div>
        <button
          type="button"
          onClick={onChangeTarget}
          className="font-semibold text-blue-600 hover:text-blue-700 shrink-0"
        >
          {changeLabel}
        </button>
      </div>

      {/* Demo / Dev Mode OTP Banner */}
      <div className="p-4 rounded-xl bg-amber-50/90 border border-amber-300/80 text-center">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-200/80 text-amber-900 text-[11px] font-semibold">
          <Sparkles className="w-3 h-3" />
          <span>Demo / Dev Mode OTP</span>
        </span>
        <div className="mt-2 text-2xl font-bold font-mono tracking-[0.25em] text-amber-950">
          {demoOtp}
        </div>
        <button
          type="button"
          onClick={() => {
            setOtpInput(demoOtp)
            setError('')
          }}
          className="mt-1.5 text-xs font-semibold text-amber-800 hover:text-amber-950 underline underline-offset-2"
        >
          Click to Auto-fill Code
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* 6-Digit OTP Input */}
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-2">
          Enter 6-Digit Verification Code <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={otpInput}
          onChange={(e) => {
            setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))
            setError('')
          }}
          placeholder="•   •   •   •   •   •"
          className="w-full px-4 py-3 rounded-xl border border-slate-300 text-center text-base font-mono tracking-[0.45em] text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span>
            Code expires in: <span className="font-semibold text-slate-700">{formatCountdown(expiresIn)}</span>
          </span>
          {resendIn > 0 ? (
            <span>Resend in {resendIn}s</span>
          ) : (
            <button
              type="button"
              onClick={onResend}
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Resend Code
            </button>
          )}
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
        <ShieldCheck className="w-4 h-4" />
        <span>{verifyButtonText}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  )
}

