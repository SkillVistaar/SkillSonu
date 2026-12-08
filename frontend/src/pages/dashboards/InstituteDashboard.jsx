import { useState } from 'react'
import { Award, BookOpen, FileCheck2, MapPin, Plus, School, ShieldAlert } from 'lucide-react'
import EditableProfileSections from '../../components/EditableProfileSections'

const TABS = [
  { id: 'overview', label: 'Campus Overview' },
  { id: 'programs', label: 'Programs & Training Batches' },
  { id: 'accreditation', label: 'Affiliation & Orders' },
  { id: 'profile', label: 'Campus Profile (Edit)' },
]

export default function InstituteDashboard({ user, onSessionUpdate }) {
  const [tab, setTab] = useState('overview')
  const [programs, setPrograms] = useState([
    { id: 'PRG-01', name: 'NSQF Skill Certification Batch', mode: user?.profile?.deliveryMode || 'Classroom', seats: 30 },
  ])
  const [newProgram, setNewProgram] = useState('')
  const p = user?.profile || {}

  const handleAddProgram = (e) => {
    e.preventDefault()
    if (!newProgram.trim()) return
    setPrograms([
      { id: `PRG-${Date.now().toString().slice(-3)}`, name: newProgram.trim(), mode: p.deliveryMode || 'Classroom', seats: 30 },
      ...programs,
    ])
    setNewProgram('')
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-950 via-blue-900 to-sky-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-sky-100">
              <School className="w-3.5 h-3.5" />
              <span>Institute &amp; Campus Administration Portal</span>
            </span>
            <h1 className="mt-2.5 text-2xl font-bold">{p.instituteName || user.username}</h1>
            <p className="mt-1 text-xs text-sky-100 flex flex-wrap items-center gap-2">
              <span className="font-mono bg-white/10 px-2 py-0.5 rounded">{user.username}</span>
              <span>·</span>
              <span>Code: {p.affiliationCode || 'Pending'}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {p.city || '—'}, {p.district || '—'}, {p.state || '—'}
              </span>
            </p>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-3 text-xs">
            <div className="text-sky-200">Head of Institution</div>
            <div className="font-bold text-sm mt-0.5">{p.headFullName || '—'}</div>
            <div className="text-[11px] text-sky-200">{p.officialDesignation || ''}</div>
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
              tab === t.id ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="text-xs font-semibold text-blue-600 flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              <span>Institution Classification</span>
            </div>
            <div className="text-sm font-bold text-slate-900 mt-1.5">{p.institutionType || '—'}</div>
            <div className="text-xs text-slate-500 mt-0.5">{p.managementOwnership || '—'}</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              <span>Delivery &amp; Accreditation</span>
            </div>
            <div className="text-sm font-bold text-slate-900 mt-1.5">{p.accreditationBodies || '—'}</div>
            <div className="text-xs text-slate-500 mt-0.5">{p.deliveryMode || '—'}</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="text-xs font-semibold text-amber-600 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Verification Status</span>
            </div>
            <div className="text-sm font-bold text-amber-700 mt-1.5">Documents Submitted (Pending Review)</div>
            <div className="text-xs text-slate-500 mt-0.5">Order: {p.affiliationOrderNo || '—'}</div>
          </div>
        </div>
      )}

      {tab === 'programs' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Campus Training Programs &amp; Courses</h2>
          <form onSubmit={handleAddProgram} className="flex gap-2">
            <input
              type="text"
              value={newProgram}
              onChange={(e) => setNewProgram(e.target.value)}
              placeholder="Add program / trade name..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold">
              <Plus className="w-4 h-4" />
              <span>Add Program</span>
            </button>
          </form>
          <div className="divide-y divide-slate-100">
            {programs.map((pr) => (
              <div key={pr.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{pr.name}</div>
                  <div className="text-slate-500">{pr.id} · {pr.mode}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold">{pr.seats} Seats</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'accreditation' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <FileCheck2 className="w-4 h-4 text-blue-600" />
            <span>Statutory Affiliation &amp; Accreditation Order</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div>Order / Registration No.: <strong>{p.affiliationOrderNo || '—'}</strong></div>
            <div>Issuing Authority: <strong>{p.issuingAuthority || '—'}</strong></div>
            <div>Uploaded Document: <strong>{p.affiliationOrderFile?.name || 'Not uploaded'}</strong></div>
          </div>
        </div>
      )}

      {tab === 'profile' && <EditableProfileSections user={user} onSessionUpdate={onSessionUpdate} />}
    </div>
  )
}
