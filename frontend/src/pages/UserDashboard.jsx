import { LogOut, Layers } from 'lucide-react'
import { USER_TYPES } from '../data/userTypes'
import CandidateDashboard from './dashboards/CandidateDashboard'
import TrainerDashboard from './dashboards/TrainerDashboard'
import EmployerDashboard from './dashboards/EmployerDashboard'
import InstituteDashboard from './dashboards/InstituteDashboard'
import GovernmentDashboard from './dashboards/GovernmentDashboard'

const DASHBOARD_BY_ROLE = {
  candidate: CandidateDashboard,
  trainer: TrainerDashboard,
  employer: EmployerDashboard,
  institute: InstituteDashboard,
  government: GovernmentDashboard,
}

export default function UserDashboard({ user, onSessionUpdate, onSignOut, onBackHome }) {
  const roleMeta = USER_TYPES.find((r) => r.id === user?.role) || USER_TYPES[0]
  const RoleDashboard = DASHBOARD_BY_ROLE[user?.role] || CandidateDashboard

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Workspace Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="flex items-center gap-2.5 text-left focus:outline-none min-w-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#0b132b] text-white flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">SkillVistaar</div>
              <div className="text-[11px] font-mono text-blue-600 truncate">
                {user?.username} · {roleMeta.name}
              </div>
            </div>
          </button>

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

      <main className="max-w-5xl mx-auto w-full px-6 py-8">
        <RoleDashboard user={user} onSessionUpdate={onSessionUpdate} />
      </main>
    </div>
  )
}
