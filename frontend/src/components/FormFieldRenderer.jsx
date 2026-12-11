import { useState } from 'react'
import { CheckCircle2, Eye, EyeOff, FileCheck2, Upload } from 'lucide-react'
import { ALL_STATES, getBlocksForDistrict, getDistrictsForState } from '../data/territoryData'
import {
  ROLE_USERNAME_PREFIX,
  formatUnifiedUsername,
  isUsernameAvailable,
  normalizeHandle,
  suggestAvailableHandles,
  validateHandle,
} from '../utils/usernameSystem'
import { validateStrongPassword } from '../utils/authStore'
import SkillCalendar from './SkillCalendar'
import InstitutionSearchPicker from './InstitutionSearchPicker'

export function validateSectionFields(fields, values, selectedRole, skipCredentialFields = false) {
  for (const field of fields) {
    if (field.showIf && !field.showIf(values)) continue
    if (skipCredentialFields && ['username', 'password', 'confirm_password'].includes(field.type)) {
      continue
    }

    const val = values[field.name]

    if (field.type === 'username') {
      const check = validateHandle(val || '')
      if (!check.valid) return check.error
      if (!isUsernameAvailable(selectedRole, val || '')) {
        return 'That unified username is already taken. Please choose another.'
      }
      continue
    }

    if (field.type === 'password') {
      const pwdCheck = validateStrongPassword(val || '')
      if (!pwdCheck.valid) return pwdCheck.message
      continue
    }

    if (field.type === 'confirm_password') {
      if ((val || '') !== (values.password || '')) {
        return 'Password and Confirm Password do not match.'
      }
      continue
    }

    if (field.type === 'file') {
      if (field.required && !val?.name) {
        return `Please upload ${field.label}.`
      }
      continue
    }

    if (field.type === 'institution_search') {
      if (field.required && !val?.officialName) {
        return `Please select ${field.label}.`
      }
      continue
    }

    const strVal = String(val || '').trim()
    if (field.required && !strVal) {
      return `Please enter or select ${field.label}.`
    }
    if (strVal && field.pattern && !field.pattern.test(strVal)) {
      return field.patternMessage || `Invalid format for ${field.label}.`
    }
  }
  return ''
}

