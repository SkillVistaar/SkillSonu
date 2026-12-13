import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Eye,
  History,
  Search,
  Trash2,
} from 'lucide-react'
import {
  ACTIVITY_CATEGORIES,
  clearActivityForUser,
  getActivityForUser,
} from '../utils/activityStore'

function formatMetaValue(val) {
  if (val === undefined || val === null || val === '') return '—'
  if (typeof val === 'object') return JSON.stringify(val, null, 2)
  return String(val)
}

function getCategoryBadge(category, isDark) {
  switch (category) {
    case 'Authentication':
      return isDark
        ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
        : 'bg-blue-50 text-blue-700 border-blue-200'
    case 'Profile':
      return isDark
        ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
        : 'bg-indigo-50 text-indigo-700 border-indigo-200'
    case 'Unified Vault':
      return isDark
        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
    case 'Admin Control':
      return isDark
        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
        : 'bg-amber-50 text-amber-700 border-amber-200'
    case 'Notifications':
      return isDark
        ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
        : 'bg-purple-50 text-purple-700 border-purple-200'
    default:
      return isDark
        ? 'bg-slate-800 text-slate-300 border-slate-700'
        : 'bg-slate-100 text-slate-700 border-slate-200'
  }
}

export default function ActivityHistorySection({ user, theme = 'light', onNavigate }) {
  const isDark = theme === 'dark'
  const [activities, setActivities] = useState(() => getActivityForUser(user))
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [selectedAction, setSelectedAction] = useState(null)

  const reload = useCallback(() => {
    setActivities(getActivityForUser(user))
  }, [user])

  useEffect(() => {
    reload()
    window.addEventListener('sv_activity_changed', reload)
    window.addEventListener('storage', reload)
    return () => {
      window.removeEventListener('sv_activity_changed', reload)
      window.removeEventListener('storage', reload)
    }
  }, [reload])

  const stats = useMemo(() => {
    const todayPrefix = new Date().toISOString().slice(0, 10)
    const todayCount = activities.filter((a) => String(a.createdAt || '').startsWith(todayPrefix)).length
    const categoriesCount = new Set(activities.map((a) => a.category)).size
    return {
      total: activities.length,
      today: todayCount,
      categories: categoriesCount,
    }
  }, [activities])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return activities.filter((a) => {
      if (categoryFilter !== 'all' && a.category !== categoryFilter) return false
      if (!q) return true
      return (
        (a.title || '').toLowerCase().includes(q) ||
        (a.description || '').toLowerCase().includes(q) ||
        (a.category || '').toLowerCase().includes(q) ||
        (a.actionType || '').toLowerCase().includes(q) ||
        (a.id || '').toLowerCase().includes(q)
      )
    })
  }, [activities, searchQuery, categoryFilter])

  const handleRevisit = (action) => {
    setSelectedAction(null)
    if (action?.targetNav && onNavigate) {
      onNavigate(action.targetNav)
    }
  }

  const cardClass = isDark
    ? 'bg-[#0f172a] border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900'
  const inputClass = isDark
    ? 'bg-[#0b1120] border-slate-700 text-white placeholder-slate-500 focus:border-blue-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-600'

  if (selectedAction) {
    return (
      <div className="sv-page-enter space-y-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedAction(null)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold ${
              isDark
                ? 'bg-[#0f172a] border-slate-800 hover:border-slate-700 text-slate-200'
                : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Action History
          </button>
        </div>

        <div className={`w-full rounded-2xl border overflow-hidden ${cardClass}`}>
          <div className={`px-6 py-4 border-b flex items-center justify-between gap-3 ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50/80'}`}>
            <div>
              <h3 className="text-base font-bold">{selectedAction.title}</h3>
              <p className={`text-[11px] font-mono mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {selectedAction.id} · {selectedAction.actionType}
              </p>
            </div>
            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getCategoryBadge(selectedAction.category, isDark)}`}>
              {selectedAction.category}
            </span>
          </div>

          <div className="p-6 space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Performed At:</span>
                <div className="font-semibold mt-1">
                  {new Date(selectedAction.createdAt).toLocaleString('en-IN')}
                </div>
              </div>
              <div className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Category:</span>
                <div className="font-semibold mt-1">{selectedAction.category}</div>
              </div>
            </div>

            {selectedAction.description && (
              <div>
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Summary:</span>
                <p className={`mt-1 p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                  {selectedAction.description}
                </p>
              </div>
            )}

            <div>
              <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Recorded Details & Metadata:</span>
              {Object.keys(selectedAction.metadata || {}).length === 0 ? (
                <p className={`mt-1 text-[11px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  No additional metadata recorded for this action.
                </p>
              ) : (
                <div className={`mt-1.5 rounded-xl border divide-y ${isDark ? 'border-slate-800 divide-slate-800 bg-[#0b1120]' : 'border-slate-200 divide-slate-200 bg-slate-50'}`}>
                  {Object.entries(selectedAction.metadata).map(([k, v]) => (
                    <div key={k} className="px-3.5 py-2.5 flex items-start justify-between gap-3">
                      <span className={`font-semibold capitalize ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        {k.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}
                      </span>
                      <span className={`font-mono text-[11px] text-right break-all ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>
                        {formatMetaValue(v)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className={`px-6 py-4 border-t flex items-center justify-between gap-2 ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50/80'}`}>
            <button
              type="button"
              onClick={() => setSelectedAction(null)}
              className={`px-4 py-2 rounded-xl border text-xs font-semibold ${
                isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Back
            </button>
            {selectedAction.targetNav && onNavigate && (
              <button
                type="button"
                onClick={() => handleRevisit(selectedAction)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                {selectedAction.targetLabel || 'Revisit Section'}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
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
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              isDark ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'bg-blue-50 text-blue-600 border border-blue-200'
            }`}
          >
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">My Action History & Audit Trail</h2>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Complete record of every action performed by this account. Inspect full details or revisit any section directly.
            </p>
          </div>
        </div>

        {activities.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clearActivityForUser(user?.id)
              setSelectedAction(null)
              reload()
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors shrink-0 ${
              isDark
                ? 'border-rose-500/30 text-rose-300 hover:bg-rose-500/15'
                : 'border-rose-200 text-rose-600 hover:bg-rose-50'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear History
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className={`rounded-2xl border p-4 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Total Recorded Actions
            </span>
            <Activity className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2 text-2xl font-bold tracking-tight">{stats.total}</div>
        </div>
        <div className={`rounded-2xl border p-4 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Actions Today
            </span>
            <Clock className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold tracking-tight">{stats.today}</div>
        </div>
        <div className={`rounded-2xl border p-4 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Active Categories
            </span>
            <History className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-bold tracking-tight">{stats.categories}</div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by action title, description, ID, or category..."
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={`px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
        >
          <option value="all">All Categories</option>
          {ACTIVITY_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Activity Table */}
      <div className={`rounded-2xl border overflow-hidden ${cardClass}`}>
        {filtered.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <History className={`w-8 h-8 mx-auto mb-2 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
            <p className="text-sm font-semibold">No recorded actions yet</p>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Actions you perform across the platform (uploads, verifications, profile edits, user controls, notifications) will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-[11px] uppercase tracking-wider ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <th className="py-3 px-4 font-semibold">Action</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Timestamp</th>
                  <th className="py-3 px-4 font-semibold text-right">Details & Revisit</th>
                </tr>
              </thead>
              <tbody className={`divide-y text-xs ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
                {filtered.map((act) => (
                  <tr
                    key={act.id}
                    onClick={() => setSelectedAction(act)}
                    className={`cursor-pointer ${isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold">{act.title}</div>
                      {act.description && (
                        <div className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {act.description}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${getCategoryBadge(act.category, isDark)}`}>
                        {act.category}
                      </span>
                    </td>
                    <td className={`py-3.5 px-4 whitespace-nowrap text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {new Date(act.createdAt).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setSelectedAction(act)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold ${
                          isDark
                            ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                            : 'border-slate-200 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </button>
                      {act.targetNav && onNavigate && (
                        <button
                          type="button"
                          onClick={() => handleRevisit(act)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold"
                        >
                          Revisit
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
