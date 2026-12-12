import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { USER_TYPES } from '../data/userTypes'
import { ROLE_SIGNUP_SCHEMAS } from '../data/signupSchemas'
import OtpVerificationBox from '../components/OtpVerificationBox'
import FormFieldRenderer, { validateSectionFields } from '../components/FormFieldRenderer'
import {
  formatUnifiedUsername,
  registerUnifiedUsername,
  suggestAvailableHandles,
} from '../utils/usernameSystem'
import {
  authenticateUser,
  checkIdentifierAvailabilityAsync,
  saveUserAccountAsync,
} from '../utils/authStore'

const RING_RADIUS_PCT = 38

function generateDemoOtp() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export default function SignupPage({
  initialRole = 'candidate',
  onBackHome,
  onNavigateLogin,
  onSignedUpAndLogin,
}) {
  const [selectedRole, setSelectedRole] = useState(initialRole)
  // 'select-role' | 'verify-email' | 'verify-mobile' | 'signup-form' | 'submitted'
  const [step, setStep] = useState('select-role')
  const [sectionIdx, setSectionIdx] = useState(0)

  // Email verification state
  const [email, setEmail] = useState('')
  const [emailOtpSent, setEmailOtpSent] = useState(false)
  const [emailDemoOtp, setEmailDemoOtp] = useState('')
  const [emailError, setEmailError] = useState('')

  // Mobile verification state
  const [mobile, setMobile] = useState('')
  const [mobileOtpSent, setMobileOtpSent] = useState(false)
  const [mobileDemoOtp, setMobileDemoOtp] = useState('')
  const [mobileError, setMobileError] = useState('')

  // Role-specific sectioned form state
  const [formValues, setFormValues] = useState({})
  const [claimedUsername, setClaimedUsername] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setSelectedRole(initialRole)
  }, [initialRole])

  const activeRole = USER_TYPES.find((r) => r.id === selectedRole) || USER_TYPES[0]
  const sections = ROLE_SIGNUP_SCHEMAS[selectedRole] || []
  const currentSection = sections[sectionIdx] || sections[0]
  const isLastSection = sectionIdx >= sections.length - 1

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  const isValidMobile = /^\d{10}$/.test(mobile.trim())

  const resetAllVerification = () => {
    setEmailOtpSent(false)
    setEmailDemoOtp('')
    setEmailError('')
    setMobileOtpSent(false)
    setMobileDemoOtp('')
    setMobileError('')
  }

  const handleSelectRole = (roleId) => {
    setSelectedRole(roleId)
    setFormValues({})
    setSectionIdx(0)
    setFormError('')
    resetAllVerification()
  }

  const handleSendEmailOtp = async (e) => {
    e.preventDefault()
    setEmailError('')
    if (!isValidEmail) {
      setEmailError('Please enter a valid email address.')
      return
    }
    const { emailAvailable } = await checkIdentifierAvailabilityAsync({ email: email.trim() })
    if (!emailAvailable) {
      setEmailError('This email address is already registered. Please sign in or use a different email.')
      return
    }
    setEmailDemoOtp(generateDemoOtp())
    setEmailOtpSent(true)
  }

  const handleSendMobileOtp = async (e) => {
    e.preventDefault()
    setMobileError('')
    if (!isValidMobile) {
      setMobileError('Please enter a valid 10-digit mobile number.')
      return
    }
    const { mobileAvailable } = await checkIdentifierAvailabilityAsync({ mobile: mobile.trim() })
    if (!mobileAvailable) {
      setMobileError('This mobile number is already registered. Please sign in or use a different number.')
      return
    }
    setMobileDemoOtp(generateDemoOtp())
    setMobileOtpSent(true)
  }

  const handleFieldChange = (name, value) => {
    setFormValues((prev) => ({ ...prev, [name]: value }))
    setFormError('')
  }

  const handleBulkUpdate = (patch) => {
    setFormValues((prev) => ({ ...prev, ...patch }))
    setFormError('')
  }

  const handleNextOrSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    const err = validateSectionFields(currentSection.fields, formValues, selectedRole)
    if (err) {
      setFormError(err)
      return
    }

    const hasUsernameField = currentSection.fields.some((f) => f.name === 'username')
    if (hasUsernameField && formValues.username) {
      const candidateUsername = formatUnifiedUsername(selectedRole, formValues.username)
      const { usernameAvailable } = await checkIdentifierAvailabilityAsync({
        username: candidateUsername,
      })
      if (!usernameAvailable) {
        setFormError('This username is already taken. Please choose a different username.')
        return
      }
    }

    if (!isLastSection) {
      setSectionIdx((i) => i + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setSubmitting(true)
    const candidateUsername = formatUnifiedUsername(selectedRole, formValues.username || '')
    const { password: _pwd, confirmPassword: _cpwd, ...profileData } = formValues

    const saveResult = await saveUserAccountAsync({
      role: selectedRole,
      roleName: activeRole.name,
      username: candidateUsername,
      email: email.trim(),
      mobile: mobile.trim(),
      password: formValues.password || '',
      profile: {
        ...profileData,
        email: email.trim(),
        mobile: `+91 ${mobile.trim()}`,
      },
    })

    if (saveResult && saveResult.ok === false) {
      setSubmitting(false)
      setFormError(saveResult.error || 'Email, mobile number, or username is already registered.')
      return
    }

    const registered = registerUnifiedUsername(selectedRole, formValues.username || '')
    // Auto-authenticate into the new user's workspace session
    authenticateUser(registered, formValues.password || '', true)

    setSubmitting(false)
    setClaimedUsername(registered)
    setStep('submitted')
  }

  // Step 1: Circular User-Type Selector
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
            onClick={() => {
              resetAllVerification()
              setStep('verify-email')
            }}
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

  // Step 2: Verify Email Address + Demo OTP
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
                resetAllVerification()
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

          <div className="mt-5">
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
                disabled={emailOtpSent}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setEmailError('')
                }}
                placeholder="e.g. yourname@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {!emailOtpSent ? (
            <form onSubmit={handleSendEmailOtp} className="mt-5">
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
            <OtpVerificationBox
              targetLabel={email.trim()}
              targetIcon="mail"
              changeLabel="Change Email"
              verifyButtonText="Verify Email & Continue"
              demoOtp={emailDemoOtp}
              onChangeTarget={() => {
                setEmailOtpSent(false)
                setEmailDemoOtp('')
                setEmailError('')
              }}
              onResend={() => setEmailDemoOtp(generateDemoOtp())}
              onVerified={() => {
                setMobileOtpSent(false)
                setMobileDemoOtp('')
                setMobileError('')
                setStep('verify-mobile')
              }}
            />
          )}
        </div>
      </div>
    )
  }

  // Step 3: Enter Mobile Phone + Demo OTP
  if (step === 'verify-mobile') {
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
              Enter Mobile Phone
            </p>
          </div>

          <div className="mt-6 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300/80 flex items-center gap-2 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate">
              Email Verified: <span className="font-semibold">{email.trim()}</span>
            </span>
          </div>

          {mobileError && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {mobileError}
            </div>
          )}

          <div className="mt-5">
            <label
              htmlFor="verify-mobile"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-2"
            >
              Mobile Phone Number <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-sm font-semibold text-slate-700 select-none">
                +91
              </span>
              <input
                id="verify-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                disabled={mobileOtpSent}
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))
                  setMobileError('')
                }}
                placeholder="9876543210"
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            {!mobileOtpSent && (
              <p className="mt-2 text-xs text-slate-500">
                We will send a 6-digit SMS verification code to verify your mobile identity.
              </p>
            )}
          </div>

          {!mobileOtpSent ? (
            <form onSubmit={handleSendMobileOtp} className="mt-5">
              <button
                type="submit"
                disabled={!isValidMobile}
                className={`w-full py-3.5 px-5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                  isValidMobile
                    ? 'bg-[#0b132b] hover:bg-[#152042] text-white shadow-sm cursor-pointer'
                    : 'bg-slate-300 text-white cursor-not-allowed'
                }`}
              >
                <span>Send Verification Code</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <OtpVerificationBox
              targetLabel={`+91 ${mobile.trim()}`}
              targetIcon="phone"
              changeLabel="Change Number"
              verifyButtonText="Verify Mobile & Continue"
              demoOtp={mobileDemoOtp}
              onChangeTarget={() => {
                setMobileOtpSent(false)
                setMobileDemoOtp('')
                setMobileError('')
              }}
              onResend={() => setMobileDemoOtp(generateDemoOtp())}
              onVerified={() => {
                const emailSeed = email.split('@')[0] || activeRole.id
                const suggestions = suggestAvailableHandles(emailSeed, selectedRole)
                setFormValues({
                  username: suggestions[0] || '',
                  email: email.trim(),
                  mobile: `+91 ${mobile.trim()}`,
                })
                setSectionIdx(0)
                setFormError('')
                setStep('signup-form')
              }}
            />
          )}
        </div>
      </div>
    )
  }

  // Step 5: Confirmation Screen
  if (step === 'submitted') {
    return (
      <div className="px-4 py-14 max-w-md mx-auto w-full">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {activeRole.name} Account Created
          </h2>
          {claimedUsername && (
            <div className="mt-3 inline-flex items-center px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-sm font-mono font-semibold text-blue-700">
              {claimedUsername}
            </div>
          )}
          <p className="mt-3 text-sm text-slate-600">
            Your <span className="font-medium text-blue-600">{activeRole.name}</span> registration for{' '}
            <span className="font-medium text-slate-900">{email}</span> (+91 {mobile}) is complete.
          </p>

          <div className="mt-6 flex flex-col gap-2">
            {onSignedUpAndLogin && (
              <button
                type="button"
                onClick={onSignedUpAndLogin}
                className="w-full py-2.5 rounded-xl bg-[#0b132b] hover:bg-[#152042] text-white text-sm font-medium transition-colors"
              >
                Open {activeRole.name} Dashboard
              </button>
            )}
            {onNavigateLogin && (
              <button
                type="button"
                onClick={onNavigateLogin}
                className="w-full py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium transition-colors"
              >
                Go to Sign In
              </button>
            )}
            <button
              type="button"
              onClick={onBackHome}
              className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium border border-slate-200 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Step 4: Role-Specific Multi-Section Registration Form
  const ActiveIcon = activeRole.icon

  return (
    <div className="px-4 py-10 sm:py-14 max-w-2xl mx-auto w-full">
      <button
        type="button"
        onClick={() => {
          if (sectionIdx > 0) {
            setSectionIdx((i) => i - 1)
            setFormError('')
          } else {
            setStep('verify-mobile')
          }
        }}
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 mb-5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{sectionIdx > 0 ? 'Previous Section' : 'Back to Mobile Verification'}</span>
      </button>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
        {/* Role Header */}
        <div className="flex items-center justify-between gap-3 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
              <ActiveIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                {activeRole.name} Registration
              </p>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {currentSection?.title}
              </h2>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full bg-slate-100 text-xs font-mono font-semibold text-slate-700 shrink-0">
            Step {sectionIdx + 1} / {sections.length}
          </span>
        </div>

        {/* Section Progress Bar */}
        <div className="mt-4 flex gap-1.5">
          {sections.map((sec, idx) => (
            <div
              key={sec.id}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                idx <= sectionIdx ? 'bg-blue-600' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Verified Email & Mobile Pills */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800 truncate">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate font-medium">{email.trim()}</span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800 truncate">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate font-medium">+91 {mobile.trim()}</span>
          </div>
        </div>

        {currentSection?.subtitle && (
          <p className="mt-4 text-xs text-slate-500">{currentSection.subtitle}</p>
        )}

        <form onSubmit={handleNextOrSubmit} className="mt-5 space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {formError}
            </div>
          )}

          {currentSection?.fields.map((field) => (
            <FormFieldRenderer
              key={field.name}
              field={field}
              values={formValues}
              selectedRole={selectedRole}
              emailSeed={email.split('@')[0] || activeRole.id}
              onChange={handleFieldChange}
              onBulkUpdate={handleBulkUpdate}
              onError={setFormError}
            />
          ))}

          <div className="pt-2 flex items-center gap-3">
            {sectionIdx > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSectionIdx((i) => i - 1)
                  setFormError('')
                }}
                className="px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
              >
                Previous
              </button>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 px-5 rounded-xl bg-[#0b132b] hover:bg-[#152042] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <span>
                {submitting
                  ? 'Saving Registration...'
                  : isLastSection
                  ? `Complete ${activeRole.name} Registration`
                  : 'Save & Continue'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
