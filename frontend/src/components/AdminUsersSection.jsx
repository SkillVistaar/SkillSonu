import { useState, useMemo, useEffect, useCallback } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import LoadingRing from './LoadingRing'
import UsernameBadge from './UsernameBadge'
import { getVaultDocuments } from '../utils/vaultStore'
import { isAccountVerified } from '../utils/verificationRules'
import { USER_TYPES } from '../data/userTypes'
import { ROLE_SIGNUP_SCHEMAS } from '../data/signupSchemas'
import {
  deleteUserAccountAsync,
  fetchFullUserDetailsAsync,
  getAllRegisteredUsers,
  syncUsersFromBackend,
  updateUserAccountStatus,
  warnUserAccount,
} from '../utils/authStore'

function formatOfficialValue(val) {
  if (val === undefined || val === null || val === '') return '—'
  if (typeof val === 'object') {
    if (val.officialName) return `${val.officialName}${val.aisheCode ? ` (${val.aisheCode})` : ''}`
    if (val.name) return `${val.name}${val.size ? ` · ${(val.size / 1024).toFixed(1)} KB` : ''}`
    return JSON.stringify(val)
  }
  return String(val)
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

function getUserDisplayName(user) {
  const p = user?.profile || {}
  return (
    p.fullName ||
    p.companyName ||
    p.instituteName ||
    p.nodalOfficerName ||
    user?.username ||
    'Unnamed User'
  )
}

export default function AdminUsersSection() {
  const [users, setUsers] = useState(() => getAllRegisteredUsers())
  const [roleFilter, setRoleFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewingUser, setViewingUser] = useState(null)
  const [warningTarget, setWarningTarget] = useState(null)
  const [warningReason, setWarningReason] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [actionNotice, setActionNotice] = useState('')
  const [syncInfo, setSyncInfo] = useState({ backendStatus: 'checking', apiBase: '' })

  const refreshUsers = useCallback(async () => {
    setSyncInfo((prev) => ({ ...prev, backendStatus: 'checking' }))
    const localFresh = getAllRegisteredUsers()
    setUsers(localFresh)
    const { users: synced, backendStatus, apiBase } = await syncUsersFromBackend(true)
    setUsers(synced)
    setSyncInfo({ backendStatus, apiBase })
    setViewingUser((prev) => (prev ? synced.find((u) => u.id === prev.id) || null : null))
  }, [])

  const handleViewUser = async (user) => {
    setViewingUser(user)
    const full = await fetchFullUserDetailsAsync(user.id)
    if (full) {
      setViewingUser((prev) => (prev && prev.id === full.id ? full : prev))
    }
  }

  useEffect(() => {
    refreshUsers()
    const onStorageOrFocus = () => refreshUsers()
    window.addEventListener('storage', onStorageOrFocus)
    window.addEventListener('sv_users_changed', onStorageOrFocus)
    window.addEventListener('focus', onStorageOrFocus)
    return () => {
      window.removeEventListener('storage', onStorageOrFocus)
      window.removeEventListener('sv_users_changed', onStorageOrFocus)
      window.removeEventListener('focus', onStorageOrFocus)
    }
  }, [refreshUsers])

  // Only verified accounts are listed in All Platform Users
  const verifiedUsers = useMemo(
    () => users.filter((u) => isAccountVerified(u)),
    [users]
  )

  // Real, live counts per role + total (verified accounts only)
  const countCards = useMemo(() => {
    const cards = [
      { id: 'all', label: 'Total Users', count: verifiedUsers.length, accent: 'text-blue-400', ring: 'border-blue-500 bg-blue-600/15' },
    ]
    for (const role of USER_TYPES) {
      const count = verifiedUsers.filter((u) => u.role === role.id).length
      cards.push({
        id: role.id,
        label: role.name,
        count,
        accent: 'text-emerald-400',
        ring: 'border-emerald-500 bg-emerald-600/15',
      })
    }
    return cards
  }, [verifiedUsers])

  // Filtered list (already sorted latest first from getAllRegisteredUsers)
  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return verifiedUsers.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false
      if (!q) return true
      const p = u.profile || {}
      return (
        getUserDisplayName(u).toLowerCase().includes(q) ||
        (u.username || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.mobile || '').includes(q) ||
        (p.state || '').toLowerCase().includes(q) ||
        (p.district || '').toLowerCase().includes(q)
      )
    })
  }, [verifiedUsers, roleFilter, searchQuery])

  const handleToggleSuspend = (user) => {
    const nextStatus = user.status === 'Suspended' ? 'Active' : 'Suspended'
    const updated = updateUserAccountStatus(user.id, nextStatus)
    setUsers(updated)
    if (viewingUser?.id === user.id) {
      setViewingUser(updated.find((u) => u.id === user.id) || null)
    }
    setActionNotice(`Account ${user.username} marked as ${nextStatus}.`)
  }

  const handleConfirmWarn = (e) => {
    e.preventDefault()
    if (!warningTarget) return
    const updated = warnUserAccount(warningTarget.id, warningReason)
    setUsers(updated)
    if (viewingUser?.id === warningTarget.id) {
      setViewingUser(updated.find((u) => u.id === warningTarget.id) || null)
    }
    setActionNotice(`Warning issued to ${warningTarget.username}.`)
    setWarningTarget(null)
    setWarningReason('')
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    const targetName = deleteTarget.username
    const targetId = deleteTarget.id
    setDeleteTarget(null)
    if (viewingUser?.id === targetId) {
      setViewingUser(null)
    }
    const res = await deleteUserAccountAsync(targetId)
    setUsers(res.users || [])
    if (res.backendDeleted) {
      setActionNotice(`Erased ${targetName} and all login details from database and platform.`)
    } else {
      setActionNotice(`Removed ${targetName} locally, but database delete failed: ${res.backendError}`)
    }
  }

  const viewSections = viewingUser
    ? (ROLE_SIGNUP_SCHEMAS[viewingUser.role] || []).filter((s) => s.id !== 'credentials')
    : []

  if (viewingUser) {
    return (
      <div className="sv-page-enter space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setViewingUser(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0f172a] border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Platform Users
          </button>
          <div className="text-xs font-mono text-blue-400">
            {viewingUser.id} · {viewingUser.roleName}
          </div>
        </div>

        <div className="w-full bg-[#0b1120] border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white">{getUserDisplayName(viewingUser)}</h3>
              <div className="text-xs text-slate-400 mt-0.5">{viewingUser.roleName}</div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              {viewingUser.status || 'Active'}
            </span>
          </div>

          <div className="p-6 space-y-5 text-xs">
            <div className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <div className="text-slate-400">Unified Username</div>
                <div className="font-bold text-blue-400 mt-0.5">
                  <UsernameBadge username={viewingUser.username} role={viewingUser.role} />
                </div>
              </div>
              <div>
                <div className="text-slate-400">Verified Email</div>
                <div className="font-semibold text-white mt-0.5">{viewingUser.email}</div>
              </div>
              <div>
                <div className="text-slate-400">Verified Mobile</div>
                <div className="font-semibold text-white mt-0.5">+91 {viewingUser.mobile}</div>
              </div>
              <div>
                <div className="text-slate-400">Account Status</div>
                <div className="font-semibold text-emerald-400 mt-0.5">{viewingUser.status || 'Active'}</div>
              </div>
              <div>
                <div className="text-slate-400">Registered At</div>
                <div className="font-mono text-slate-300 mt-0.5">{viewingUser.createdAt?.slice(0, 19).replace('T', ' ')}</div>
              </div>
              <div>
                <div className="text-slate-400">Last Updated</div>
                <div className="font-mono text-slate-300 mt-0.5">{viewingUser.updatedAt ? viewingUser.updatedAt.slice(0, 19).replace('T', ' ') : '—'}</div>
              </div>
            </div>

            {Array.isArray(viewingUser.warnings) && viewingUser.warnings.length > 0 && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Official Warnings ({viewingUser.warnings.length})</span>
                </div>
                {viewingUser.warnings.map((w) => (
                  <div key={w.id} className="text-xs text-amber-200 flex items-center justify-between gap-2">
                    <span>• {w.reason}</span>
                    <span className="font-mono text-[10px] text-amber-300/80">{w.issuedAt?.slice(0, 10)}</span>
                  </div>
                ))}
              </div>
            )}

            {viewSections.map((sec) => {
              const visibleFields = sec.fields.filter(
                (f) => !f.showIf || f.showIf(viewingUser.profile || {})
              )
              return (
                <div key={sec.id} className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-3">
                  <h4 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                    {sec.title}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {visibleFields.map((field) => {
                      const rawVal = viewingUser.profile?.[field.name]
                      const isDoc = field.type === 'file'
                      const docDataUrl = isDoc && typeof rawVal === 'object' ? rawVal?.dataUrl : ''
                      const docName = isDoc && typeof rawVal === 'object' ? rawVal?.name : ''
                      const docType = isDoc && typeof rawVal === 'object' ? rawVal?.type : ''
                      const isPdf = docType === 'application/pdf' || docName?.toLowerCase().endsWith('.pdf')
                      const isImage = docType?.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(docName || '')
                      const previewUrl = docDataUrl ? (isPdf ? dataUrlToBlobUrl(docDataUrl) : docDataUrl) : ''

                      return (
                        <div
                          key={field.name}
                          className={`p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5 ${
                            isDoc && rawVal?.name ? 'sm:col-span-2' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-[11px] text-slate-400">{field.label}</div>
                              <div className="mt-0.5 font-semibold text-slate-100 break-words flex items-center gap-1.5">
                                {isDoc && rawVal?.name && <FileCheck2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                                <span>{formatOfficialValue(rawVal)}</span>
                              </div>
                            </div>
                            {previewUrl && (
                              <div className="flex items-center gap-2 shrink-0">
                                <a
                                  href={previewUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200"
                                >
                                  <Eye className="w-3 h-3" />
                                  Open
                                </a>
                                <a
                                  href={docDataUrl}
                                  download={docName}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-[11px] font-semibold text-white"
                                >
                                  <Download className="w-3 h-3" />
                                  Download
                                </a>
                              </div>
                            )}
                          </div>

                          {previewUrl && isImage && (
                            <img
                              src={previewUrl}
                              alt={docName}
                              className="max-h-72 rounded-lg mx-auto object-contain border border-slate-800"
                            />
                          )}
                          {previewUrl && isPdf && (
                            <iframe
                              src={previewUrl}
                              title={docName}
                              className="w-full h-72 rounded-lg border border-slate-800 bg-white"
                            />
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}

            {(() => {
              const userVaultDocs = getVaultDocuments().filter((d) => d.ownerId === viewingUser.id)
              if (userVaultDocs.length === 0) return null
              return (
                <div className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-3">
                  <h4 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                    Unified Vault Documents ({userVaultDocs.length})
                  </h4>
                  <div className="space-y-3">
                    {userVaultDocs.map((vd) => {
                      const isPdf = vd.fileType === 'application/pdf' || vd.fileName?.toLowerCase().endsWith('.pdf')
                      const isImage = vd.fileType?.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(vd.fileName || '')
                      const previewUrl = vd.fileDataUrl ? (isPdf ? dataUrlToBlobUrl(vd.fileDataUrl) : vd.fileDataUrl) : ''
                      return (
                        <div key={vd.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white">{vd.title}</div>
                              <div className="text-[11px] text-slate-400 font-mono">
                                {vd.fileName} · {vd.category} · {vd.verificationStatus}
                              </div>
                            </div>
                            {previewUrl && (
                              <div className="flex items-center gap-2 shrink-0">
                                <a
                                  href={previewUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200"
                                >
                                  <Eye className="w-3 h-3" />
                                  Open
                                </a>
                                <a
                                  href={vd.fileDataUrl}
                                  download={vd.fileName}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-[11px] font-semibold text-white"
                                >
                                  <Download className="w-3 h-3" />
                                  Download
                                </a>
                              </div>
                            )}
                          </div>
                          {previewUrl && isImage && (
                            <img src={previewUrl} alt={vd.fileName} className="max-h-72 rounded-lg mx-auto object-contain border border-slate-800" />
                          )}
                          {previewUrl && isPdf && (
                            <iframe src={previewUrl} title={vd.fileName} className="w-full h-72 rounded-lg border border-slate-800 bg-white" />
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })()}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Top Real-Time User Counts (Clickable Filters) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {countCards.map((card) => {
          const isActive = roleFilter === card.id
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setRoleFilter(card.id)}
              className={`text-left p-4 rounded-2xl border transition-all ${
                isActive
                  ? `${card.ring} ring-1 ring-inset`
                  : 'bg-[#0f172a] border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="text-[11px] font-medium text-slate-400 truncate">{card.label}</div>
              <div className={`mt-1.5 text-2xl font-bold font-mono ${card.accent}`}>
                {card.count}
              </div>
              <div className="mt-1 text-[10px] text-slate-500">
                {isActive ? 'Showing filtered' : 'Click to filter'}
              </div>
            </button>
          )
        })}
      </div>

      {actionNotice && (
        <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs text-blue-300 flex items-center justify-between">
          <span>{actionNotice}</span>
          <button type="button" onClick={() => setActionNotice('')} className="underline font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {syncInfo.backendStatus === 'not_configured' && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
          <strong>Local Browser Mode:</strong> <code>VITE_API_URL</code> is not set on this frontend build, so only accounts created in this same browser appear here. To sync users across all browsers/devices, deploy <code>sv-backend</code> + <code>sv-db</code> via Render Blueprint and set <code>VITE_API_URL</code> on your frontend service.
        </div>
      )}

      {(syncInfo.backendStatus === 'offline' || syncInfo.backendStatus === 'error') && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-center justify-between gap-2">
          <span>
            <strong>Backend Unreachable ({syncInfo.apiBase}):</strong> Free-tier Render backends sleep when idle. Wait ~30 seconds and click Refresh.
          </span>
          <button type="button" onClick={refreshUsers} className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 font-semibold shrink-0">
            Retry
          </button>
        </div>
      )}

      {/* Search & Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users by name, @username, email, mobile, state, or district..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0f172a] border border-slate-800 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span
            title={syncInfo.apiBase || 'VITE_API_URL is not set on this frontend'}
            className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-mono ${
              syncInfo.backendStatus === 'connected'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            }`}
          >
            {syncInfo.backendStatus === 'connected'
              ? 'DB Connected'
              : syncInfo.backendStatus === 'not_configured'
              ? 'Local Browser Only (No API URL)'
              : 'Backend Waking / Offline'}
          </span>
          {roleFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setRoleFilter('all')}
              className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
            >
              Clear Filter
            </button>
          )}
          <button
            type="button"
            onClick={refreshUsers}
            disabled={syncInfo.backendStatus === 'checking'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0f172a] border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 disabled:opacity-60"
          >
            {syncInfo.backendStatus === 'checking' ? (
              <LoadingRing size="sm" className="border-slate-200" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Latest-First Users Table */}
      <div className="rounded-2xl bg-[#0f172a] border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 bg-slate-900/60 text-slate-400">
            <tr>
              <th className="px-4 py-3 font-semibold">User &amp; Username</th>
              <th className="px-4 py-3 font-semibold">User Type</th>
              <th className="px-4 py-3 font-semibold">Email &amp; Phone</th>
              <th className="px-4 py-3 font-semibold">Location</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Joined (Latest First)</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                  <Users className="w-6 h-6 mx-auto mb-2 opacity-50" />
                  <div>No users found for the current filter.</div>
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => {
                const p = user.profile || {}
                const warnCount = Array.isArray(user.warnings) ? user.warnings.length : 0
                const status = user.status || 'Active'
                return (
                  <tr key={user.id} className="hover:bg-slate-900/40">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{getUserDisplayName(user)}</div>
                      <div className="text-[11px] text-blue-400">
                        <UsernameBadge username={user.username} role={user.role} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-200 font-medium">{user.roleName}</td>
                    <td className="px-4 py-3 text-slate-300">
                      <div>{user.email}</div>
                      <div className="text-[11px] text-slate-500">+91 {user.mobile}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {p.district || p.city ? `${p.district || p.city}, ` : ''}
                      {p.state || (p.adminTier === 'Central Government' ? 'Central (All India)' : '—')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            status === 'Suspended'
                              ? 'bg-rose-500/20 text-rose-300'
                              : status === 'Warned'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {status}
                        </span>
                        {warnCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono text-[10px]">
                            {warnCount}W
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                      {user.createdAt ? user.createdAt.slice(0, 16).replace('T', ' ') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleViewUser(user)}
                          title="View All Official Information"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 font-semibold"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setWarningTarget(user)
                            setWarningReason('')
                          }}
                          title="Issue Warning"
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-semibold"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Warn</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleSuspend(user)}
                          title={status === 'Suspended' ? 'Activate User' : 'Suspend User'}
                          className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border font-semibold ${
                            status === 'Suspended'
                              ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/30 text-emerald-300'
                              : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                          }`}
                        >
                          {status === 'Suspended' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                          <span>{status === 'Suspended' ? 'Activate' : 'Suspend'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(user)}
                          title="Delete User from Platform"
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 text-rose-300 font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* View Official Information Modal */}
      {viewingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
          <div className="w-full max-w-3xl max-h-[90vh] bg-[#0b1120] border border-slate-800 rounded-3xl overflow-hidden flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-blue-400">{viewingUser.id} · {viewingUser.roleName}</div>
                <h3 className="text-lg font-bold text-white">{getUserDisplayName(viewingUser)}</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingUser(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                aria-label="Close official record"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Core Platform Identity */}
              <div className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <div className="text-slate-400">Unified Username</div>
                  <div className="font-bold text-blue-400 mt-0.5">
                    <UsernameBadge username={viewingUser.username} role={viewingUser.role} />
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Verified Email</div>
                  <div className="font-semibold text-white mt-0.5">{viewingUser.email}</div>
                </div>
                <div>
                  <div className="text-slate-400">Verified Mobile</div>
                  <div className="font-semibold text-white mt-0.5">+91 {viewingUser.mobile}</div>
                </div>
                <div>
                  <div className="text-slate-400">Account Status</div>
                  <div className="font-semibold text-emerald-400 mt-0.5">{viewingUser.status || 'Active'}</div>
                </div>
                <div>
                  <div className="text-slate-400">Registered At</div>
                  <div className="font-mono text-slate-300 mt-0.5">{viewingUser.createdAt?.slice(0, 19).replace('T', ' ')}</div>
                </div>
                <div>
                  <div className="text-slate-400">Last Updated</div>
                  <div className="font-mono text-slate-300 mt-0.5">{viewingUser.updatedAt ? viewingUser.updatedAt.slice(0, 19).replace('T', ' ') : '—'}</div>
                </div>
              </div>

              {/* Warnings History if any */}
              {Array.isArray(viewingUser.warnings) && viewingUser.warnings.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Official Warnings ({viewingUser.warnings.length})</span>
                  </div>
                  {viewingUser.warnings.map((w) => (
                    <div key={w.id} className="flex justify-between gap-2 text-amber-200">
                      <span>• {w.reason}</span>
                      <span className="font-mono text-[10px] text-amber-300/80">{w.issuedAt?.slice(0, 16).replace('T', ' ')}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* All Role-Specific Official Information Sections */}
              {viewSections.map((sec) => {
                const visibleFields = sec.fields.filter(
                  (f) => !f.showIf || f.showIf(viewingUser.profile || {})
                )
                return (
                  <div key={sec.id} className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-3">
                    <h4 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                      {sec.title}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {visibleFields.map((field) => {
                        const rawVal = viewingUser.profile?.[field.name]
                        const isDoc = field.type === 'file'
                        const docDataUrl = isDoc && typeof rawVal === 'object' ? rawVal?.dataUrl : ''
                        const docName = isDoc && typeof rawVal === 'object' ? rawVal?.name : ''
                        const docType = isDoc && typeof rawVal === 'object' ? rawVal?.type : ''
                        const isPdf = docType === 'application/pdf' || docName?.toLowerCase().endsWith('.pdf')
                        const isImage = docType?.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(docName || '')
                        const previewUrl = docDataUrl ? (isPdf ? dataUrlToBlobUrl(docDataUrl) : docDataUrl) : ''

                        return (
                          <div
                            key={field.name}
                            className={`p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5 ${
                              isDoc && rawVal?.name ? 'sm:col-span-2' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="text-[11px] text-slate-400">{field.label}</div>
                                <div className="mt-0.5 font-semibold text-slate-100 break-words flex items-center gap-1.5">
                                  {isDoc && rawVal?.name && <FileCheck2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                                  <span>{formatOfficialValue(rawVal)}</span>
                                </div>
                              </div>
                              {previewUrl && (
                                <div className="flex items-center gap-2 shrink-0">
                                  <a
                                    href={previewUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200"
                                  >
                                    <Eye className="w-3 h-3" />
                                    Open
                                  </a>
                                  <a
                                    href={docDataUrl}
                                    download={docName}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-[11px] font-semibold text-white"
                                  >
                                    <Download className="w-3 h-3" />
                                    Download
                                  </a>
                                </div>
                              )}
                            </div>

                            {previewUrl && isImage && (
                              <img
                                src={previewUrl}
                                alt={docName}
                                className="max-h-64 rounded-lg mx-auto object-contain border border-slate-800"
                              />
                            )}
                            {previewUrl && isPdf && (
                              <iframe
                                src={previewUrl}
                                title={docName}
                                className="w-full h-64 rounded-lg border border-slate-800 bg-white"
                              />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}

              {/* Unified Vault Documents Uploaded by User */}
              {(() => {
                const userVaultDocs = getVaultDocuments().filter((d) => d.ownerId === viewingUser.id)
                if (userVaultDocs.length === 0) return null
                return (
                  <div className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-3">
                    <h4 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
                      Unified Vault Documents ({userVaultDocs.length})
                    </h4>
                    <div className="space-y-3">
                      {userVaultDocs.map((vd) => {
                        const isPdf = vd.fileType === 'application/pdf' || vd.fileName?.toLowerCase().endsWith('.pdf')
                        const isImage = vd.fileType?.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(vd.fileName || '')
                        const previewUrl = vd.fileDataUrl ? (isPdf ? dataUrlToBlobUrl(vd.fileDataUrl) : vd.fileDataUrl) : ''
                        return (
                          <div key={vd.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-white">{vd.title}</div>
                                <div className="text-[11px] text-slate-400 font-mono">
                                  {vd.fileName} · {vd.category} · {vd.verificationStatus}
                                </div>
                              </div>
                              {previewUrl && (
                                <div className="flex items-center gap-2 shrink-0">
                                  <a
                                    href={previewUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200"
                                  >
                                    <Eye className="w-3 h-3" />
                                    Open
                                  </a>
                                  <a
                                    href={vd.fileDataUrl}
                                    download={vd.fileName}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-[11px] font-semibold text-white"
                                  >
                                    <Download className="w-3 h-3" />
                                    Download
                                  </a>
                                </div>
                              )}
                            </div>
                            {previewUrl && isImage && (
                              <img src={previewUrl} alt={vd.fileName} className="max-h-64 rounded-lg mx-auto object-contain border border-slate-800" />
                            )}
                            {previewUrl && isPdf && (
                              <iframe src={previewUrl} title={vd.fileName} className="w-full h-64 rounded-lg border border-slate-800 bg-white" />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Warn User Modal */}
      {warningTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
          <form onSubmit={handleConfirmWarn} className="w-full max-w-md bg-[#0b1120] border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Issue Official Warning</span>
            </h3>
            <p className="text-xs text-slate-400">
              Issuing warning to <span className="font-mono text-blue-400">{warningTarget.username}</span> ({warningTarget.roleName}).
            </p>
            <textarea
              rows={3}
              value={warningReason}
              onChange={(e) => setWarningReason(e.target.value)}
              placeholder="Enter warning reason (e.g., Incomplete statutory documents, mismatch in affiliation)..."
              className="w-full px-3 py-2 rounded-xl bg-[#0f172a] border border-slate-700 text-xs text-white placeholder-slate-500"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setWarningTarget(null)} className="px-3.5 py-2 rounded-xl border border-slate-700 text-xs text-slate-300">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold">
                Send Warning
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs sv-backdrop-enter">
          <div className="sv-modal-enter w-full max-w-md bg-[#0b1120] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Delete User Permanently</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to delete <span className="font-mono font-bold text-rose-400">{deleteTarget.username}</span> ({deleteTarget.email}) permanently from the database and platform? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="px-3.5 py-2 rounded-xl border border-slate-700 text-xs text-slate-300">
                Cancel
              </button>
              <button type="button" onClick={handleConfirmDelete} className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold">
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
