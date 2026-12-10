import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  Info,
  ShieldAlert,
  X,
} from 'lucide-react'
import {
  dismissNotification,
  formatRelativeTime,
  getNotificationsForUser,
  markAllNotificationsRead,
} from '../utils/notificationStore'

function getSeverityIcon(severity) {
  switch (severity) {
    case 'success':
      return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
    case 'warning':
      return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
    case 'alert':
      return <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0" />
    default:
      return <Info className="w-4 h-4 text-blue-500 shrink-0" />
  }
}

export default function NotificationBell({ user, isDark = false, onNavigate }) {
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('all') // 'all' | 'unread'
  const [notifications, setNotifications] = useState(() => getNotificationsForUser(user))
  const containerRef = useRef(null)
  const closeTimerRef = useRef(null)

  const reload = useCallback(() => {
    setNotifications(getNotificationsForUser(user))
  }, [user])

  useEffect(() => {
    reload()
    window.addEventListener('sv_notifications_changed', reload)
    window.addEventListener('sv_users_changed', reload)
    window.addEventListener('storage', reload)
    return () => {
      window.removeEventListener('sv_notifications_changed', reload)
      window.removeEventListener('sv_users_changed', reload)
      window.removeEventListener('storage', reload)
    }
  }, [reload])

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    }
  }, [])

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  )

  const visibleItems = useMemo(() => {
    if (filter === 'unread') return notifications.filter((n) => !n.read)
    return notifications
  }, [notifications, filter])

  const handleMouseEnter = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    reload()
    setOpen(true)
  }

  const handleMouseLeave = () => {
    closeTimerRef.current = setTimeout(() => {
      setOpen(false)
    }, 160)
  }

  const handleVisitNotification = (item) => {
    if (!user?.id) return
    dismissNotification(user.id, item.id)
    reload()
    setOpen(false)
    if (item.targetNav && onNavigate) {
      onNavigate(item.targetNav)
    }
  }

  const handleCutNotification = (e, id) => {
    e.stopPropagation()
    if (!user?.id) return
    dismissNotification(user.id, id)
    reload()
  }

  const handleMarkAll = () => {
    if (!user?.id) return
    markAllNotificationsRead(user)
    reload()
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={() => {
          reload()
          setOpen((prev) => !prev)
        }}
        aria-label="Notifications"
        aria-expanded={open}
        className={`relative p-2 rounded-xl border transition-colors ${
          isDark
            ? open
              ? 'bg-slate-800 border-slate-600 text-white'
              : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800'
            : open
            ? 'bg-slate-100 border-slate-300 text-slate-900'
            : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
        }`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className={`absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border shadow-2xl overflow-hidden z-50 ${
            isDark
              ? 'bg-[#0f172a] border-slate-800 text-slate-100'
              : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          {/* Header */}
          <div
            className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${
              isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-100 bg-slate-50/70'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-tight">Notifications</span>
              {unreadCount > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    isDark
                      ? 'bg-blue-500/20 text-blue-300'
                      : 'bg-blue-50 text-blue-700'
                  }`}
                >
                  {unreadCount} unread
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className={`inline-flex items-center gap-1 text-[11px] font-semibold transition-colors ${
                  isDark
                    ? 'text-blue-400 hover:text-blue-300'
                    : 'text-blue-600 hover:text-blue-700'
                }`}
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div
            className={`px-4 py-2 border-b flex items-center gap-2 text-[11px] font-semibold ${
              isDark ? 'border-slate-800' : 'border-slate-100'
            }`}
          >
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                filter === 'all'
                  ? isDark
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#0b132b] text-white'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                filter === 'unread'
                  ? isDark
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#0b132b] text-white'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {/* Notification List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-200/60 dark:divide-slate-800">
            {visibleItems.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <Bell
                  className={`w-7 h-7 mx-auto mb-2 ${
                    isDark ? 'text-slate-600' : 'text-slate-300'
                  }`}
                />
                <p
                  className={`text-xs font-semibold ${
                    isDark ? 'text-slate-300' : 'text-slate-700'
                  }`}
                >
                  You&apos;re all caught up
                </p>
                <p
                  className={`text-[11px] mt-0.5 ${
                    isDark ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  No {filter === 'unread' ? 'unread ' : ''}notifications right now.
                </p>
              </div>
            ) : (
              visibleItems.map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleVisitNotification(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleVisitNotification(item)
                    }
                  }}
                  className={`group w-full text-left px-4 py-3 flex items-start gap-3 cursor-pointer transition-colors ${
                    isDark
                      ? `border-slate-800 hover:bg-slate-800/50 ${
                          !item.read ? 'bg-blue-500/5' : ''
                        }`
                      : `border-slate-100 hover:bg-slate-50 ${
                          !item.read ? 'bg-blue-50/50' : ''
                        }`
                  }`}
                >
                  <div className="mt-0.5">{getSeverityIcon(item.severity)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">{item.title}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[10px] ${
                            isDark ? 'text-slate-500' : 'text-slate-400'
                          }`}
                        >
                          {formatRelativeTime(item.createdAt)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleCutNotification(e, item.id)}
                          title="Dismiss notification"
                          aria-label="Dismiss notification"
                          className={`p-1 rounded-md transition-colors ${
                            isDark
                              ? 'text-slate-500 hover:text-rose-400 hover:bg-slate-700/70'
                              : 'text-slate-400 hover:text-rose-600 hover:bg-slate-200/70'
                          }`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    {item.message && (
                      <p
                        className={`text-[11px] mt-0.5 leading-relaxed ${
                          isDark ? 'text-slate-400' : 'text-slate-600'
                        }`}
                      >
                        {item.message}
                      </p>
                    )}
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                            isDark
                              ? 'bg-slate-800 text-slate-300'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.category}
                        </span>
                        {!item.read && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-500">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            New
                          </span>
                        )}
                      </div>
                      <span
                        className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${
                          isDark
                            ? 'text-blue-400 group-hover:text-blue-300'
                            : 'text-blue-600 group-hover:text-blue-700'
                        }`}
                      >
                        {item.actionLabel || 'Open'}
                        <ArrowUpRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
