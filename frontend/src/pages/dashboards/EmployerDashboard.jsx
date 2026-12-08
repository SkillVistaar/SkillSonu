import { useState } from 'react'
import { Briefcase, Building2, FileCheck2, MapPin, Plus, ShieldCheck, Users } from 'lucide-react'
import { OCCUPATION_LIST } from '../../data'
import EditableProfileSections from '../../components/EditableProfileSections'

const TABS = [
  { id: 'overview', label: 'Enterprise Overview' },
  { id: 'jobs', label: 'Job Postings & Hiring' },
  { id: 'compliance', label: 'Statutory Documents' },
  { id: 'profile', label: 'Company Profile (Edit)' },
]

export default function EmployerDashboard({ user, onSessionUpdate }) {
  const [tab, setTab] = useState('overview')
  const [jobs, setJobs] = useState([
    { id: 'JOB-01', title: 'Apprentice Trainee', role: 'Fitter / Mechanical Technician', openings: 12, location: user?.profile?.city || 'Pan-India' },
  ])
  const [newJobTitle, setNewJobTitle] = useState('')
  const [newJobOcc, setNewJobOcc] = useState('')
  const p = user?.profile || {}

  const handleCreateJob = (e) => {
    e.preventDefault()
    if (!newJobTitle.trim()) return
    setJobs([
      {
        id: `JOB-${Date.now().toString().slice(-3)}`,
        title: newJobTitle.trim(),
        role: newJobOcc || 'General',
        openings: 5,
        location: `${p.city || '—'}, ${p.state || '—'}`,
      },
      ...jobs,
    ])
    setNewJobTitle('')
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-zinc-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-slate-100">
              <Building2 className="w-3.5 h-3.5" />
              <span>Employer &amp; Enterprise Hiring Console</span>
            </span>
            <h1 className="mt-2.5 text-2xl font-bold">{p.companyName || user.username}</h1>
            <p className="mt-1 text-xs text-slate-300 flex flex-wrap items-center gap-2">
              <span className="font-mono bg-white/10 px-2 py-0.5 rounded">{user.username}</span>
              <span>·</span>
              <span>{p.sector || 'Industry Sector'}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {p.city || '—'}, {p.state || '—'}
              </span>
            </p>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-3 text-xs">
            <div className="text-slate-300">Authorized Signatory</div>
            <div className="font-bold text-sm mt-0.5">{p.signatoryName || '—'}</div>
            <div className="text-[11px] text-slate-300">{p.officialDesignation || ''}</div>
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
              tab === t.id ? 'bg-[#0b132b] text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Statutory Identifiers</span>
            </div>
            <div className="mt-2 space-y-1 text-xs">
              <div>PAN: <span className="font-mono font-bold text-slate-900">{p.companyPan || '—'}</span></div>
              <div>CIN: <span className="font-mono font-semibold text-slate-700">{p.cin || '—'}</span></div>
              <div>GSTIN: <span className="font-mono font-semibold text-slate-700">{p.gstin || '—'}</span></div>
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-600" />
              <span>Organization Scale</span>
            </div>
            <div className="text-sm font-bold text-slate-900 mt-2">{p.employeeScale || '—'}</div>
            <div className="text-xs text-slate-500 mt-0.5">{p.organizationType || '—'}</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-indigo-600" />
              <span>Active Job Requisitions</span>
            </div>
            <div className="text-2xl font-bold font-mono text-slate-900 mt-1.5">{jobs.length}</div>
          </div>
        </div>
      )}

      {tab === 'jobs' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Post &amp; Manage Job Openings</h2>
          <form onSubmit={handleCreateJob} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={newJobTitle}
              onChange={(e) => setNewJobTitle(e.target.value)}
              placeholder="Job title (e.g. Junior CNC Operator)"
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <select
              value={newJobOcc}
              onChange={(e) => setNewJobOcc(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value="">Select Occupation</option>
              {OCCUPATION_LIST.map((g) => (
                <optgroup key={g.group} label={g.group}>
                  {g.items.map((item) => <option key={item} value={item}>{item}</option>)}
                </optgroup>
              ))}
            </select>
            <button type="submit" className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-[#0b132b] text-white text-xs font-semibold">
              <Plus className="w-4 h-4" />
              <span>Publish Opening</span>
            </button>
          </form>
          <div className="divide-y divide-slate-100">
            {jobs.map((j) => (
              <div key={j.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{j.title}</div>
                  <div className="text-slate-500">{j.role} · {j.location}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold">{j.openings} Openings</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'compliance' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 text-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <FileCheck2 className="w-4 h-4 text-emerald-600" />
            <span>Statutory Enterprise Documents</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <span>Certificate File: <strong>{p.certificateFile?.name || 'Not uploaded'}</strong></span>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-semibold">Pending Verification</span>
          </div>
        </div>
      )}

      {tab === 'profile' && <EditableProfileSections user={user} onSessionUpdate={onSessionUpdate} />}
    </div>
  )
}
