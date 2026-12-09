import { useState } from 'react'
import {
  CheckCircle2,
  Globe,
  Layers,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react'

export default function DashboardShell({
  theme = 'light', // 'light' | 'dark'
  brandTitle = 'SkillVistaar',
  brandSubtitle = 'Unified National Skill Portal',
  roleBadge = 'Workspace',
  user,
  navItems = [],
  activeNav,
  onSelectNav,
  onBackHome,
  onSignOut,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const isDark = theme === 'dark'

  const activeItem = navItems.find((n) => n.id === activeNav) || navItems[0]

  const displayName =
    user?.profile?.fullName ||
    user?.profile?.companyName ||
    user?.profile?.instituteName ||
    user?.profile?.nodalOfficerName ||
    user?.username ||
    'SkillVistaar User'

  const handleNavClick = (id) => {
    if (onSelectNav) onSelectNav(id)
    setMobileOpen(false)
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div
        className={`h-16 px-5 flex items-center justify-between border-b ${
          isDark ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <button
          type="button"
          onClick={onBackHome}
          className="flex items-center gap-2.5 text-left focus:outline-none min-w-0"
        >
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              isDark
                ? 'bg-blue-600/20 border border-blue-500/40 text-blue-400'
                : 'bg-[#0b132b] text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div
              className={`text-sm font-bold tracking-tight truncate ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {brandTitle}
            </div>
            <div
              className={`text-[10px] truncate ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {brandSubtitle}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className={`lg:hidden p-1.5 rounded-lg ${
            isDark ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-100'
          }`}
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Role Identity Card */}
      <div className="p-4">
        <div
          className={`p-3.5 rounded-2xl border ${
            isDark
              ? 'bg-slate-900/90 border-slate-800'
              : 'bg-slate-50 border-slate-200/80'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                isDark
                  ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
                  : 'bg-blue-50 border border-blue-200 text-blue-700'
              }`}
            >
              <ShieldCheck className="w-3 h-3" />
              <span>{roleBadge}</span>
            </span>
          </div>
          <div
            className={`mt-2 text-xs font-bold truncate ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            {displayName}
          </div>
          <div
            className={`text-[11px] font-mono truncate ${
              isDark ? 'text-blue-400' : 'text-blue-600'
            }`}
          >
            {user?.username || '@skillvistaar'}
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.length > 0 && (
          <div
            className={`px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider ${
              isDark ? 'text-slate-500' : 'text-slate-400'
            }`}
          >
            Navigation
          </div>
        )}
        {navItems.map((item) => {
          const Icon = item.icon
          const active = item.id === activeNav
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                active
                  ? isDark
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-[#0b132b] text-white shadow-sm'
                  : isDark
                  ? 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                {Icon && <Icon className="w-4 h-4 shrink-0" />}
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                    active
                      ? 'bg-white/20 text-white'
                      : isDark
                      ? 'bg-slate-800 text-slate-300'
                      : 'bg-slate-200/80 text-slate-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Bottom Footer Actions */}
      <div
        className={`p-3 border-t space-y-1.5 ${
          isDark ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <button
          type="button"
          onClick={onBackHome}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
            isDark
              ? 'text-slate-300 hover:bg-slate-800'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Globe className="w-4 h-4 shrink-0" />
          <span>Public Portal</span>
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
            isDark
              ? 'text-rose-300 hover:bg-rose-600/20'
              : 'text-rose-700 hover:bg-rose-50'
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div
      className={`min-h-screen flex ${
        isDark ? 'bg-[#070b14] text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r sticky top-0 h-screen ${
          isDark
            ? 'bg-[#0b1120] border-slate-800'
            : 'bg-white border-slate-200'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className={`relative w-72 max-w-[85vw] h-full border-r z-10 ${
              isDark
                ? 'bg-[#0b1120] border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Unified Top Navbar */}
        <header
          className={`h-16 px-4 sm:px-6 border-b sticky top-0 z-30 flex items-center justify-between gap-4 backdrop-blur-md ${
            isDark
              ? 'bg-[#0b1120]/90 border-slate-800'
              : 'bg-white/90 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className={`lg:hidden p-2 rounded-lg border ${
                isDark
                  ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="min-w-0">
              <div
                className={`text-[11px] font-medium truncate ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {brandTitle} / {roleBadge}
              </div>
              <h2
                className={`text-sm sm:text-base font-bold truncate ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                {activeItem?.label || `${roleBadge} Workspace`}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${
                isDark
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>{user?.email || 'Verified Session'}</span>
            </div>

            <button
              type="button"
              onClick={onBackHome}
              className={`hidden sm:inline-flex px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                isDark
                  ? 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              Public Portal
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                isDark
                  ? 'bg-rose-600/20 hover:bg-rose-600/30 border-rose-500/30 text-rose-300'
                  : 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-700'
              }`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
