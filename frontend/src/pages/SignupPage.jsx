import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { USER_TYPES } from '../data/userTypes'
import OtpVerificationBox from '../components/OtpVerificationBox'
import SkillCalendar from '../components/SkillCalendar'
import TerritorySelector from '../components/TerritorySelector'
import InstitutionSearchPicker from '../components/InstitutionSearchPicker'
import SchoolSearchPicker from '../components/SchoolSearchPicker'
import {
  ROLE_USERNAME_PREFIX,
  formatUnifiedUsername,
  isUsernameAvailable,
  normalizeHandle,
  registerUnifiedUsername,
  suggestAvailableHandles,
  validateHandle,
} from '../utils/usernameSystem'
import { saveUserAccount } from '../utils/authStore'

const RING_RADIUS_PCT = 38

function generateDemoOtp() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export default function SignupPage({ initialRole = 'candidate', onBackHome, onNavigateLogin }) {
  const [selectedRole, setSelectedRole] = useState(initialRole)
  // 'select-role' | 'verify-email' | 'verify-mobile' | 'signup-form' | 'submitted'
  const [step, setStep] = useState('select-role')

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

  // Role-specific form state
  const [usernameHandle, setUsernameHandle] = useState('')
  const [claimedUsername, setClaimedUsername] = useState('')
  const [formValues, setFormValues] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    setSelectedRole(initialRole)
  }, [initialRole])

  const activeRole = USER_TYPES.find((r) => r.id === selectedRole) || USER_TYPES[0]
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
    setFormError('')
    resetAllVerification()
  }

  const handleSendEmailOtp = (e) => {
    e.preventDefault()
    setEmailError('')
    if (!isValidEmail) {
      setEmailError('Please enter a valid email address.')
      return
    }
    setEmailDemoOtp(generateDemoOtp())
    setEmailOtpSent(true)
  }

  const handleSendMobileOtp = (e) => {
    e.preventDefault()
    setMobileError('')
    if (!isValidMobile) {
      setMobileError('Please enter a valid 10-digit mobile number.')
      return
    }
    setMobileDemoOtp(generateDemoOtp())
    setMobileOtpSent(true)
  }

  const handleSubmitForm = (e) => {
    e.preventDefault()
    setFormError('')

    const handleCheck = validateHandle(usernameHandle)
    if (!handleCheck.valid) {
      setFormError(handleCheck.error)
      return
    }
    if (!isUsernameAvailable(selectedRole, usernameHandle)) {
      setFormError('That unified username is already taken. Please choose another.')
      return
    }

    const roleFields = activeRole.fields.filter((f) => f.name !== 'email')
    for (const field of roleFields) {
      if (field.type === 'institution_search' || field.type === 'school_search') {
        if (field.required && !formValues[field.name]?.officialName) {
          setFormError('Please select your institution/school from the Master Database or submit a new request.')
          return
        }
        continue
      }
      if (field.type === 'territory') {
        const terr = formValues[field.name] || {}
        if (field.required && (!terr.state || !terr.district || !terr.block)) {
          setFormError(`Please select State, District, and Local Block for ${field.label}.`)
          return
        }
        continue
      }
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

    const registered = registerUnifiedUsername(selectedRole, usernameHandle)
    saveUserAccount({
      role: selectedRole,
      roleName: activeRole.name,
      username: registered,
      email: email.trim(),
      mobile: mobile.trim(),
      password: formValues.password || '',
      profile: formValues,
    })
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

          {/* Verified Email Banner */}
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
                setUsernameHandle(suggestions[0] || '')
                setClaimedUsername('')
                setFormValues({ email: email.trim(), mobile: `+91 ${mobile.trim()}` })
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
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center">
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
            Your <span className="font-medium text-blue-600">{activeRole.name}</span> signup for{' '}
            <span className="font-medium text-slate-900">{email}</span> (+91 {mobile}) has been recorded.
          </p>

          <div className="mt-6 flex flex-col gap-2">
            {onNavigateLogin && (
              <button
                type="button"
                onClick={onNavigateLogin}
                className="w-full py-2.5 rounded-xl bg-[#0b132b] hover:bg-[#152042] text-white text-sm font-medium transition-colors"
              >
                Sign In to Workspace
              </button>
            )}
            <button
              type="button"
              onClick={onBackHome}
              className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium border border-slate-200 transition-colors"
            >
              Back to Home
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('')
                setMobile('')
                setUsernameHandle('')
                setClaimedUsername('')
                resetAllVerification()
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

  // Step 4: Role-Specific Signup Form (after Email + Mobile OTP verification)
  const ActiveIcon = activeRole.icon
  const roleSpecificFields = activeRole.fields.filter((f) => f.name !== 'email')
  const rolePrefix = ROLE_USERNAME_PREFIX[selectedRole] || 'user'
  const handleStatus = validateHandle(usernameHandle)
  const handleAvailable = handleStatus.valid && isUsernameAvailable(selectedRole, usernameHandle)
  const organizedUsername = formatUnifiedUsername(selectedRole, usernameHandle)
  const handleSuggestions = suggestAvailableHandles(
    formValues.fullName || formValues.companyName || formValues.instituteName || formValues.departmentName || email.split('@')[0],
    selectedRole
  )

  return (
    <div className="px-4 py-10 sm:py-14 max-w-lg mx-auto w-full">
      <button
        type="button"
        onClick={() => setStep('verify-mobile')}
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 mb-5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Mobile Verification</span>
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

        <form onSubmit={handleSubmitForm} className="mt-5 space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {formError}
            </div>
          )}

          {/* Unified Username Picker */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="unified-username"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-700"
              >
                Unified Username <span className="text-rose-500">*</span>
              </label>
              {usernameHandle && (
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    handleAvailable
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {handleAvailable
                    ? 'Available'
                    : handleStatus.valid
                    ? 'Already taken'
                    : 'Invalid'}
                </span>
              )}
            </div>

            <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
              <span className="px-3 py-2.5 bg-slate-100 border-r border-slate-200 text-xs font-mono font-semibold text-blue-700 select-none">
                @{rolePrefix}.
              </span>
              <input
                id="unified-username"
                type="text"
                value={usernameHandle}
                onChange={(e) => {
                  setUsernameHandle(normalizeHandle(e.target.value))
                  setFormError('')
                }}
                placeholder="your_handle"
                className="w-full px-3 py-2.5 text-sm font-mono text-slate-900 placeholder-slate-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>
                Organized ID:{' '}
                <span className="font-mono font-semibold text-slate-800">{organizedUsername}</span>
              </span>
            </div>

            {handleSuggestions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] text-slate-500">Suggestions:</span>
                {handleSuggestions.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => {
                      setUsernameHandle(sug)
                      setFormError('')
                    }}
                    className="px-2 py-0.5 rounded-md bg-white border border-slate-200 hover:border-blue-300 text-[11px] font-mono text-slate-700 hover:text-blue-700 transition-colors"
                  >
                    @{rolePrefix}.{sug}
                  </button>
                ))}
              </div>
            )}
          </div>

          {roleSpecificFields.map((field) => {
            const isPassword = field.type === 'password'
            const isDate = field.type === 'date'
            const isTerritory = field.type === 'territory'
            const isSelect = field.type === 'select'
            const isInstitutionSearch = field.type === 'institution_search'
            const isSchoolSearch = field.type === 'school_search'
            return (
              <div key={field.name}>
                <label
                  htmlFor={field.name}
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  {field.label}
                  {field.required && <span className="text-rose-500 ml-0.5">*</span>}
                </label>
                {isSchoolSearch ? (
                  <SchoolSearchPicker
                    selectedSchool={formValues[field.name] || null}
                    requesterEmail={email.trim()}
                    onSelectSchool={(sch) => {
                      setFormValues((prev) => ({
                        ...prev,
                        [field.name]: sch,
                        territory: {
                          state: sch.state || prev.territory?.state || '',
                          district: sch.district || prev.territory?.district || '',
                          block: prev.territory?.block || '',
                        },
                      }))
                      setFormError('')
                    }}
                  />
                ) : isInstitutionSearch ? (
                  <InstitutionSearchPicker
                    selectedInstitution={formValues[field.name] || null}
                    requesterEmail={email.trim()}
                    onSelectInstitution={(inst) => {
                      setFormValues((prev) => ({
                        ...prev,
                        [field.name]: inst,
                        instituteName: inst.officialName || prev.instituteName || '',
                        territory: {
                          state: inst.state || prev.territory?.state || '',
                          district: inst.district || prev.territory?.district || '',
                          block: prev.territory?.block || '',
                        },
                      }))
                      setFormError('')
                    }}
                  />
                ) : isTerritory ? (
                  <TerritorySelector
                    value={formValues[field.name] || {}}
                    onChange={(val) => {
                      setFormValues((prev) => ({
                        ...prev,
                        [field.name]: val,
                      }))
                      setFormError('')
                    }}
                  />
                ) : isDate ? (
                  <SkillCalendar
                    id={field.name}
                    value={formValues[field.name] || ''}
                    onChange={(val) => {
                      setFormValues((prev) => ({
                        ...prev,
                        [field.name]: val,
                      }))
                      setFormError('')
                    }}
                    placeholder={field.placeholder}
                    minDate={field.minDate}
                    maxDate={field.maxDate}
                  />
                ) : isSelect ? (
                  <select
                    id={field.name}
                    value={formValues[field.name] || ''}
                    onChange={(e) => {
                      setFormValues((prev) => ({
                        ...prev,
                        [field.name]: e.target.value,
                      }))
                      setFormError('')
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">{field.placeholder || `Select ${field.label}`}</option>
                    {(field.options || []).map((opt) =>
                      typeof opt === 'string' ? (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ) : (
                        <optgroup key={opt.group} label={opt.group}>
                          {opt.items.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </optgroup>
                      )
                    )}
                  </select>
                ) : (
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
                )}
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
