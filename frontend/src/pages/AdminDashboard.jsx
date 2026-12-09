import { LogOut, Terminal } from 'lucide-react'

export default function AdminDashboard({ adminUser, onSignOut, onBackPortal }) {
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col">
      {/* Top Admin Bar */}
      <header className="h-14 border-b border-slate-800 bg-[#0b1120] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
            <Terminal className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold tracking-wider uppercase text-white flex items-center gap-2">
              <span>SkillVistaar Command Center</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono text-emerald-400">
                ROOT ACCESS
              </span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 hidden sm:block">
              @{adminUser?.username || 'skillvistaar'} · {adminUser?.email || 'skillvistaar@gmail.com'} · +91 {adminUser?.mobile || '9572182088'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackPortal}
            className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-300 transition-colors"
          >
            Public Portal
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 text-xs font-semibold text-rose-300 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Clean Main Workspace */}
      <main className="flex-1 p-6" />
    </div>
  )
}
