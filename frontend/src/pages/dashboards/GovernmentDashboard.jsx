import { useState } from 'react'
import { CheckCircle2, FileText, Landmark, MapPin, ShieldCheck } from 'lucide-react'
import { SCHEME_TYPES } from '../../data'
import { getNewInstitutionRequests } from '../../utils/institutionRegistryStore'
import { getNewSchoolRequests as getSchoolReqs } from '../../utils/schoolRegistryStore'
import EditableProfileSections from '../../components/EditableProfileSections'

const TABS = [
  { id: 'overview', label: 'Jurisdiction Overview' },
  { id: 'schemes', label: 'Schemes & Oversight' },
  { id: 'approvals', label: 'Institution & School Requests' },
  { id: 'profile', label: 'Officer Profile (Edit)' },
]

export default function GovernmentDashboard({ user, onSessionUpdate }) {
  const [tab, setTab] = useState('overview')
  const instRequests = getNewInstitutionRequests()
  const schoolRequests = getSchoolReqs()
  const p = user?.profile || {}

  const jurisdictionLabel =
    p.adminTier === 'Central Government'
      ? 'All India (Central Jurisdiction)'
      : p.adminTier === 'State Government'
      ? `${p.state || 'State'} Jurisdiction`
      : p.adminTier === 'District Government'
      ? `${p.district || 'District'}, ${p.state || 'State'}`
      : `${p.localAuthorityName || p.localBodyType || 'Local Body'}, ${p.district || ''}, ${p.state || ''}`

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-amber-950 via-stone-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-xs font-semibold text-amber-200">
              <Landmark className="w-3.5 h-3.5" />
              <span>{p.adminTier || 'Government'} Nodal Command</span>
            </span>
            <h1 className="mt-2.5 text-2xl font-bold">{p.nodalOfficerName || user.username}</h1>
            <p className="mt-1 text-xs text-amber-100/90 flex flex-wrap items-center gap-2">
              <span className="font-mono bg-white/10 px-2 py-0.5 rounded">{user.username}</span>
              <span>·</span>
              <span>{p.officialDesignation || 'Nodal Officer'}</span>
              <span>·</span>
              <span>{p.ministry || 'Ministry / Department'}</span>
            </p>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-3 text-xs">
            <div className="text-amber-200">Jurisdiction</div>
            <div className="font-bold text-sm mt-0.5">{jurisdictionLabel}</div>
            <div className="text-[11px] font-mono text-amber-100/80 mt-0.5">Officer ID: {p.officerId || '—'}</div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === t.id ? 'bg-amber-700 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="text-xs font-semibold text-amber-700 flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              <span>Administrative Tier</span>
            </div>
            <div className="text-sm font-bold text-slate-900 mt-1.5">{p.adminTier || '—'}</div>
            <div className="text-xs text-slate-500 mt-0.5">{jurisdictionLabel}</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="text-xs font-semibold text-blue-700 flex items-center gap-1.5">
              <FileText className="w-4 h-4" />
              <span>Gazette / Appointment Order</span>
            </div>
            <div className="text-sm font-bold font-mono text-slate-900 mt-1.5">{p.appointmentOrderNo || '—'}</div>
            <div className="text-xs text-slate-500 mt-0.5">Date: {p.appointmentOrderDate || '—'}</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Authorization Documents</span>
            </div>
            <div className="text-xs text-slate-700 mt-1.5 space-y-1">
              <div className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span className="truncate">ID: {p.serviceIdFile?.name || 'Pending'}</span>
              </div>
              <div className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span className="truncate">Order: {p.authorizationOrderFile?.name || 'Pending'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'schemes' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Skill &amp; Education Schemes in Jurisdiction</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {SCHEME_TYPES.map((scheme) => (
              <div key={scheme} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold text-slate-800">
                {scheme}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'approvals' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 text-xs">
          <h2 className="text-base font-bold text-slate-900">Pending Institution &amp; School Requests</h2>
          <p className="text-slate-600">
            College/Institute Requests: <strong>{instRequests.length}</strong> · School Requests: <strong>{schoolRequests.length}</strong>
          </p>
          {[...instRequests, ...schoolRequests].length === 0 ? (
            <p className="text-slate-500">No pending requests in queue.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {[...instRequests, ...schoolRequests].map((r) => (
                <div key={r.id} className="py-2.5 flex justify-between">
                  <span className="font-semibold text-slate-900">{r.requestedName}</span>
                  <span className="font-mono text-amber-700">{r.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'profile' && <EditableProfileSections user={user} onSessionUpdate={onSessionUpdate} />}
    </div>
  )
}
