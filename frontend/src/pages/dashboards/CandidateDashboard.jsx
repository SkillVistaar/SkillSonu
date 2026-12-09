import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  MapPin,
  User,
} from 'lucide-react'

export default function CandidateDashboard({ user }) {
  const p = user?.profile || {}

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

      {/* Overview Cards */}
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
    </div>
  )
}
