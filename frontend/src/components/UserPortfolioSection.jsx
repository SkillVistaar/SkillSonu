import { useState, useMemo } from 'react'
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  FileCheck2,
  FileText,
  Save,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'
import { ROLE_SIGNUP_SCHEMAS } from '../data/signupSchemas'
import FormFieldRenderer, { validateSectionFields } from './FormFieldRenderer'
import { updateUserAccountProfile } from '../utils/authStore'

function formatDisplayValue(val) {
  if (val === undefined || val === null || val === '') return null
  if (typeof val === 'object') {
    if (val.officialName) {
      return `${val.officialName}${val.aisheCode ? ` (${val.aisheCode})` : ''}`
    }
    if (val.name) {
      const sizeText = val.size ? ` · ${(val.size / 1024).toFixed(1)} KB` : ''
      return `${val.name}${sizeText}`
    }
    return JSON.stringify(val)
  }
  return String(val)
}

export default function UserPortfolioSection({ user, onSessionUpdate }) {
  const [copied, setCopied] = useState(false)
  const [editingSectionId, setEditingSectionId] = useState(null)
  const [draftValues, setDraftValues] = useState(user?.profile || {})
  const [editError, setEditError] = useState('')
  const [savedNotice, setSavedNotice] = useState('')

  const sections = useMemo(() => {
    const roleSchemas = ROLE_SIGNUP_SCHEMAS[user?.role] || []
    return roleSchemas.filter((s) => s.id !== 'credentials')
  }, [user?.role])

  const profile = user?.profile || {}

  // Profile completeness calculation
  const completeness = useMemo(() => {
    let total = 0
    let filled = 0
    for (const sec of sections) {
      const visible = sec.fields.filter((f) => !f.showIf || f.showIf(profile))
      for (const f of visible) {
        total += 1
        if (formatDisplayValue(profile[f.name]) !== null) filled += 1
      }
    }
    const pct = total > 0 ? Math.round((filled / total) * 100) : 100
    return { total, filled, pct }
  }, [sections, profile])

  // Collect any extra keys in profile not explicitly listed in schema fields
  const extraKeys = useMemo(() => {
    const knownNames = new Set(['email', 'mobile', 'username', 'password', 'confirmPassword'])
    for (const sec of sections) {
      for (const f of sec.fields) knownNames.add(f.name)
    }
    return Object.keys(profile).filter((k) => !knownNames.has(k))
  }, [sections, profile])

  const plainTextDocument = useMemo(() => {
    const lines = [
      'SKILLVISTAAR — COMPLETE USER PORTFOLIO & OFFICIAL RECORD',
      '======================================================',
      `Account ID: ${user?.id || 'Not provided'}`,
      `User Type: ${user?.roleName || user?.role || 'Not provided'}`,
      `Unified Username: ${user?.username || 'Not provided'}`,
      `Verified Email: ${user?.email || 'Not provided'}`,
      `Verified Mobile: ${user?.mobile ? `+91 ${user.mobile}` : 'Not provided'}`,
      `Account Status: ${user?.status || 'Active'}`,
      '',
    ]
    sections.forEach((sec) => {
      const visibleFields = sec.fields.filter((f) => !f.showIf || f.showIf(profile))
      lines.push(`[${sec.title}]`)
      for (const field of visibleFields) {
        lines.push(`${field.label}: ${formatDisplayValue(profile[field.name]) || 'Not provided'}`)
      }
      lines.push('')
    })
    return lines.join('\n')
  }, [user, sections, profile])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plainTextDocument)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard errors
    }
  }

  const handleDownloadTxt = () => {
    const blob = new Blob([plainTextDocument], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(user?.username || 'skillvistaar').replace(/[^a-z0-9_]/gi, '_')}_portfolio.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const startEditing = (sectionId) => {
    setDraftValues({ ...profile })
    setEditingSectionId(sectionId)
    setEditError('')
    setSavedNotice('')
  }

  const handleSaveSection = (section) => {
    setEditError('')
    const err = validateSectionFields(section.fields, draftValues, user.role, true)
    if (err) {
      setEditError(err)
      return
    }
    const updatedSession = updateUserAccountProfile(user.id, draftValues)
    if (updatedSession && onSessionUpdate) {
      onSessionUpdate(updatedSession)
    }
    setEditingSectionId(null)
    setSavedNotice(`${section.title} updated and saved to your portfolio.`)
  }

  const displayName =
    profile.fullName ||
    profile.companyName ||
    profile.instituteName ||
    profile.nodalOfficerName ||
    user?.username ||
    'User'

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')

  return (
    <div className="space-y-6">
      {/* Hero Portfolio Header */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <div className="h-2 w-full bg-gradient-to-r from-[#0b132b] via-blue-600 to-emerald-500" />
        <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0b132b] to-blue-700 text-white font-bold text-lg flex items-center justify-center shrink-0 shadow-sm">
              {initials || 'SV'}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-semibold text-blue-700">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{user?.roleName}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{user?.status || 'Active'}</span>
                </span>
              </div>
              <h1 className="mt-1.5 text-xl sm:text-2xl font-bold text-slate-900 truncate">
                {displayName}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="font-mono font-semibold text-blue-700 bg-blue-50/70 px-2 py-0.5 rounded-md">
                  {user?.username}
                </span>
                <span>·</span>
                <span>{user?.email}</span>
                <span>·</span>
                <span>+91 {user?.mobile}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
            {/* Completeness Meter */}
            <div className="w-full sm:w-52 bg-slate-50 border border-slate-200/80 rounded-2xl p-3">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-slate-600 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-blue-600" />
                  <span>Portfolio Completeness</span>
                </span>
                <span className="font-mono text-blue-700">{completeness.pct}%</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all duration-300"
                  style={{ width: `${completeness.pct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Text'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b132b] hover:bg-[#152042] text-white text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export .txt</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center justify-between">
          <span>{savedNotice}</span>
          <button type="button" onClick={() => setSavedNotice('')} className="underline font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {/* Account & Platform Identity Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Account &amp; Platform Identity
            </h2>
          </div>
          <span className="text-[11px] font-medium text-slate-400">Verified System Record</span>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            ['Account ID', user?.id],
            ['User Type / Role', user?.roleName],
            ['Unified Username', user?.username],
            ['Verified Email', user?.email],
            ['Verified Mobile', user?.mobile ? `+91 ${user.mobile}` : null],
            ['Account Status', user?.status || 'Active'],
            ['Registered On', user?.createdAt ? user.createdAt.replace('T', ' ').slice(0, 19) : null],
            ['Last Profile Update', user?.updatedAt ? user.updatedAt.replace('T', ' ').slice(0, 19) : 'No updates yet'],
            ['Current Session Sign-In', user?.signedInAt ? user.signedInAt.replace('T', ' ').slice(0, 19) : null],
          ].map(([label, value]) => (
            <div key={label} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="text-[11px] font-medium text-slate-500">{label}</div>
              <div className="mt-0.5 text-xs sm:text-sm font-semibold text-slate-900 break-words">
                {value || 'Not provided'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive & Editable Role-Specific Portfolio Sections */}
      {sections.map((section) => {
        const isEditing = editingSectionId === section.id
        const visibleFields = section.fields.filter(
          (f) => !f.showIf || f.showIf(isEditing ? draftValues : profile)
        )
        const sectionFilledCount = visibleFields.filter(
          (f) => formatDisplayValue(profile[f.name]) !== null
        ).length

        return (
          <div
            key={section.id}
            className={`bg-white border rounded-2xl p-5 sm:p-6 shadow-sm transition-all ${
              isEditing ? 'border-blue-400 ring-2 ring-blue-500/15' : 'border-slate-200'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">{section.title}</h3>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-mono font-semibold text-slate-600">
                    {sectionFilledCount}/{visibleFields.length}
                  </span>
                </div>
                {section.subtitle && (
                  <p className="text-xs text-slate-500 mt-0.5">{section.subtitle}</p>
                )}
              </div>

              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => startEditing(section.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 text-xs font-semibold text-slate-700 transition-colors self-start sm:self-auto"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Section</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSectionId(null)
                      setEditError('')
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveSection(section)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </button>
                </div>
              )}
            </div>

            {isEditing ? (
              <div className="mt-4 space-y-4">
                {editError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                    {editError}
                  </div>
                )}
                {visibleFields.map((field) => (
                  <FormFieldRenderer
                    key={field.name}
                    field={field}
                    values={draftValues}
                    selectedRole={user.role}
                    emailSeed={user.email}
                    onChange={(name, val) => {
                      setDraftValues((prev) => ({ ...prev, [name]: val }))
                      setEditError('')
                    }}
                    onBulkUpdate={(patch) => {
                      setDraftValues((prev) => ({ ...prev, ...patch }))
                      setEditError('')
                    }}
                    onError={setEditError}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {visibleFields.map((field) => {
                  const formatted = formatDisplayValue(profile[field.name])
                  const isMissing = formatted === null
                  const isFile = field.type === 'file'
                  return (
                    <div
                      key={field.name}
                      onClick={() => startEditing(section.id)}
                      title="Click to edit this section"
                      className={`p-3.5 rounded-xl border cursor-pointer transition-colors ${
                        isMissing
                          ? 'bg-amber-50/40 border-amber-200/70 hover:border-amber-300'
                          : 'bg-slate-50 border-slate-200/70 hover:border-blue-300 hover:bg-blue-50/20'
                      }`}
                    >
                      <div className="text-[11px] font-medium text-slate-500 flex items-center justify-between gap-2">
                        <span>{field.label}</span>
                        {isMissing && (
                          <span className="text-[10px] font-semibold text-amber-700">Add</span>
                        )}
                      </div>
                      <div
                        className={`mt-1 text-xs sm:text-sm font-semibold break-words flex items-center gap-1.5 ${
                          isMissing ? 'text-slate-400 italic font-normal' : 'text-slate-900'
                        }`}
                      >
                        {isFile && !isMissing && (
                          <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        <span>{formatted || 'Not provided'}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}

      {/* Any Extra Platform Fields */}
      {extraKeys.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
            Additional Platform Records
          </h3>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {extraKeys.map((key) => (
              <div key={key} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <div className="text-[11px] font-medium text-slate-500">{key}</div>
                <div className="mt-0.5 text-sm font-semibold text-slate-900 break-words">
                  {formatDisplayValue(profile[key]) || 'Not provided'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