export default function FormFieldRenderer({
  field,
  values,
  selectedRole,
  emailSeed = '',
  onChange,
  onBulkUpdate,
  onError,
}) {
  const [showPassword, setShowPassword] = useState(false)
  const val = values[field.name]

  if (field.showIf && !field.showIf(values)) {
    return null
  }

  if (field.type === 'username') {
    const rolePrefix = ROLE_USERNAME_PREFIX[selectedRole] || 'user'
    const handle = val || ''
    const status = validateHandle(handle)
    const available = status.valid && isUsernameAvailable(selectedRole, handle)
    const organized = formatUnifiedUsername(selectedRole, handle)
    const seed =
      values.fullName ||
      values.companyName ||
      values.instituteName ||
      values.nodalOfficerName ||
      emailSeed
    const suggestions = suggestAvailableHandles(seed, selectedRole)

    return (
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={field.name} className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            {field.label} {field.required && <span className="text-rose-500">*</span>}
          </label>
          {handle && (
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                available ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
              }`}
            >
              {available ? 'Available' : status.valid ? 'Already taken' : 'Invalid'}
            </span>
          )}
        </div>

        <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-blue-500">
          <span className="px-3 py-2.5 bg-slate-100 border-r border-slate-200 text-xs font-mono font-semibold text-blue-700 select-none">
            @{rolePrefix}.
          </span>
          <input
            id={field.name}
            type="text"
            value={handle}
            onChange={(e) => onChange(field.name, normalizeHandle(e.target.value))}
            placeholder={field.placeholder || 'your_handle'}
            className="w-full px-3 py-2.5 text-sm font-mono text-slate-900 placeholder-slate-400 focus:outline-none"
          />
        </div>

        <div className="text-[11px] text-slate-500">
          Organized ID: <span className="font-mono font-semibold text-slate-800">{organized}</span>
        </div>

        {suggestions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-500">Suggestions:</span>
            {suggestions.map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => onChange(field.name, sug)}
                className="px-2 py-0.5 rounded-md bg-white border border-slate-200 hover:border-blue-300 text-[11px] font-mono text-slate-700 hover:text-blue-700"
              >
                @{rolePrefix}.{sug}
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  if (field.type === 'password' || field.type === 'confirm_password') {
    const pwdCheck = field.type === 'password' && val ? validateStrongPassword(val) : null
    return (
      <div>
        <label htmlFor={field.name} className="block text-sm font-medium text-slate-700 mb-1">
          {field.label} {field.required && <span className="text-rose-500">*</span>}
        </label>
        <div className="relative">
          <input
            id={field.name}
            type={showPassword ? 'text' : 'password'}
            value={val || ''}
            onChange={(e) => onChange(field.name, e.target.value)}
            placeholder={field.placeholder}
            className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={() => setShowPassword((p) => !p)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {pwdCheck && (
          <p className={`mt-1 text-xs font-medium ${pwdCheck.valid ? 'text-emerald-600' : 'text-amber-700'}`}>
            {pwdCheck.valid ? '✓ Strong password' : pwdCheck.message}
          </p>
        )}
      </div>
    )
  }

  if (field.type === 'date') {
    return (
      <div>
        <label htmlFor={field.name} className="block text-sm font-medium text-slate-700 mb-1">
          {field.label} {field.required && <span className="text-rose-500">*</span>}
        </label>
        <SkillCalendar
          id={field.name}
          value={val || ''}
          onChange={(next) => onChange(field.name, next)}
          placeholder={field.placeholder}
        />
      </div>
    )
  }

  if (field.type === 'state') {
    return (
      <div>
        <label htmlFor={field.name} className="block text-sm font-medium text-slate-700 mb-1">
          {field.label} {field.required && <span className="text-rose-500">*</span>}
        </label>
        <select
          id={field.name}
          value={val || ''}
          onChange={(e) => {
            if (onBulkUpdate) {
              onBulkUpdate({ [field.name]: e.target.value, district: '', block: '' })
            } else {
              onChange(field.name, e.target.value)
            }
          }}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select State / UT</option>
          {ALL_STATES.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
      </div>
    )
  }

  if (field.type === 'district') {
    const stateVal = values[field.stateField || 'state'] || ''
    const districts = getDistrictsForState(stateVal)
    return (
      <div>
        <label htmlFor={field.name} className="block text-sm font-medium text-slate-700 mb-1">
          {field.label} {field.required && <span className="text-rose-500">*</span>}
        </label>
        <select
          id={field.name}
          disabled={!stateVal}
          value={val || ''}
          onChange={(e) => {
            if (onBulkUpdate) {
              onBulkUpdate({ [field.name]: e.target.value, block: '' })
            } else {
              onChange(field.name, e.target.value)
            }
          }}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">{stateVal ? 'Select District' : 'Select State / UT first'}</option>
          {districts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>
    )
  }

  if (field.type === 'block') {
    const stateVal = values[field.stateField || 'state'] || ''
    const districtVal = values[field.districtField || 'district'] || ''
    if (!districtVal) return null
    const blocks = getBlocksForDistrict(stateVal, districtVal)
    return (
      <div>
        <label htmlFor={field.name} className="block text-sm font-medium text-slate-700 mb-1">
          {field.label} {field.required && <span className="text-rose-500">*</span>}
        </label>
        {blocks.length > 0 ? (
          <select
            id={field.name}
            value={val || ''}
            onChange={(e) => onChange(field.name, e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Local Block / Tehsil</option>
            {blocks.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        ) : (
          <input
            id={field.name}
            type="text"
            value={val || ''}
            onChange={(e) => onChange(field.name, e.target.value)}
            placeholder={field.placeholder || 'Enter Local Block / Tehsil / Taluka'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )}
      </div>
    )
  }

  if (field.type === 'select') {
    return (
      <div>
        <label htmlFor={field.name} className="block text-sm font-medium text-slate-700 mb-1">
          {field.label} {field.required && <span className="text-rose-500">*</span>}
        </label>
        <select
          id={field.name}
          value={val || ''}
          onChange={(e) => onChange(field.name, e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">{field.placeholder || `Select ${field.label}`}</option>
          {(field.options || []).map((opt) =>
            typeof opt === 'string' ? (
              <option key={opt} value={opt}>{opt}</option>
            ) : (
              <optgroup key={opt.group} label={opt.group}>
                {opt.items.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </optgroup>
            )
          )}
        </select>
      </div>
    )
  }

  if (field.type === 'textarea') {
    return (
      <div>
        <label htmlFor={field.name} className="block text-sm font-medium text-slate-700 mb-1">
          {field.label} {field.required && <span className="text-rose-500">*</span>}
        </label>
        <textarea
          id={field.name}
          rows={3}
          value={val || ''}
          onChange={(e) => onChange(field.name, e.target.value)}
          placeholder={field.placeholder}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    )
  }

  if (field.type === 'file') {
    const maxBytes = (field.maxSizeMB || 10) * 1024 * 1024
    const handleFileChange = (e) => {
      const file = e.target.files?.[0]
      if (!file) return
      if (file.size > maxBytes) {
        if (onError) onError(`${field.label} exceeds ${field.maxSizeMB || 10}MB limit.`)
        return
      }
      const baseMeta = {
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString(),
      }
      if (file.size <= 1.5 * 1024 * 1024) {
        const reader = new FileReader()
        reader.onload = () => {
          onChange(field.name, {
            ...baseMeta,
            dataUrl: typeof reader.result === 'string' ? reader.result : '',
          })
        }
        reader.readAsDataURL(file)
      } else {
        onChange(field.name, baseMeta)
      }
    }

    return (
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          {field.label} {field.required && <span className="text-rose-500">*</span>}
        </label>
        <label className="flex items-center justify-between gap-3 p-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-blue-400 cursor-pointer transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            {val?.name ? (
              <FileCheck2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <Upload className="w-5 h-5 text-blue-600 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-800 truncate">
                {val?.name || field.label}
              </div>
              <div className="text-[11px] text-slate-500">
                {val?.size ? `${(val.size / 1024).toFixed(1)} KB` : field.helper || 'PDF, JPG, PNG up to 10MB'}
              </div>
            </div>
          </div>
          {val?.name && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
          <input type="file" accept={field.accept || '.pdf,.jpg,.jpeg,.png'} onChange={handleFileChange} className="hidden" />
        </label>
      </div>
    )
  }

  if (field.type === 'institution_search') {
    return (
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          {field.label}
        </label>
        <InstitutionSearchPicker
          selectedInstitution={val || null}
          requesterEmail={emailSeed}
          onSelectInstitution={(inst) => {
            if (onBulkUpdate) {
              onBulkUpdate({
                [field.name]: inst,
                instituteName: inst.officialName || values.instituteName || '',
                affiliationCode: inst.aisheCode || values.affiliationCode || '',
                state: inst.state || values.state || '',
                district: inst.district || values.district || '',
                city: inst.city || values.city || '',
              })
            } else {
              onChange(field.name, inst)
            }
          }}
        />
      </div>
    )
  }

  return (
    <div>
      <label htmlFor={field.name} className="block text-sm font-medium text-slate-700 mb-1">
        {field.label} {field.required && <span className="text-rose-500">*</span>}
      </label>
      <input
        id={field.name}
        type="text"
        value={val || ''}
        onChange={(e) => onChange(field.name, e.target.value)}
        placeholder={field.placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  )
}
