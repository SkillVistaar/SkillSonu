import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  BadgeCheck,
  Eye,
  Globe,
  Lock,
  MapPin,
  RefreshCw,
  Search,
  UserCheck,
  Users,
} from 'lucide-react'
import { USER_TYPES } from '../data/userTypes'
import {
  getAllRegisteredUsers,
  syncUsersFromBackend,
  updateUserAccountProfile,
} from '../utils/authStore'
import { isAccountVerified } from '../utils/verificationRules'
import LoadingRing from './LoadingRing'
import UsernameBadge from './UsernameBadge'

function getPublicDisplayName(u) {
  const p = u?.profile || {}
  return (
    p.companyName ||
    p.instituteName ||
    p.nodalOfficerName ||
    p.fullName ||
    u?.username ||
    'SkillVistaar Member'
  )
}

function getPublicSubtitle(u) {
  const p = u?.profile || {}
  return (
    p.publicHeadline ||
    p.officialDesignation ||
    p.currentDesignation ||
    p.occupation ||
    p.adminTier ||
    p.institutionType ||
    p.industrySector ||
    u?.roleName ||
    'Member'
  )
}

export default function PublicAccountsSection({
  user,
  theme = 'light',
  onSessionUpdate,
}) {
  const isDark = theme === 'dark'
  const isAdmin = user?.role === 'admin'
  const [allUsers, setAllUsers] = useState(() => getAllRegisteredUsers())
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [viewingAccount, setViewingAccount] = useState(null)

  const [isPublic, setIsPublic] = useState(Boolean(user?.profile?.isPublic))
  const [publicHeadline, setPublicHeadline] = useState(user?.profile?.publicHeadline || '')
  const [publicBio, setPublicBio] = useState(user?.profile?.publicBio || '')
  const [editingPublicSettings, setEditingPublicSettings] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    setIsPublic(Boolean(user?.profile?.isPublic))
    setPublicHeadline(user?.profile?.publicHeadline || '')
    setPublicBio(user?.profile?.publicBio || '')
  }, [user])

  const refreshAccounts = useCallback(async () => {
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
    refreshAccounts()
    const onUsersChanged = () => setAllUsers(getAllRegisteredUsers())
    window.addEventListener('sv_users_changed', onUsersChanged)
    return () => window.removeEventListener('sv_users_changed', onUsersChanged)
  }, [refreshAccounts])

  const publicAccounts = useMemo(
    () => allUsers.filter((u) => Boolean(u?.profile?.isPublic)),
    [allUsers]
  )

  const filteredPublic = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return publicAccounts.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false
      if (!q) return true
      const p = u.profile || {}
      return (
        getPublicDisplayName(u).toLowerCase().includes(q) ||
        getPublicSubtitle(u).toLowerCase().includes(q) ||
        (u.username || '').toLowerCase().includes(q) ||
        (u.roleName || '').toLowerCase().includes(q) ||
        (p.state || '').toLowerCase().includes(q) ||
        (p.district || '').toLowerCase().includes(q) ||
        (p.publicBio || '').toLowerCase().includes(q)
      )
    })
  }, [publicAccounts, roleFilter, searchQuery])

  const handleTogglePublic = () => {
    if (!user?.id || isAdmin) return
    const nextPublic = !isPublic
    setIsPublic(nextPublic)
    const updated = updateUserAccountProfile(user.id, {
      isPublic: nextPublic,
      publicHeadline: publicHeadline.trim(),
      publicBio: publicBio.trim(),
    })
    if (updated && onSessionUpdate) onSessionUpdate(updated)
    setAllUsers(getAllRegisteredUsers())
    setNotice(
      nextPublic
        ? 'Your account is now Public and discoverable by all users on SkillVistaar.'
        : 'Your account is now Private and hidden from public search.'
    )
  }

  const handleSavePublicProfile = (e) => {
    e.preventDefault()
    if (!user?.id || isAdmin) return
    const updated = updateUserAccountProfile(user.id, {
      isPublic: true,
      publicHeadline: publicHeadline.trim(),
      publicBio: publicBio.trim(),
    })
    setIsPublic(true)
    if (updated && onSessionUpdate) onSessionUpdate(updated)
    setAllUsers(getAllRegisteredUsers())
    setEditingPublicSettings(false)
    setNotice('Public profile details updated and published.')
  }

  const cardClass = isDark
    ? 'bg-[#0f172a] border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900'
  const inputClass = isDark
    ? 'bg-[#0b1120] border-slate-700 text-white placeholder-slate-500 focus:border-blue-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-600'

  if (viewingAccount) {
    const p = viewingAccount.profile || {}
    const verified = isAccountVerified(viewingAccount)
    const displayName = getPublicDisplayName(viewingAccount)
    const location = [p.district, p.state].filter(Boolean).join(', ')

    return (
      <div className="sv-page-enter space-y-5">
        <button
          type="button"
          onClick={() => setViewingAccount(null)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold ${
            isDark
              ? 'bg-[#0f172a] border-slate-800 hover:border-slate-700 text-slate-200'
              : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Public Search
        </button>

        <div className={`rounded-2xl border overflow-hidden ${cardClass}`}>
          <div className={`p-6 sm:p-8 border-b ${isDark ? 'border-slate-800 bg-gradient-to-r from-[#0b132b] to-[#0f172a]' : 'border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50/50'}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-2xl font-bold shrink-0 shadow-md">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold tracking-tight">{displayName}</h2>
                    {verified && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500 text-[11px] font-semibold border border-blue-500/30">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    )}
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${isDark ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                      <Globe className="w-3 h-3" />
                      Public Account
                    </span>
                  </div>
                  <div className={`text-xs mt-1 flex items-center gap-2 flex-wrap ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    <UsernameBadge username={viewingAccount.username} role={viewingAccount.role} />
                    <span>· {viewingAccount.roleName}</span>
                    {location && (
                      <span className="inline-flex items-center gap-1">
                        · <MapPin className="w-3 h-3" /> {location}
                      </span>
                    )}
                  </div>
                  <p className={`text-xs mt-2 font-medium ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                    {getPublicSubtitle(viewingAccount)}
                  </p>
                </div>
              </div>
            </div>

            {p.publicBio && (
              <p className={`mt-4 text-xs leading-relaxed max-w-2xl ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                {p.publicBio}
              </p>
            )}
          </div>

          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {[
              { label: 'Account Type', value: viewingAccount.roleName },
              { label: 'Designation / Standing', value: p.officialDesignation || p.currentDesignation || p.currentStanding || p.adminTier },
              { label: 'Sector / Qualification', value: p.industrySector || p.qualification || p.highestEducation || p.ministry },
              { label: 'Institution / Organization', value: p.instituteName || p.companyName || p.ministry },
              { label: 'Location', value: location || 'India' },
              { label: 'Official Website', value: p.officialWebsite || p.website },
            ]
              .filter((row) => row.value)
              .map((row) => (
                <div key={row.label} className={`p-3.5 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                  <div className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    {row.label}
                  </div>
                  <div className="font-semibold mt-1 break-words">{row.value}</div>
                </div>
              ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardClass}`}>
        <div className="flex items-start gap-3.5">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${isDark ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'bg-blue-50 text-blue-600 border border-blue-200'}`}>
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">Unified Public Account Directory</h2>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Search and discover public SkillVistaar accounts across Candidates, Teachers, Employers, Institutes, and Government.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={refreshAccounts}
          disabled={loading}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold shrink-0 disabled:opacity-60 ${
            isDark ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
          }`}
        >
          {loading ? (
            <LoadingRing size="sm" className={isDark ? 'border-slate-200' : 'border-slate-700'} />
          ) : (
            <RefreshCw className="w-3.5 h-3.5" />
          )}
          Refresh
        </button>
      </div>

      {/* My Public Account Visibility Control (for non-admin users) */}
      {!isAdmin && (
        <div className={`rounded-2xl border p-5 space-y-4 ${cardClass}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isPublic ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200'}`}>
                {isPublic ? <Globe className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              </div>
              <div>
                <div className="text-sm font-bold flex items-center gap-2">
                  <span>My Account Visibility:</span>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${isPublic ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {isPublic ? 'Public Account' : 'Private Account'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isPublic
                    ? 'Your public profile is visible to every user in Unified Public Search.'
                    : 'Switch to Public to let employers, institutes, and peers discover your profile.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditingPublicSettings((p) => !p)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
              >
                {editingPublicSettings ? 'Close Bio' : 'Edit Public Bio'}
              </button>
              <button
                type="button"
                onClick={handleTogglePublic}
                className={`px-4 py-2 rounded-xl text-xs font-semibold text-white ${
                  isPublic ? 'bg-slate-700 hover:bg-slate-800' : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isPublic ? 'Make Private' : 'Go Public'}
              </button>
            </div>
          </div>

          {editingPublicSettings && (
            <form onSubmit={handleSavePublicProfile} className="pt-3 border-t border-slate-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Public Headline</label>
                  <input
                    type="text"
                    value={publicHeadline}
                    onChange={(e) => setPublicHeadline(e.target.value)}
                    placeholder="e.g., Full Stack Developer | NSQF Level 5"
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Public Bio</label>
                  <input
                    type="text"
                    value={publicBio}
                    onChange={(e) => setPublicBio(e.target.value)}
                    placeholder="Short bio visible on your public profile..."
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  Save & Publish Public Profile
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {notice && (
        <div className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${isDark ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="underline font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {/* Role Filter Pills + Search */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRoleFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              roleFilter === 'all'
                ? 'bg-blue-600 text-white border-blue-600'
                : isDark
                ? 'bg-[#0f172a] border-slate-800 text-slate-300 hover:border-slate-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            All Public ({publicAccounts.length})
          </button>
          {USER_TYPES.map((r) => {
            const count = publicAccounts.filter((u) => u.role === r.id).length
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setRoleFilter(r.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  roleFilter === r.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : isDark
                    ? 'bg-[#0f172a] border-slate-800 text-slate-300 hover:border-slate-700'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {r.name} ({count})
              </button>
            )
          })}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search public accounts by name, username, role, designation, state, or district..."
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
          />
        </div>
      </div>

      {/* Public Accounts Grid */}
      {filteredPublic.length === 0 ? (
        <div className={`rounded-2xl border py-12 px-4 text-center ${cardClass}`}>
          <Users className={`w-8 h-8 mx-auto mb-2 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
          <p className="text-sm font-semibold">No public accounts found</p>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Users who switch their account to Public will appear here for everyone on the platform.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPublic.map((acc) => {
            const p = acc.profile || {}
            const displayName = getPublicDisplayName(acc)
            const location = [p.district, p.state].filter(Boolean).join(', ')
            const verified = isAccountVerified(acc)

            return (
              <div
                key={acc.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all hover:border-blue-500/50 ${cardClass}`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-base shrink-0">
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold truncate">{displayName}</h3>
                          {verified && <BadgeCheck className="w-4 h-4 text-blue-500 shrink-0" />}
                        </div>
                        <div className={`text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          <UsernameBadge username={acc.username} role={acc.role} />
                        </div>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 border ${isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'}`}>
                      {acc.roleName}
                    </span>
                  </div>

                  <div className={`text-xs font-medium ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                    {getPublicSubtitle(acc)}
                  </div>

                  {p.publicBio && (
                    <p className={`text-xs line-clamp-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {p.publicBio}
                    </p>
                  )}

                  {location && (
                    <div className={`text-[11px] flex items-center gap-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{location}</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setViewingAccount(acc)}
                  className={`w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold ${
                    isDark
                      ? 'border-slate-700 bg-[#0b1120] hover:bg-slate-800 text-slate-200'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  View Public Profile
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
