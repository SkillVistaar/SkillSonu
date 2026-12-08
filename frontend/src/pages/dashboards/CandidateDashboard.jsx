import { useState, useMemo } from 'react'
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  MapPin,
  Plus,
  School,
  Search,
  User,
} from 'lucide-react'
import { COLLEGES_DIRECTORY, SCHOOLS_DIRECTORY } from '../../data'
import EditableProfileSections from '../../components/EditableProfileSections'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'skills', label: 'Skills & NSQF' },
  { id: 'discovery', label: 'College & School Search' },
  { id: 'profile', label: 'My Profile (Edit)' },
]

export default function CandidateDashboard({ user, onSessionUpdate }) {
  const [tab, setTab] = useState('overview')
  const [skills, setSkills] = useState(['Communication', 'Digital Literacy'])
  const [newSkill, setNewSkill] = useState('')
  const [instQuery, setInstQuery] = useState('')

  const p = user?.profile || {}

  const matchingInstitutions = useMemo(() => {
    const q = instQuery.trim().toLowerCase()
    const combined = [
      ...COLLEGES_DIRECTORY.map((c) => ({ ...c, kind: 'College' })),
      ...SCHOOLS_DIRECTORY.map((s) => ({ ...s, kind: 'School' })),
    ]
    if (!q) return combined.slice(0, 6)
    return combined
      .filter(
        (x) =>
          x.officialName.toLowerCase().includes(q) ||
          (x.state || '').toLowerCase().includes(q) ||
          (x.district || '').toLowerCase().includes(q)
      )
      .slice(0, 8)
  }, [instQuery])

  const handleAddSkill = (e) => {
    e.preventDefault()
    const clean = newSkill.trim()
    if (!clean || skills.includes(clean)) return
    setSkills([...skills, clean])
    setNewSkill('')
  }

  return (
    <div className="space-y-6">
      {/* Candidate Banner */}
      <div className="bg-gradient-to-r from-[#0b132b] via-blue-900 to-indigo-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-blue-100">
              <User className="w-3.5 h-3.5" />
              <span>Candidate Learning &amp; Career Portal</span>
            </span>
            <h1 className="mt-2.5 text-2xl font-bold">{p.fullName || user.username}</h1>
            <p className="mt-1 text-xs text-blue-100 flex flex-wrap items-center gap-2">
              <span className="font-mono bg-white/10 px-2 py-0.5 rounded">{user.username}</span>
              <span>·</span>
              <span>{p.occupation || 'Occupation not set'}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {p.district || '—'}, {p.state || '—'}
              </span>
            </p>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-3 text-xs">
            <div className="text-blue-200">Current Standing</div>
            <div className="font-bold text-sm mt-0.5">{p.employmentStatus || 'Active Learner'}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === t.id ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
              <BookOpen className="w-4 h-4" />
              <span>Highest Education</span>
            </div>
            <div className="text-sm font-bold text-slate-900 pt-1">{p.education || '—'}</div>
            <div className="text-xs text-slate-500">{p.qualification || 'No NSQF qualification selected'}</div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
              <Briefcase className="w-4 h-4" />
              <span>Target Occupation &amp; Sector</span>
            </div>
            <div className="text-sm font-bold text-slate-900 pt-1">{p.occupation || '—'}</div>
            <div className="text-xs text-slate-500">{p.sector || 'All Sectors'}</div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
              <Award className="w-4 h-4" />
              <span>Verified Contact</span>
            </div>
            <div className="text-xs font-medium text-slate-800 pt-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{user.email}</span>
            </div>
            <div className="text-xs font-medium text-slate-800 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>+91 {user.mobile}</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'skills' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">My Skill &amp; NSQF Portfolio</h2>
          <form onSubmit={handleAddSkill} className="flex gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add a skill (e.g., Python, CNC Machining, Tally GST)..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <span key={s} className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-800">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {tab === 'discovery' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={instQuery}
              onChange={(e) => setInstQuery(e.target.value)}
              placeholder="Search recognised colleges & schools by name, state, or district..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {matchingInstitutions.map((item) => (
              <div key={item.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    {item.kind === 'College' ? <Building2 className="w-3.5 h-3.5 text-blue-600" /> : <School className="w-3.5 h-3.5 text-emerald-600" />}
                    <span>{item.officialName}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold">{item.kind}</span>
                </div>
                <div className="text-slate-600">{item.district}, {item.state}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'profile' && <EditableProfileSections user={user} onSessionUpdate={onSessionUpdate} />}
    </div>
  )
}
