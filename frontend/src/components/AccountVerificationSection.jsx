import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react'
import {
  getAllRegisteredUsers,
  syncUsersFromBackend,
  verifyTargetAccountAsync,
} from '../utils/authStore'
import { getVaultDocuments } from '../utils/vaultStore'
import {
  canVerifyAccount,
  getAccountVerificationStatus,
} from '../utils/verificationRules'
import LoadingRing from './LoadingRing'
import UsernameBadge from './UsernameBadge'

function extractSubmittedDocuments(user) {
  if (!user) return []
  const docs = []
  const p = user.profile || {}

  for (const [key, val] of Object.entries(p)) {
    if (!val) continue
    const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
    if (typeof val === 'object' && val.name) {
      docs.push({
        id: `prof-${key}`,
        label,
        name: val.name,
        type: val.type || '',
        size: val.size || 0,
        dataUrl: val.dataUrl || '',
        source: 'Signup Submission',
      })
    } else if (
      typeof val === 'string' &&
      /\.(pdf|jpe?g|png|webp)$/i.test(val.trim())
    ) {
      docs.push({
        id: `prof-${key}`,
        label,
        name: val.trim(),
        type: val.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/*',
        size: 0,
        dataUrl: '',
        source: 'Signup Submission',
      })
    }
  }

  const vaultDocs = getVaultDocuments().filter((d) => d.ownerId === user.id)
  for (const vd of vaultDocs) {
    docs.push({
      id: vd.id,
      label: vd.title || vd.category,
      name: vd.fileName || vd.title,
      type: vd.fileType || '',
      size: vd.fileSize || 0,
      dataUrl: vd.fileDataUrl || '',
      source: `Unified Vault (${vd.verificationStatus})`,
    })
  }

  return docs
}

function isFileField(key, val) {
  if (!val) return false
  if (typeof val === 'object' && val.name) return true
  if (typeof val === 'string' && /\.(pdf|jpe?g|png|webp)$/i.test(val.trim())) return true
  return /file$/i.test(key)
}
function dataUrlToBlobUrl(dataUrl) {
  try {
    if (!dataUrl || !dataUrl.startsWith('data:')) return dataUrl
    const [header, base64] = dataUrl.split(',')
    const mimeMatch = header.match(/data:([^;]+)/)
    const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream'
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i)
    }
    return URL.createObjectURL(new Blob([bytes], { type: mime }))
  } catch {
    return dataUrl
  }
}

function getDisplayName(user) {
  const p = user?.profile || {}
  return (
    p.companyName ||
    p.instituteName ||
    p.nodalOfficerName ||
    p.fullName ||
    user?.username ||
    'Unnamed Account'
  )
}

function getStatusBadge(status, isDark) {
  if (status === 'Verified') {
    return isDark
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
  if (status === 'Rejected') {
    return isDark
      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
      : 'bg-rose-50 text-rose-700 border-rose-200'
  }
  return isDark
    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
    : 'bg-amber-50 text-amber-700 border-amber-200'
}

export default function AccountVerificationSection({
  verifierUser,
  theme = 'light',
  embedded = false,
  externalStatusFilter,
}) {
  const isDark = theme === 'dark'
  const [allUsers, setAllUsers] = useState(() => getAllRegisteredUsers())
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState(externalStatusFilter || 'Pending Verification')

  useEffect(() => {
    if (externalStatusFilter !== undefined) {
      setStatusFilter(externalStatusFilter)
    }
  }, [externalStatusFilter])
  const [inspectingUser, setInspectingUser] = useState(null)
  const [remarks, setRemarks] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    setAllUsers(getAllRegisteredUsers())
    try {
      const { users } = await syncUsersFromBackend()
      setAllUsers(users)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const onUsersChanged = () => setAllUsers(getAllRegisteredUsers())
    window.addEventListener('sv_users_changed', onUsersChanged)
    return () => window.removeEventListener('sv_users_changed', onUsersChanged)
  }, [refresh])

  // Only accounts this verifier is legally allowed to verify
  const eligibleAccounts = useMemo(
    () => allUsers.filter((u) => canVerifyAccount(verifierUser, u)),
    [allUsers, verifierUser]
  )

  const counts = useMemo(() => {
    const pending = eligibleAccounts.filter(
      (u) => getAccountVerificationStatus(u) === 'Pending Verification'
    ).length
    const verified = eligibleAccounts.filter(
      (u) => getAccountVerificationStatus(u) === 'Verified'
    ).length
    const rejected = eligibleAccounts.filter(
      (u) => getAccountVerificationStatus(u) === 'Rejected'
    ).length
    return { total: eligibleAccounts.length, pending, verified, rejected }
  }, [eligibleAccounts])

  const filteredAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return eligibleAccounts.filter((u) => {
      const st = getAccountVerificationStatus(u)
      if (statusFilter !== 'all' && st !== statusFilter) return false
      if (!q) return true
      const p = u.profile || {}
      return (
        getDisplayName(u).toLowerCase().includes(q) ||
        (u.username || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.roleName || '').toLowerCase().includes(q) ||
        (p.adminTier || '').toLowerCase().includes(q) ||
        (p.state || '').toLowerCase().includes(q) ||
        (p.district || '').toLowerCase().includes(q)
      )
    })
  }, [eligibleAccounts, searchQuery, statusFilter])

  const handleDecision = async (targetId, decision) => {
    setSubmitting(true)
    setNotice('')
    try {
      const res = await verifyTargetAccountAsync(verifierUser, targetId, decision, remarks)
      if (!res.ok) {
        setNotice(res.error || 'Verification failed.')
      } else {
        setAllUsers(res.users)
        setInspectingUser(null)
        setRemarks('')
        setNotice(`Account successfully marked as "${decision}".`)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const cardClass = isDark
    ? 'bg-[#0f172a] border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900'
  const inputClass = isDark
    ? 'bg-[#0b1120] border-slate-700 text-white placeholder-slate-500 focus:border-blue-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-600'

  return (
    <div className="space-y-6">
      {/* Header */}
      {!embedded && (
        <div className={`rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardClass}`}>
          <div className="flex items-start gap-3.5">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                isDark ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'bg-blue-50 text-blue-600 border border-blue-200'
              }`}
            >
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Account Verification Queue</h2>
              <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {verifierUser?.role === 'admin'
                  ? 'Verify Central, State, District, Local Government, Employer, and Institute accounts.'
                  : `Verify eligible accounts under your ${verifierUser?.profile?.adminTier || 'Government'} jurisdiction.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold shrink-0 disabled:opacity-60 ${
              isDark
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            {loading ? (
              <LoadingRing size="sm" className={isDark ? 'border-slate-200' : 'border-slate-700'} />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            Refresh Queue
          </button>
        </div>
      )}

      {/* KPI Filter Cards */}
      {!embedded && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { id: 'all', label: 'Eligible Accounts', value: counts.total, icon: ShieldCheck, color: 'text-blue-500' },
          { id: 'Pending Verification', label: 'Pending Approval', value: counts.pending, icon: Clock, color: 'text-amber-500' },
          { id: 'Verified', label: 'Verified Accounts', value: counts.verified, icon: CheckCircle2, color: 'text-emerald-500' },
          { id: 'Rejected', label: 'Rejected Accounts', value: counts.rejected, icon: XCircle, color: 'text-rose-500' },
        ].map((kpi) => {
          const Icon = kpi.icon
          const active = statusFilter === kpi.id
          return (
            <button
              key={kpi.id}
              type="button"
              onClick={() => setStatusFilter(kpi.id)}
              className={`text-left rounded-2xl border p-4 transition-colors ${cardClass} ${
                active ? 'ring-2 ring-blue-500/60 border-blue-500' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {kpi.label}
                </span>
                <Icon className={`w-4 h-4 ${kpi.color}`} />
              </div>
              <div className="mt-2 text-2xl font-bold tracking-tight">{kpi.value}</div>
            </button>
          )
        })}
        </div>
      )}

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${
            isDark
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="underline font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, @username, email, tier, state, or district..."
          className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
        />
      </div>

      {/* Table */}
      <div className={`rounded-2xl border overflow-hidden ${cardClass}`}>
        {filteredAccounts.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <UserCheck className={`w-8 h-8 mx-auto mb-2 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
            <p className="text-sm font-semibold">No accounts found in this queue</p>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Accounts requiring your verification under the hierarchy will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-[11px] uppercase tracking-wider ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <th className="py-3 px-4 font-semibold">Account</th>
                  <th className="py-3 px-4 font-semibold">Role & Tier</th>
                  <th className="py-3 px-4 font-semibold">Jurisdiction / Location</th>
                  <th className="py-3 px-4 font-semibold">Verification Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y text-xs ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
                {filteredAccounts.map((u) => {
                  const st = getAccountVerificationStatus(u)
                  const p = u.profile || {}
                  return (
                    <tr key={u.id} className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold">{getDisplayName(u)}</div>
                        <div className={`text-[11px] font-mono flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          <UsernameBadge username={u.username} role={u.role} />
                          <span>· {u.email}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium">{u.roleName}</div>
                        {p.adminTier && (
                          <div className={`text-[11px] ${isDark ? 'text-blue-300' : 'text-blue-600'}`}>
                            {p.adminTier}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {[p.district, p.state].filter(Boolean).join(', ') || 'National / Central'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${getStatusBadge(st, isDark)}`}>
                          {st}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setInspectingUser(u)
                            setRemarks(u.profile?.verificationRemarks || '')
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect & Verify
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inspect & Verify Modal */}
      {inspectingUser && (() => {
        const submittedDocs = extractSubmittedDocuments(inspectingUser)
        const profileEntries = Object.entries(inspectingUser.profile || {}).filter(
          ([key, val]) =>
            !['accountVerificationStatus', 'verifiedBy', 'verifiedAt', 'verificationRemarks'].includes(key) &&
            !isFileField(key, val)
        )
        const st = getAccountVerificationStatus(inspectingUser)
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-xs sv-backdrop-enter">
            <div className={`sv-modal-enter w-full max-w-3xl rounded-2xl border shadow-2xl overflow-hidden max-h-[88vh] flex flex-col ${cardClass}`}>
              {/* Modal Header */}
              <div className={`px-6 py-4 border-b flex items-center justify-between gap-4 shrink-0 ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50/80'}`}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-base font-bold truncate">{getDisplayName(inspectingUser)}</h3>
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadge(st, isDark)}`}>
                      {st}
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {inspectingUser.roleName}
                    {inspectingUser.profile?.adminTier ? ` · ${inspectingUser.profile.adminTier}` : ''} ·{' '}
                    <UsernameBadge username={inspectingUser.username} role={inspectingUser.role} />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectingUser(null)}
                  className={`p-2 rounded-xl border shrink-0 ${isDark ? 'border-slate-800 hover:bg-slate-800 text-slate-400' : 'border-slate-200 hover:bg-slate-100 text-slate-500'}`}
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
                {/* Account & Contact Grid */}
                <div>
                  <h4 className={`text-[11px] font-bold uppercase tracking-wider mb-2.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Account & Official Details
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                      <div className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Verified Email</div>
                      <div className="font-mono font-medium mt-1 break-all">{inspectingUser.email || '—'}</div>
                    </div>
                    <div className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                      <div className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Verified Mobile</div>
                      <div className="font-mono font-medium mt-1">{inspectingUser.mobile || '—'}</div>
                    </div>
                    {profileEntries.map(([key, val]) => {
                      const formatted =
                        typeof val === 'object' && val !== null
                          ? val.officialName || val.name || JSON.stringify(val)
                          : String(val || '—')
                      return (
                        <div key={key} className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                          <div className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                            {key.replace(/([A-Z])/g, ' $1')}
                          </div>
                          <div className="font-medium mt-1 break-words">{formatted}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Submitted Documents & Preview */}
                <div>
                  <h4 className={`text-[11px] font-bold uppercase tracking-wider mb-2.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Submitted Official Documents ({submittedDocs.length})
                  </h4>
                  {submittedDocs.length === 0 ? (
                    <div className={`p-4 rounded-xl border text-center ${isDark ? 'border-slate-800 bg-[#0b1120] text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-500'}`}>
                      No documents attached to this account yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {submittedDocs.map((doc) => {
                        const isPdf =
                          doc.type === 'application/pdf' ||
                          doc.name?.toLowerCase().endsWith('.pdf')
                        const isImage =
                          doc.type?.startsWith('image/') ||
                          /\.(jpe?g|png|webp)$/i.test(doc.name || '')
                        const previewUrl = doc.dataUrl
                          ? isPdf
                            ? dataUrlToBlobUrl(doc.dataUrl)
                            : doc.dataUrl
                          : ''

                        return (
                          <div key={doc.id} className={`rounded-xl border p-4 space-y-3 ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-3 min-w-0">
                                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${isDark ? 'bg-blue-500/15 text-blue-400' : 'bg-blue-50 text-blue-600'}`}>
                                  <FileText className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-semibold truncate">{doc.label}</div>
                                  <div className={`text-[11px] font-mono truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                    {doc.name} {doc.size ? `· ${(doc.size / 1024).toFixed(1)} KB` : ''}
                                  </div>
                                  <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-medium ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-200/80 text-slate-700'}`}>
                                    {doc.source}
                                  </span>
                                </div>
                              </div>
                              {previewUrl && (
                                <div className="flex items-center gap-2 shrink-0">
                                  <a
                                    href={previewUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold ${isDark ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200' : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'}`}
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    Open
                                  </a>
                                  <a
                                    href={doc.dataUrl}
                                    download={doc.name}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    Download
                                  </a>
                                </div>
                              )}
                            </div>

                            {previewUrl && isImage && (
                              <img
                                src={previewUrl}
                                alt={doc.name}
                                className="max-h-72 rounded-lg mx-auto object-contain border border-slate-800/40"
                              />
                            )}
                            {previewUrl && isPdf && (
                              <iframe
                                src={previewUrl}
                                title={doc.name}
                                className="w-full h-72 rounded-lg border border-slate-800/40 bg-white"
                              />
                            )}
                            {!previewUrl && (
                              <p className={`text-[11px] ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                                File bytes were not stored for this older signup ({doc.name}). New uploads or re-uploaded documents (≤ 5 MB) will preview inline here.
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Sticky Decision Footer */}
              <div className={`px-6 py-4 border-t shrink-0 space-y-3 ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50/90'}`}>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter official approval notes or rejection reason..."
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setInspectingUser(null)}
                    className={`px-4 py-2 rounded-xl border text-xs font-semibold ${isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'}`}
                  >
                    Cancel
                  </button>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDecision(inspectingUser.id, 'Rejected')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold disabled:opacity-60"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject Account
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDecision(inspectingUser.id, 'Verified')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-60"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verify & Unlock Dashboard
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
