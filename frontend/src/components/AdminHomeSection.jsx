import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowRight,
  Clock,
  FolderLock,
  History,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react'
import LoadingRing from './LoadingRing'
import { USER_TYPES } from '../data/userTypes'
import { getAllRegisteredUsers, syncUsersFromBackend } from '../utils/authStore'
import { getVaultDocuments } from '../utils/vaultStore'
import { getActivityForUser } from '../utils/activityStore'
import { VERIFICATION_REQUIRED_ROLES, getAccountVerificationStatus, isAccountVerified } from '../utils/verificationRules'

export default function AdminHomeSection({ adminUser, onNavigate }) {
  const [users, setUsers] = useState(() => getAllRegisteredUsers())
  const [vaultDocs, setVaultDocs] = useState(() => getVaultDocuments())
  const [activities, setActivities] = useState(() => getActivityForUser(adminUser))
  const [backendStatus, setBackendStatus] = useState('checking')

  const refreshAll = useCallback(async () => {
    setBackendStatus('checking')
    setUsers(getAllRegisteredUsers())
    setVaultDocs(getVaultDocuments())
    setActivities(getActivityForUser(adminUser))
    const res = await syncUsersFromBackend()
    setUsers(res.users)
    setBackendStatus(res.backendStatus)
  }, [adminUser])

  useEffect(() => {
    refreshAll()
    window.addEventListener('sv_users_changed', refreshAll)
    window.addEventListener('sv_vault_changed', refreshAll)
    window.addEventListener('sv_activity_changed', refreshAll)
    return () => {
      window.removeEventListener('sv_users_changed', refreshAll)
      window.removeEventListener('sv_vault_changed', refreshAll)
      window.removeEventListener('sv_activity_changed', refreshAll)
    }
  }, [refreshAll])

  const verifiedUsers = useMemo(
    () => users.filter((u) => isAccountVerified(u)),
    [users]
  )

  const stats = useMemo(() => {
    const pendingVault = vaultDocs.filter(
      (d) => d.verificationStatus === 'Pending Verification' || d.verificationStatus === 'Under Review'
    ).length
    const verifiedVault = vaultDocs.filter((d) => d.verificationStatus === 'Verified').length
    const pendingAccounts = users.filter(
      (u) =>
        VERIFICATION_REQUIRED_ROLES.has(u.role) &&
        getAccountVerificationStatus(u) === 'Pending Verification'
    ).length
    return {
      totalUsers: verifiedUsers.length,
      pendingAccounts,
      pendingVault,
      verifiedVault,
      totalVault: vaultDocs.length,
      totalActions: activities.length,
    }
  }, [users, verifiedUsers, vaultDocs, activities])

  return (
    <div className="space-y-6">
      {/* Welcome Command Banner */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0f172a] via-[#0b132b] to-[#111827] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[11px] font-semibold mb-2">
            <Activity className="w-3.5 h-3.5" />
            SkillVistaar Central Command
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Admin Command Home
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitor platform users, document verifications, and administrative audit activity from one place.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`px-3 py-1.5 rounded-xl border text-[11px] font-mono ${
              backendStatus === 'connected'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            }`}
          >
            {backendStatus === 'connected' ? 'DB Connected' : 'Backend Syncing / Offline'}
          </span>
          <button
            type="button"
            onClick={refreshAll}
            disabled={backendStatus === 'checking'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors disabled:opacity-60"
          >
            {backendStatus === 'checking' ? (
              <LoadingRing size="sm" className="border-slate-200" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            Refresh
          </button>
        </div>
      </div>

      {/* Live Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('users')}
          className="text-left rounded-2xl border border-slate-800 bg-[#0f172a] hover:border-blue-500/50 p-4 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">Total Platform Users</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{stats.totalUsers}</div>
          <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-400">
            Open User Registry <ArrowRight className="w-3 h-3" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('verifications')}
          className="text-left rounded-2xl border border-slate-800 bg-[#0f172a] hover:border-amber-500/50 p-4 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">Pending Account Verifications</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{stats.pendingAccounts}</div>
          <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400">
            Verify Accounts <ArrowRight className="w-3 h-3" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('vault')}
          className="text-left rounded-2xl border border-slate-800 bg-[#0f172a] hover:border-emerald-500/50 p-4 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">Verified Vault Docs</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{stats.verifiedVault}</div>
          <div className="mt-2 text-[11px] text-slate-400">
            Out of {stats.totalVault} total submissions
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('activity')}
          className="text-left rounded-2xl border border-slate-800 bg-[#0f172a] hover:border-indigo-500/50 p-4 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">Admin Actions Logged</span>
            <History className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{stats.totalActions}</div>
          <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-400">
            View Action History <ArrowRight className="w-3 h-3" />
          </div>
        </button>
      </div>

      {/* Role Breakdown & Quick Access */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Users by Role */}
        <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white">Registered Users by Role</h2>
            <button
              type="button"
              onClick={() => onNavigate('users')}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300"
            >
              Manage All
            </button>
          </div>
          <div className="space-y-2.5">
            {USER_TYPES.map((role) => {
              const count = verifiedUsers.filter((u) => u.role === role.id).length
              return (
                <div
                  key={role.id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#0b1120] border border-slate-800/80 text-xs"
                >
                  <span className="font-medium text-slate-200">{role.name}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 font-mono font-semibold">
                    {count}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent Admin Actions */}
        <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white">Recent Admin Actions</h2>
            <button
              type="button"
              onClick={() => onNavigate('activity')}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300"
            >
              View Full History
            </button>
          </div>

          {activities.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
              <FolderLock className="w-7 h-7 text-slate-600 mb-2" />
              <p className="text-xs font-semibold text-slate-300">No admin actions recorded yet</p>
              <p className="text-[11px] text-slate-500 mt-1">
                User warnings, status updates, and vault verifications will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {activities.slice(0, 5).map((act) => (
                <div
                  key={act.id}
                  className="px-3.5 py-2.5 rounded-xl bg-[#0b1120] border border-slate-800/80 text-xs flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-200 truncate">{act.title}</div>
                    {act.description && (
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {act.description}
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0">
                    {new Date(act.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
