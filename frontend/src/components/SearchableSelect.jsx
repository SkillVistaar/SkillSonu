import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'

export default function SearchableSelect({
  id,
  value = '',
  onChange,
  options = [],
  placeholder = 'Type to search or select...',
  disabled = false,
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
        setQuery('')
      }
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [])

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase()
    const result = []

    for (const opt of options || []) {
      if (typeof opt === 'string') {
        if (!q || opt.toLowerCase().includes(q)) {
          result.push({ type: 'item', value: opt })
        }
      } else if (opt && Array.isArray(opt.items)) {
        const groupMatches = opt.group?.toLowerCase().includes(q)
        const matchingItems = q && !groupMatches
          ? opt.items.filter((item) => item.toLowerCase().includes(q))
          : opt.items
        if (matchingItems.length > 0) {
          result.push({ type: 'group', group: opt.group, items: matchingItems })
        }
      }
    }
    return result
  }, [options, query])

  const handleSelect = (selectedVal) => {
    onChange(selectedVal)
    setOpen(false)
    setQuery('')
  }

  const handleClear = (e) => {
    e.stopPropagation()
    onChange('')
    setQuery('')
    setOpen(true)
    inputRef.current?.focus()
  }

  const displayValue = open ? query : value || ''

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          disabled={disabled}
          value={displayValue}
          placeholder={value && open ? value : placeholder}
          onFocus={() => {
            if (!disabled) {
              setOpen(true)
              setQuery('')
            }
          }}
          onChange={(e) => {
            if (!open) setOpen(true)
            setQuery(e.target.value)
          }}
          autoComplete="off"
          className={`w-full px-3.5 py-2.5 pr-14 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            disabled
              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
          }`}
        />

        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {value && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear selection"
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              if (disabled) return
              setOpen((prev) => !prev)
              if (!open) inputRef.current?.focus()
            }}
            aria-label="Toggle options"
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 disabled:opacity-40"
          >
            <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {open && !disabled && (
        <div className="sv-dropdown-enter absolute left-0 right-0 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl z-50 py-1">
          {filteredOptions.length === 0 ? (
            <div className="px-3.5 py-3 text-xs text-slate-500 text-center">
              No matching options for &ldquo;{query}&rdquo;
            </div>
          ) : (
            filteredOptions.map((entry, idx) => {
              if (entry.type === 'item') {
                const selected = entry.value === value
                return (
                  <button
                    key={entry.value}
                    type="button"
                    onClick={() => handleSelect(entry.value)}
                    className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between gap-2 transition-colors ${
                      selected
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{entry.value}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                  </button>
                )
              }

              return (
                <div key={`${entry.group}-${idx}`} className="py-1">
                  <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/80">
                    {entry.group}
                  </div>
                  {entry.items.map((item) => {
                    const selected = item === value
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleSelect(item)}
                        className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between gap-2 transition-colors ${
                          selected
                            ? 'bg-blue-50 text-blue-700 font-semibold'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">{item}</span>
                        {selected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                      </button>
                    )
                  })}
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
