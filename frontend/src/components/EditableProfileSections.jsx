import { useState } from 'react'
import { Edit3, Save, X } from 'lucide-react'
import { ROLE_SIGNUP_SCHEMAS } from '../data/signupSchemas'
import FormFieldRenderer, { validateSectionFields } from './FormFieldRenderer'
import { updateUserAccountProfile } from '../utils/authStore'

function formatFieldValue(val) {
  if (!val) return '—'
  if (typeof val === 'object') {
    if (val.officialName) return val.officialName
    if (val.name) return `${val.name}${val.size ? ` (${(val.size / 1024).toFixed(1)} KB)` : ''}`
    return JSON.stringify(val)
  }
  return String(val)
}

export default function EditableProfileSections({ user, onSessionUpdate }) {
  const [editingSectionId, setEditingSectionId] = useState(null)
  const [draftValues, setDraftValues] = useState(user?.profile || {})
  const [editError, setEditError] = useState('')
  const [savedNotice, setSavedNotice] = useState('')

  const sections = (ROLE_SIGNUP_SCHEMAS[user?.role] || []).filter((s) => s.id !== 'credentials')

  const startEditing = (sectionId) => {
    setDraftValues({ ...(user?.profile || {}) })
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
    setSavedNotice(`${section.title} updated successfully.`)
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Registered Profile &amp; Details</h2>
        <p className="text-xs text-slate-500">
          Review or edit any details you submitted during registration.
        </p>
      </div>

      {savedNotice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center justify-between">
          <span>{savedNotice}</span>
          <button type="button" onClick={() => setSavedNotice('')} className="underline font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {sections.map((section) => {
        const isEditing = editingSectionId === section.id
        const visibleFields = section.fields.filter(
          (f) => !f.showIf || f.showIf(isEditing ? draftValues : user?.profile || {})
        )

        return (
          <div key={section.id} className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">{section.title}</h3>
                {section.subtitle && <p className="text-xs text-slate-500 mt-0.5">{section.subtitle}</p>}
              </div>

              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => startEditing(section.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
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
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#0b132b] hover:bg-[#152042] text-white text-xs font-semibold"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save</span>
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
  )
}
