import { useState } from 'react'
import {
  CheckCircle2,
  Layers,
  LogOut,
  Menu,
  Pin,
  PinOff,
  X,
} from 'lucide-react'
import NotificationBell from './NotificationBell'

const SIDEBAR_PIN_KEY = 'sv_sidebar_pinned'

export default function DashboardShell({
  theme = 'light', // 'light' | 'dark'
  brandTitle = 'SkillVistaar',
  brandSubtitle = 'Unified National Skill Portal',
  user,
  navItems = [],
  activeNav,
  onSelectNav,
  onBackHome,
  onSignOut,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarHovered, setSidebarHovered] = useState(false)
  const [confirmSignOut, setConfirmSignOut] = useState(false)
  const [sidebarPinned, setSidebarPinned] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_PIN_KEY) === 'true'
    } catch {
      return false
    }
  })
  const isDark = theme === 'dark'

  const toggleSidebarMode = () => {
    setSidebarPinned((prev) => {
      const next = !prev
      try {
        localStorage.setItem(SIDEBAR_PIN_KEY, String(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }

  const desktopExpanded = sidebarPinned || sidebarHovered

  const handleNavClick = (id) => {
    if (onSelectNav) onSelectNav(id)
    setMobileOpen(false)
  }

  const renderSidebarContent = (isExpanded, isMobile = false) => (
    <div className="flex flex-col h-full">
      {/* Mobile Close Row */}
      {isMobile && (
        <div
          className={`h-16 px-4 flex items-center justify-between border-b ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Menu
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className={`p-1.5 rounded-lg ${
              isDark ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-100'
            }`}
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav className={`flex-1 py-3 space-y-1.5 overflow-y-auto overflow-x-hidden ${isExpanded ? 'px-2.5' : 'px-2'}`}>
        {navItems.map((item) => {
          const Icon = item.icon
          const active = item.id === activeNav
          return (
            <button
              key={item.id}
              type="button"
              title={!isExpanded ? item.label : undefined}
              onClick={() => handleNavClick(item.id)}
              className={`relative flex items-center rounded-xl text-xs font-semibold transition-all duration-150 ${
                isExpanded
                  ? 'w-full justify-between gap-2 px-3 py-2.5'
                  : 'w-9 h-9 mx-auto justify-center'
              } ${
                active
                  ? isDark
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-[#0b132b] text-white shadow-sm'
                  : isDark
                  ? 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <span className={`flex items-center min-w-0 ${isExpanded ? 'gap-2.5' : 'justify-center'}`}>
                {Icon && <Icon className="w-4 h-4 shrink-0" />}
                {isExpanded && <span className="truncate whitespace-nowrap">{item.label}</span>}
              </span>
              {isExpanded && item.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono shrink-0 ${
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

      {/* Bottom Footer Actions: Hover / Fixed Sidebar Mode Toggle */}
      {!isMobile && (
        <div
          className={`p-2 border-t ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <button
            type="button"
            title={
              sidebarPinned
                ? 'Fixed Mode (Click to switch to Hover)'
                : 'Hover Mode (Click to switch to Fixed)'
            }
            onClick={toggleSidebarMode}
            className={`flex items-center rounded-xl text-xs font-semibold transition-colors ${
              isExpanded ? 'w-full justify-between gap-2 px-3 py-2.5' : 'w-9 h-9 mx-auto justify-center'
            } ${
              sidebarPinned
                ? isDark
                  ? 'bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 border border-blue-500/30'
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                : isDark
                ? 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              {sidebarPinned ? (
                <PinOff className="w-4 h-4 shrink-0" />
              ) : (
                <Pin className="w-4 h-4 shrink-0" />
              )}
              {isExpanded && (
                <span className="whitespace-nowrap truncate">
                  {sidebarPinned ? 'Fixed Mode' : 'Hover Mode'}
                </span>
              )}
            </span>
            {isExpanded && (
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono shrink-0 ${
                  sidebarPinned
                    ? isDark
                      ? 'bg-blue-500/20 text-blue-300'
                      : 'bg-blue-100 text-blue-700'
                    : isDark
                    ? 'bg-slate-800 text-slate-400'
                    : 'bg-slate-200/80 text-slate-600'
                }`}
              >
                {sidebarPinned ? 'PIN' : 'AUTO'}
              </span>
            )}
          </button>
        </div>
      )}
    </div>
  )

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isDark ? 'bg-[#070b14] text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Unified Full-Width Top Navbar */}
      <header
        className={`h-16 px-4 sm:px-5 border-b sticky top-0 z-40 flex items-center justify-between gap-4 backdrop-blur-md ${
          isDark
            ? 'bg-[#0b1120]/95 border-slate-800'
            : 'bg-white/95 border-slate-200'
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
                className={`text-[10px] truncate hidden sm:block ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {brandSubtitle}
              </div>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <NotificationBell user={user} isDark={isDark} onNavigate={onSelectNav} />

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
            onClick={() => setConfirmSignOut(true)}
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

      {/* Body: Slim Hover Sidebar + Workspace Content */}
      <div className="flex-1 flex min-w-0">
        {/* Desktop Hover/Fixed Compact Sidebar */}
        <aside
          onMouseEnter={() => setSidebarHovered(true)}
          onMouseLeave={() => setSidebarHovered(false)}
          className={`hidden lg:flex lg:flex-col lg:shrink-0 border-r sticky top-16 h-[calc(100vh-4rem)] transition-[width,box-shadow] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] z-30 ${
            desktopExpanded ? 'lg:w-52' : 'lg:w-[56px]'
          } ${sidebarHovered && !sidebarPinned ? 'shadow-xl' : ''} ${
            isDark
              ? 'bg-[#0b1120] border-slate-800'
              : 'bg-white border-slate-200'
          }`}
        >
          {renderSidebarContent(desktopExpanded, false)}
        </aside>

        {/* Mobile Sidebar Overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs sv-backdrop-enter"
              onClick={() => setMobileOpen(false)}
            />
            <aside
              className={`relative w-60 max-w-[85vw] h-full border-r z-10 sv-page-enter ${
                isDark
                  ? 'bg-[#0b1120] border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              {renderSidebarContent(true, true)}
            </aside>
          </div>
        )}

        {/* Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto min-w-0">
          <div key={activeNav} className="sv-page-enter">
            {children}
          </div>
        </main>
      </div>

      {/* Sign Out Confirmation Modal */}
      {confirmSignOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs sv-backdrop-enter">
          <div
            className={`sv-modal-enter w-full max-w-sm rounded-2xl border shadow-2xl p-6 space-y-4 ${
              isDark
                ? 'bg-[#0f172a] border-slate-800 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isDark
                    ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                    : 'bg-rose-50 text-rose-600 border border-rose-200'
                }`}
              >
                <LogOut className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold">Confirm Sign Out</h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {user?.email || user?.username}
                </p>
              </div>
            </div>
            <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Are you sure you want to sign out of your SkillVistaar session?
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmSignOut(false)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold ${
                  isDark
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmSignOut(false)
                  onSignOut()
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
