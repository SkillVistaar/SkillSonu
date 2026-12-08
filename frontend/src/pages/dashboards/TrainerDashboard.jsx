import { useState } from 'react'
import { Award, BookOpen, Calendar, Plus, Presentation, Users } from 'lucide-react'
import EditableProfileSections from '../../components/EditableProfileSections'

const TABS = [
  { id: 'overview', label: 'Faculty Overview' },
  { id: 'batches', label: 'Batches & Courses' },
  { id: 'assessments', label: 'ToT & Assessments' },
  { id: 'profile', label: 'My Profile (Edit)' },
]

export default function TrainerDashboard({ user, onSessionUpdate }) {
  const [tab, setTab] = useState('overview')
  const [batches, setBatches] = useState([
    { id: 'B-101', title: 'NSQF Level 4 Orientation Cohort', mode: 'Hybrid / Blended', learners: 28 },
  ])
  const [newBatchTitle, setNewBatchTitle] = useState('')
  const p = user?.profile || {}

  const handleAddBatch = (e) => {
    e.preventDefault()
    if (!newBatchTitle.trim()) return
    setBatches([
      {
        id: `B-${Date.now().toString().slice(-3)}`,
        title: newBatchTitle.trim(),
        mode: p.deliveryMode || 'Offline / Classroom',
        learners: 0,
      },
      ...batches,
    ])
    setNewBatchTitle('')
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-emerald-900 via-teal-800 to-cyan-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-emerald-100">
          <Presentation className="w-3.5 h-3.5" />
          <span>Teachers &amp; Trainers Faculty Workspace</span>
        </span>
        <h1 className="mt-2.5 text-2xl font-bold">{p.fullName || user.username}</h1>
        <p className="mt-1 text-xs text-emerald-100 flex flex-wrap items-center gap-2">
          <span className="font-mono bg-white/10 px-2 py-0.5 rounded">{user.username}</span>
          <span>·</span>
          <span>{p.currentDesignation || p.trainerCategory || 'Faculty'}</span>
          <span>·</span>
          <span>{p.affiliatedInstitution || `${p.district || '—'}, ${p.state || '—'}`}</span>
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === t.id ? 'bg-teal-700 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="text-xs font-semibold text-teal-700 flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              <span>Academic Standing</span>
            </div>
            <div className="text-sm font-bold text-slate-900 mt-1.5">{p.education || '—'}</div>
            <div className="text-xs text-slate-500 mt-0.5">{p.qualification || '—'}</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="text-xs font-semibold text-blue-700 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              <span>Trade / Subject Specialization</span>
            </div>
            <div className="text-sm font-bold text-slate-900 mt-1.5">{p.occupation || '—'}</div>
            <div className="text-xs text-slate-500 mt-0.5">{p.experience || 'Experience not set'}</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="text-xs font-semibold text-indigo-700 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>Active Teaching Batches</span>
            </div>
            <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{batches.length}</div>
            <div className="text-xs text-slate-500">{p.deliveryMode || 'Flexible Mode'}</div>
          </div>
        </div>
      )}

      {tab === 'batches' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Manage Teaching Batches &amp; Cohorts</h2>
          <form onSubmit={handleAddBatch} className="flex gap-2">
            <input
              type="text"
              value={newBatchTitle}
              onChange={(e) => setNewBatchTitle(e.target.value)}
              placeholder="New batch / course title..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold">
              <Plus className="w-4 h-4" />
              <span>Create Batch</span>
            </button>
          </form>
          <div className="divide-y divide-slate-100">
            {batches.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{b.title}</div>
                  <div className="text-slate-500">{b.id} · {b.mode}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 font-semibold">
                  {b.learners} Learners
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'assessments' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Calendar className="w-4 h-4 text-teal-700" />
            <span>ToT / ToA &amp; Assessment Readiness</span>
          </div>
          <p>Qualification recorded: <strong className="text-slate-900">{p.qualification || 'Pending'}</strong></p>
          <p>Current Designation: <strong className="text-slate-900">{p.currentDesignation || 'Pending'}</strong></p>
        </div>
      )}

      {tab === 'profile' && <EditableProfileSections user={user} onSessionUpdate={onSessionUpdate} />}
    </div>
  )
}
