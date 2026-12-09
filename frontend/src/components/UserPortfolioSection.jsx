import { useState, useMemo } from 'react'
import { Check, Copy, Download, FileText } from 'lucide-react'
import { ROLE_SIGNUP_SCHEMAS } from '../data/signupSchemas'

function formatPlainValue(val) {
  if (val === undefined || val === null || val === '') return 'Not provided'
  if (typeof val === 'object') {
    if (val.officialName) {
      return `${val.officialName}${val.aisheCode ? ` (Code: ${val.aisheCode})` : ''}${val.affiliatedUniversityName ? ` — ${val.affiliatedUniversityName}` : ''}`
    }
    if (val.name) {
      const sizeText = val.size ? ` (${(val.size / 1024).toFixed(1)} KB)` : ''
      const dateText = val.uploadedAt ? `, uploaded ${val.uploadedAt.slice(0, 10)}` : ''
      return `${val.name}${sizeText}${dateText}`
    }
    return JSON.stringify(val)
  }
  return String(val)
}

export default function UserPortfolioSection({ user }) {
  const [copied, setCopied] = useState(false)

  const sections = useMemo(() => {
    const roleSchemas = ROLE_SIGNUP_SCHEMAS[user?.role] || []
    return roleSchemas.filter((s) => s.id !== 'credentials')
  }, [user?.role])

  const profile = user?.profile || {}

  // Collect any extra keys in profile not explicitly listed in schema fields
  const extraKeys = useMemo(() => {
    const knownNames = new Set(['email', 'mobile', 'username', 'password', 'confirmPassword'])
    for (const sec of sections) {
      for (const f of sec.fields) {
        knownNames.add(f.name)
      }
    }
    return Object.keys(profile).filter((k) => !knownNames.has(k))
  }, [sections, profile])

  const plainTextDocument = useMemo(() => {
    const lines = []
    lines.push('============================================================')
    lines.push('SKILLVISTAAR — COMPLETE USER PORTFOLIO & OFFICIAL RECORD')
    lines.push('============================================================')
    lines.push('')
    lines.push('1. ACCOUNT & PLATFORM IDENTITY')
    lines.push(`Account ID: ${user?.id || 'Not provided'}`)
    lines.push(`User Type / Role: ${user?.roleName || user?.role || 'Not provided'}`)
    lines.push(`Unified Username: ${user?.username || 'Not provided'}`)
    lines.push(`Verified Email: ${user?.email || 'Not provided'}`)
    lines.push(`Verified Mobile: ${user?.mobile ? `+91 ${user.mobile}` : 'Not provided'}`)
    lines.push(`Account Status: ${user?.status || 'Active'}`)
    lines.push(`Registered On: ${user?.createdAt ? user.createdAt.replace('T', ' ').slice(0, 19) : 'Not provided'}`)
    lines.push(`Last Profile Update: ${user?.updatedAt ? user.updatedAt.replace('T', ' ').slice(0, 19) : 'No updates yet'}`)
    lines.push(`Current Session Sign-In: ${user?.signedInAt ? user.signedInAt.replace('T', ' ').slice(0, 19) : 'Not provided'}`)
    lines.push('')

    sections.forEach((sec, idx) => {
      const visibleFields = sec.fields.filter((f) => !f.showIf || f.showIf(profile))
      lines.push(`${idx + 2}. ${sec.title.toUpperCase()}`)
      for (const field of visibleFields) {
        lines.push(`${field.label}: ${formatPlainValue(profile[field.name])}`)
      }
      lines.push('')
    })

    if (extraKeys.length > 0) {
      lines.push(`${sections.length + 2}. ADDITIONAL PLATFORM DATA`)
      for (const key of extraKeys) {
        lines.push(`${key}: ${formatPlainValue(profile[key])}`)
      }
      lines.push('')
    }

    if (Array.isArray(user?.warnings) && user.warnings.length > 0) {
      lines.push('COMPLIANCE / WARNING RECORD')
      user.warnings.forEach((w, i) => {
        lines.push(`${i + 1}. ${w.reason} (${w.issuedAt?.slice(0, 16).replace('T', ' ')})`)
      })
      lines.push('')
    }

    return lines.join('\n')
  }, [user, sections, profile, extraKeys])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plainTextDocument)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard permission errors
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

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <span>Complete User Portfolio (Plain Text Record)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Every detail recorded from your signup through your platform activity, displayed in full plain text.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b132b] hover:bg-[#152042] text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .txt</span>
          </button>
        </div>
      </div>

      {/* Plain Text Portfolio Document */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <pre className="whitespace-pre-wrap break-words font-mono text-xs sm:text-[13px] leading-relaxed text-slate-800">
          {plainTextDocument}
        </pre>
      </div>
    </div>
  )
}
