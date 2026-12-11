import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FileText,
  Search,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react'
import { getApprovedItemsForVerifier } from '../utils/approvedStore'

function dataUrlToBlobUrl(dataUrl) {
  try {
    if (!dataUrl || !dataUrl.startsWith('data:')) return dataUrl
    const [header, base64] = dataUrl.split(',')
    const mimeMatch = header.match(/data:([^;]+)/)
    const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream'
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i)
    }
    return URL.createObjectURL(new Blob([bytes], { type: mime }))
  } catch {
    return dataUrl
  }
}

export default function ApprovedSection({ user, theme = 'light' }) {
  const isDark = theme === 'dark'
  const [items, setItems] = useState(() => getApprovedItemsForVerifier(user))
  const [kindFilter, setKindFilter] = useState('all') // 'all' | 'account' | 'document'
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)

  const reload = useCallback(() => {
    setItems(getApprovedItemsForVerifier(user))
  }, [user])

  useEffect(() => {
    reload()
    window.addEventListener('sv_approved_changed', reload)
    window.addEventListener('sv_users_changed', reload)
    window.addEventListener('sv_vault_changed', reload)
    window.addEventListener('storage', reload)
    return () => {
      window.removeEventListener('sv_approved_changed', reload)
      window.removeEventListener('sv_users_changed', reload)
      window.removeEventListener('sv_vault_changed', reload)
      window.removeEventListener('storage', reload)
    }
  }, [reload])

  const stats = useMemo(() => {
    const accounts = items.filter((i) => i.kind === 'account').length
    const docs = items.filter((i) => i.kind === 'document').length
    return { total: items.length, accounts, docs }
  }, [items])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false
      if (!q) return true
      return (
        (item.title || '').toLowerCase().includes(q) ||
        (item.subtitle || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        (item.subjectName || '').toLowerCase().includes(q) ||
        (item.subjectUsername || '').toLowerCase().includes(q)
      )
    })
  }, [items, kindFilter, searchQuery])

  const cardClass = isDark
    ? 'bg-[#0f172a] border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900'
  const inputClass = isDark
    ? 'bg-[#0b1120] border-slate-700 text-white placeholder-slate-500 focus:border-blue-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-600'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`rounded-2xl border p-5 sm:p-6 flex items-start gap-3.5 ${cardClass}`}>
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
            isDark ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
          }`}
        >
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-tight">Approved Records Archive</h2>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Every account, certificate, skill, marksheet, and official document verified by you is automatically archived here for review.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setKindFilter('all')}
          className={`text-left rounded-2xl border p-4 ${cardClass} ${
            kindFilter === 'all' ? 'ring-2 ring-emerald-500/50 border-emerald-500' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Total Approved
            </span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold tracking-tight">{stats.total}</div>
        </button>

        <button
          type="button"
          onClick={() => setKindFilter('account')}
          className={`text-left rounded-2xl border p-4 ${cardClass} ${
            kindFilter === 'account' ? 'ring-2 ring-emerald-500/50 border-emerald-500' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Approved Accounts
            </span>
            <UserCheck className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2 text-2xl font-bold tracking-tight">{stats.accounts}</div>
        </button>

        <button
          type="button"
          onClick={() => setKindFilter('document')}
          className={`text-left rounded-2xl border p-4 ${cardClass} ${
            kindFilter === 'document' ? 'ring-2 ring-emerald-500/50 border-emerald-500' : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Approved Certificates & Docs
            </span>
            <FileCheck2 className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-bold tracking-tight">{stats.docs}</div>
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className={`inline-flex p-1 rounded-xl border ${isDark ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-200'}`}>
          {[
            { id: 'all', label: `All (${stats.total})` },
            { id: 'account', label: `Accounts (${stats.accounts})` },
            { id: 'document', label: `Certificates & Docs (${stats.docs})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setKindFilter(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                kindFilter === tab.id
                  ? 'bg-emerald-600 text-white'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 sm:max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search approved records..."
            className={`w-full pl-10 pr-4 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
          />
        </div>
      </div>

      {/* Approved List */}
      <div className={`rounded-2xl border overflow-hidden ${cardClass}`}>
        {filtered.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <CheckCircle2 className={`w-8 h-8 mx-auto mb-2 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
            <p className="text-sm font-semibold">No approved records yet</p>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              When you verify any account, certificate, skill, or marksheet, it will automatically appear here with all details and documents.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-[11px] uppercase tracking-wider ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <th className="py-3 px-4 font-semibold">Approved Record</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Documents</th>
                  <th className="py-3 px-4 font-semibold">Approved On</th>
                  <th className="py-3 px-4 font-semibold text-right">Review</th>
                </tr>
              </thead>
              <tbody className={`divide-y text-xs ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className={`cursor-pointer ${isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold">{item.title}</div>
                      <div className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {item.subtitle}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          isDark
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {(item.documents || []).length} file(s)
                    </td>
                    <td className={`py-3.5 px-4 whitespace-nowrap text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {item.approvedAt ? new Date(item.approvedAt).toLocaleString('en-IN') : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Review Approval
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Approved Record Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-xs sv-backdrop-enter">
          <div className={`sv-modal-enter w-full max-w-3xl rounded-2xl border shadow-2xl overflow-hidden max-h-[88vh] flex flex-col ${cardClass}`}>
            <div className={`px-6 py-4 border-b flex items-center justify-between gap-4 shrink-0 ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50/80'}`}>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-base font-bold truncate">{selectedItem.title}</h3>
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      isDark
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    Verified & Approved
                  </span>
                </div>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {selectedItem.subtitle} · Approved on{' '}
                  {selectedItem.approvedAt ? new Date(selectedItem.approvedAt).toLocaleString('en-IN') : '—'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className={`p-2 rounded-xl border shrink-0 ${isDark ? 'border-slate-800 hover:bg-slate-800 text-slate-400' : 'border-slate-200 hover:bg-slate-100 text-slate-500'}`}
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
              {selectedItem.remarks && (
                <div className={`p-3.5 rounded-xl border ${isDark ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>
                  <span className="font-semibold">Approval Remarks: </span>
                  {selectedItem.remarks}
                </div>
              )}

              {/* Full Details */}
              <div>
                <h4 className={`text-[11px] font-bold uppercase tracking-wider mb-2.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Approved Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.entries(selectedItem.details || {}).map(([k, v]) => (
                    <div key={k} className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                      <div className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        {k}
                      </div>
                      <div className="font-medium mt-1 break-words">{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Approved Documents */}
              <div>
                <h4 className={`text-[11px] font-bold uppercase tracking-wider mb-2.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Approved Documents ({(selectedItem.documents || []).length})
                </h4>
                {(selectedItem.documents || []).length === 0 ? (
                  <div className={`p-4 rounded-xl border text-center ${isDark ? 'border-slate-800 bg-[#0b1120] text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-500'}`}>
                    No documents attached.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedItem.documents.map((doc) => {
                      const isPdf =
                        doc.type === 'application/pdf' ||
                        doc.name?.toLowerCase().endsWith('.pdf')
                      const isImage =
                        doc.type?.startsWith('image/') ||
                        /\.(jpe?g|png|webp)$/i.test(doc.name || '')
                      const previewUrl = doc.dataUrl
                        ? isPdf
                          ? dataUrlToBlobUrl(doc.dataUrl)
                          : doc.dataUrl
                        : ''

                      return (
                        <div key={doc.id} className={`rounded-xl border p-4 space-y-3 ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-600'}`}>
                                <FileText className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold truncate">{doc.label}</div>
                                <div className={`text-[11px] font-mono truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                  {doc.name} {doc.size ? `· ${(doc.size / 1024).toFixed(1)} KB` : ''}
                                </div>
                              </div>
                            </div>
                            {previewUrl && (
                              <div className="flex items-center gap-2 shrink-0">
                                <a
                                  href={previewUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold ${isDark ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200' : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'}`}
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Open
                                </a>
                                <a
                                  href={doc.dataUrl}
                                  download={doc.name}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  Download
                                </a>
                              </div>
                            )}
                          </div>

                          {previewUrl && isImage && (
                            <img
                              src={previewUrl}
                              alt={doc.name}
                              className="max-h-72 rounded-lg mx-auto object-contain border border-slate-800/40"
                            />
                          )}
                          {previewUrl && isPdf && (
                            <iframe
                              src={previewUrl}
                              title={doc.name}
                              className="w-full h-72 rounded-lg border border-slate-800/40 bg-white"
                            />
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
