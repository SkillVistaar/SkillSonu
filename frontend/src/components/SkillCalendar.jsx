import { useState, useEffect, useRef } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]
const FULL_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function pad2(n) {
  return String(n).padStart(2, '0')
}

function toIsoDate(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`
}

function parseIsoDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null
  }
  return { year: y, month: m - 1, day: d }
}

function formatDisplayDate(iso) {
  const parsed = parseIsoDate(iso)
  if (!parsed) return ''
  return `${pad2(parsed.day)} ${MONTHS[parsed.month]} ${parsed.year}`
}

function getISOWeek(year, monthIndex, day) {
  const date = new Date(Date.UTC(year, monthIndex, day))
  const dayNum = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  return Math.ceil(((date - yearStart) / 86400000 + 1) / 7)
}

export default function SkillCalendar({
  id,
  value = '',
  onChange,
  placeholder = 'Select date',
  minDate,
  maxDate,
}) {
  const today = new Date()
  const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate())

  const parsedValue = parseIsoDate(value)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState('days') // 'days' | 'months' | 'years'
  const [viewYear, setViewYear] = useState(parsedValue?.year ?? today.getFullYear())
  const [viewMonth, setViewMonth] = useState(parsedValue?.month ?? today.getMonth())
  const [yearPageStart, setYearPageStart] = useState(
    Math.floor((parsedValue?.year ?? today.getFullYear()) / 12) * 12
  )

  const containerRef = useRef(null)

  useEffect(() => {
    const p = parseIsoDate(value)
    if (p) {
      setViewYear(p.year)
      setViewMonth(p.month)
      setYearPageStart(Math.floor(p.year / 12) * 12)
    }
  }, [value])

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
        setMode('days')
      }
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setMode('days')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [open])

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay()
  const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate()

  // Build accurate 6-week (42-cell) calendar matrix
  const cells = []
  for (let i = firstWeekday - 1; i >= 0; i--) {
    const d = prevMonthDays - i
    const m = viewMonth === 0 ? 11 : viewMonth - 1
    const y = viewMonth === 0 ? viewYear - 1 : viewYear
    cells.push({ year: y, month: m, day: d, currentMonth: false })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ year: viewYear, month: viewMonth, day: d, currentMonth: true })
  }
  while (cells.length < 42) {
    const d = cells.length - (firstWeekday + daysInMonth) + 1
    const m = viewMonth === 11 ? 0 : viewMonth + 1
    const y = viewMonth === 11 ? viewYear + 1 : viewYear
    cells.push({ year: y, month: m, day: d, currentMonth: false })
  }

  const isDisabled = (iso) => {
    if (minDate && iso < minDate) return true
    if (maxDate && iso > maxDate) return true
    return false
  }

  const handleSelectDay = (cell) => {
    const iso = toIsoDate(cell.year, cell.month, cell.day)
    if (isDisabled(iso)) return
    onChange(iso)
    setViewYear(cell.year)
    setViewMonth(cell.month)
    setOpen(false)
    setMode('days')
  }

  const stepMonth = (delta) => {
    let nextM = viewMonth + delta
    let nextY = viewYear
    if (nextM < 0) {
      nextM = 11
      nextY -= 1
    } else if (nextM > 11) {
      nextM = 0
      nextY += 1
    }
    setViewMonth(nextM)
    setViewYear(nextY)
  }

  const activeDisplay = parsedValue || {
    year: viewYear,
    month: viewMonth,
    day: today.getDate(),
  }
  const quarter = Math.floor(activeDisplay.month / 3) + 1
  const isoWeek = getISOWeek(activeDisplay.year, activeDisplay.month, activeDisplay.day)

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger Input */}
      <button
        id={id}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-sm flex items-center justify-between gap-2 transition-all ${
          open
            ? 'border-blue-500 ring-2 ring-blue-500/30 bg-white'
            : 'border-slate-300 bg-white hover:border-slate-400'
        }`}
      >
        <span className={value ? 'text-slate-900 font-medium' : 'text-slate-400'}>
          {value ? formatDisplayDate(value) : placeholder}
        </span>
        <span className="inline-flex items-center gap-1.5">
          {value && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear date"
              onClick={(e) => {
                e.stopPropagation()
                onChange('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.stopPropagation()
                  onChange('')
                }
              }}
              className="p-0.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <CalendarDays className="w-4 h-4 text-blue-600 shrink-0" />
        </span>
      </button>

      {/* Distinctive SkillVistaar Chronicle Popover */}
      {open && (
        <div className="absolute left-0 right-0 sm:right-auto sm:w-[360px] mt-2 z-50 rounded-3xl bg-white border border-slate-200 shadow-2xl shadow-slate-900/15 overflow-hidden">
          {/* Top Chronicle Banner */}
          <div className="bg-[#0b132b] text-white px-5 py-4">
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-blue-200 font-medium">
                <Sparkles className="w-3 h-3" />
                <span>SkillVistaar Calendar</span>
              </span>
              <span className="font-mono text-[11px] text-slate-300">
                Q{quarter} · W{pad2(isoWeek)}
              </span>
            </div>

            <div className="mt-3 flex items-end justify-between">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setYearPageStart(Math.floor(viewYear / 12) * 12)
                    setMode(mode === 'years' ? 'days' : 'years')
                  }}
                  className="text-xs font-mono font-semibold text-blue-300 hover:text-white transition-colors"
                >
                  {viewYear} ▾
                </button>
                <div className="text-xl font-bold tracking-tight leading-snug">
                  <button
                    type="button"
                    onClick={() => setMode(mode === 'months' ? 'days' : 'months')}
                    className="hover:text-blue-200 transition-colors"
                  >
                    {FULL_MONTHS[viewMonth]}
                  </button>
                  {parsedValue && (
                    <span className="text-blue-400 ml-2 font-mono">
                      {pad2(parsedValue.day)}
                    </span>
                  )}
                </div>
              </div>

              {/* Month Steppers */}
              {mode === 'days' && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => stepMonth(-1)}
                    aria-label="Previous month"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepMonth(1)}
                    aria-label="Next month"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Body: Days / Months / Years */}
          <div className="p-4">
            {mode === 'months' && (
              <div className="grid grid-cols-3 gap-2 py-2">
                {MONTHS.map((mName, idx) => {
                  const active = idx === viewMonth
                  return (
                    <button
                      key={mName}
                      type="button"
                      onClick={() => {
                        setViewMonth(idx)
                        setMode('days')
                      }}
                      className={`py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        active
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      {mName}
                    </button>
                  )
                })}
              </div>
            )}

            {mode === 'years' && (
              <div className="py-1">
                <div className="flex items-center justify-between mb-3">
                  <button
                    type="button"
                    onClick={() => setYearPageStart((y) => y - 12)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                    aria-label="Previous 12 years"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono font-semibold text-slate-700">
                    {yearPageStart} – {yearPageStart + 11}
                  </span>
                  <button
                    type="button"
                    onClick={() => setYearPageStart((y) => y + 12)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                    aria-label="Next 12 years"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: 12 }, (_, i) => yearPageStart + i).map((yr) => {
                    const active = yr === viewYear
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => {
                          setViewYear(yr)
                          setMode('months')
                        }}
                        className={`py-2.5 rounded-xl text-xs font-mono font-semibold transition-all ${
                          active
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                        }`}
                      >
                        {yr}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {mode === 'days' && (
              <>
                <div className="grid grid-cols-7 gap-1 mb-1.5">
                  {WEEKDAYS.map((wd, idx) => (
                    <div
                      key={wd}
                      className={`text-center text-[10px] font-bold uppercase tracking-wider py-1 ${
                        idx === 0 || idx === 6 ? 'text-blue-500' : 'text-slate-400'
                      }`}
                    >
                      {wd}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {cells.map((cell) => {
                    const iso = toIsoDate(cell.year, cell.month, cell.day)
                    const selected = value === iso
                    const isToday = todayIso === iso
                    const disabled = isDisabled(iso)

                    return (
                      <button
                        key={iso}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleSelectDay(cell)}
                        className={`h-9 rounded-full text-xs font-medium flex items-center justify-center transition-all ${
                          disabled
                            ? 'text-slate-300 cursor-not-allowed'
                            : selected
                            ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30 scale-105'
                            : isToday
                            ? 'ring-2 ring-blue-500/60 text-blue-700 font-bold bg-blue-50/70'
                            : cell.currentMonth
                            ? 'text-slate-800 hover:bg-slate-100'
                            : 'text-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {cell.day}
                      </button>
                    )
                  })}
                </div>
              </>
            )}

            {/* Quick Footer */}
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  if (!isDisabled(todayIso)) {
                    onChange(todayIso)
                    setViewYear(today.getFullYear())
                    setViewMonth(today.getMonth())
                    setOpen(false)
                    setMode('days')
                  }
                }}
                className="font-semibold text-blue-600 hover:text-blue-800"
              >
                Jump to Today
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  setMode('days')
                }}
                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-medium text-slate-700"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

