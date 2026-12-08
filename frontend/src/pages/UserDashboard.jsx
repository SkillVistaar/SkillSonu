import { useState } from 'react'
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Edit3,
  FileText,
  Landmark,
  LogOut,
  MapPin,
  Presentation,
  Save,
  School,
  ShieldCheck,
  User,
  X,
} from 'lucide-react'
import { USER_TYPES } from '../data/userTypes'
import { ROLE_SIGNUP_SCHEMAS } from '../data/signupSchemas'
import FormFieldRenderer, { validateSectionFields } from '../components/FormFieldRenderer'
import { updateUserAccountProfile } from '../utils/authStore'

const ROLE_WORKSPACE_CONFIG = {
  candidate: {
    title: 'Candidate Learning & Career Workspace',
    icon: User,
    highlights: [
      { label: 'Skill Profile', value: 'Active', icon: Award },
      { label: 'NSQF & Certifications', value: 'Ready to Link', icon: BookOpen },
      { label: 'Job & Apprenticeship Match', value: 'Enabled', icon: Briefcase },
    ],
  },
  trainer: {
    title: 'Teachers & Trainers Faculty Workspace',
    icon: Presentation,
    highlights: [
      { label: 'Faculty Standing', value: 'Registered', icon: Award },
      { label: 'Course & Cohort Delivery', value: 'Ready', icon: BookOpen },
      { label: 'Assessment & ToT Status', value: 'Active', icon: ShieldCheck },
    ],
  },
  employer: {
    title: 'Employer & Enterprise Hiring Workspace',
    icon: Building2,
    highlights: [
      { label: 'Enterprise Verification', value: 'Documents Submitted', icon: ShieldCheck },
      { label: 'Talent Discovery', value: 'Enabled', icon: Briefcase },
      { label: 'Statutory Compliance', value: 'Recorded', icon: FileText },
    ],
  },
  institute: {
    title: 'Institute & Campus Administration Workspace',
    icon: School,
    highlights: [
      { label: 'Campus Registration', value: 'Pending Verification', icon: ShieldCheck },
      { label: 'Affiliation Order', value: 'Submitted', icon: FileText },
      { label: 'Batch & Placement Portal', value: 'Ready', icon: BookOpen },
    ],
  },
  government: {
    title: 'Government Nodal Officer Command Workspace',
    icon: Landmark,
    highlights: [
      { label: 'Jurisdiction Access', value: 'Configured', icon: MapPin },
      { label: 'Nodal Officer Authorization', value: 'Documents Submitted', icon: ShieldCheck },
      { label: 'Regional Skill Oversight', value: 'Active', icon: Award },
    ],
  },
}

function formatFieldValue(val) {
  if (!val) return '—'
  if (typeof val === 'object') {
    if (val.officialName) return val.officialName
    if (val.name) return `${val.name}${val.size ? ` (${(val.size / 1024).toFixed(1)} KB)` : ''}`
    return JSON.stringify(val)
  }
  return String(val)
}

export default function UserDashboard({ user, onSessionUpdate, onSignOut, onBackHome }) {
  const [editingSectionId, setEditingSectionId] = useState(null)
  const [draftValues, setDraftValues] = useState(user?.profile || {})
  const [editError, setEditError] = useState('')
  const [savedNotice, setSavedNotice] = useState('')

  const roleMeta = USER_TYPES.find((r) => r.id === user?.role) || USER_TYPES[0]
  const workspace = ROLE_WORKSPACE_CONFIG[user?.role] || ROLE_WORKSPACE_CONFIG.candidate
  const WorkspaceIcon = workspace.icon
  const sections = (ROLE_SIGNUP_SCHEMAS[user?.role] || []).filter((s) => s.id !== 'credentials')

  const startEditing = (sectionId) => {
    setDraftValues({ ...(user?.profile || {}) })
    setEditingSectionId(sectionId)
    setEditError('')
    setSavedNotice('')
  }

  const cancelEditing = () => {
    setEditingSectionId(null)
    setEditError('')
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
    setSavedNotice(`${section.title} updated successfully.`)
  }

  const displayName =
    user?.profile?.fullName ||
    user?.profile?.companyName ||
    user?.profile?.instituteName ||
    user?.profile?.nodalOfficerName ||
    user?.username

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Workspace Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#0b132b] text-white flex items-center justify-center shrink-0">
              <WorkspaceIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">{displayName}</div>
              <div className="text-[11px] font-mono text-blue-600 truncate">
                {user?.username} · {roleMeta.name}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackHome}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
            >
              Home
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-semibold text-rose-700"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto w-full px-6 py-8 space-y-6">
        {/* Hero / Identity Summary */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{workspace.title}</span>
              </span>
              <h1 className="mt-2.5 text-2xl font-bold text-slate-900">
                Welcome, {displayName}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{user?.email}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>+91 {user?.mobile}</span>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-mono font-semibold text-slate-800">
                  {user?.username}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {workspace.highlights.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.label} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-blue-600 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-medium text-slate-500">{item.label}</div>
                    <div className="text-sm font-bold text-slate-900">{item.value}</div>
                  </div>
                </div>
              )
            })}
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

        {/* Editable Profile Sections */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Registered Profile &amp; Details</h2>
              <p className="text-xs text-slate-500">
                You can review and update any of your submitted details at any time.
              </p>
            </div>
          </div>

          {sections.map((section) => {
            const isEditing = editingSectionId === section.id
            const visibleFields = section.fields.filter(
              (f) => !f.showIf || f.showIf(isEditing ? draftValues : user?.profile || {})
            )

            return (
              <div key={section.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{section.title}</h3>
                    {section.subtitle && <p className="text-xs text-slate-500 mt-0.5">{section.subtitle}</p>}
                  </div>

                  {!isEditing ? (
                    <button
                      type="button"
                      onClick={() => startEditing(section.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveSection(section)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#0b132b] hover:bg-[#152042] text-white text-xs font-semibold"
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
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {visibleFields.map((field) => (
                      <div key={field.name} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                        <div className="text-[11px] font-medium text-slate-500">{field.label}</div>
                        <div className="mt-0.5 text-sm font-semibold text-slate-900 break-words">
                          {formatFieldValue(user?.profile?.[field.name])}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
