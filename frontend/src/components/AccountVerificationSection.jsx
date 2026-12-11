import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Eye,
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
import {
  canVerifyAccount,
  getAccountVerificationStatus,
} from '../utils/verificationRules'
import LoadingRing from './LoadingRing'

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
}) {
  const isDark = theme === 'dark'
  const [allUsers, setAllUsers] = useState(() => getAllRegisteredUsers())
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Pending Verification')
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
                        <div className={`text-[11px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {u.username} · {u.email}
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
      {inspectingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs sv-backdrop-enter">
          <div className={`sv-modal-enter w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden max-h-[90vh] flex flex-col ${cardClass}`}>
            <div className={`px-5 py-4 border-b flex items-center justify-between ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <div>
                <h3 className="text-sm font-bold">{getDisplayName(inspectingUser)}</h3>
                <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {inspectingUser.roleName}
                  {inspectingUser.profile?.adminTier ? ` · ${inspectingUser.profile.adminTier}` : ''} · {inspectingUser.username}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingUser(null)}
                className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className={`rounded-xl border divide-y ${isDark ? 'border-slate-800 divide-slate-800 bg-[#0b1120]' : 'border-slate-200 divide-slate-200 bg-slate-50'}`}>
                <div className="px-3.5 py-2.5 flex justify-between gap-3">
                  <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Email & Mobile</span>
                  <span className="font-mono">{inspectingUser.email} · {inspectingUser.mobile}</span>
                </div>
                {Object.entries(inspectingUser.profile || {}).map(([key, val]) => {
                  if (['accountVerificationStatus', 'verifiedBy', 'verifiedAt', 'verificationRemarks'].includes(key)) {
                    return null
                  }
                  const formatted =
                    typeof val === 'object' && val !== null
                      ? val.officialName || val.name || JSON.stringify(val)
                      : String(val || '—')
                  return (
                    <div key={key} className="px-3.5 py-2.5 flex justify-between gap-3">
                      <span className={`capitalize ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {key.replace(/([A-Z])/g, ' $1')}
                      </span>
                      <span className="font-medium text-right break-all">{formatted}</span>
                    </div>
                  )
                })}
              </div>

              <div className={`rounded-xl border p-4 space-y-3 ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                <div className="font-bold">Verification Decision & Official Remarks</div>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter approval notes or rejection reason..."
                  className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision(inspectingUser.id, 'Verified')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verify & Unlock Dashboard
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision(inspectingUser.id, 'Rejected')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold disabled:opacity-60"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
