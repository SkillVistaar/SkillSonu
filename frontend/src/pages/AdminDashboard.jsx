import { useState, useMemo } from 'react'
import {
  Activity,
  Building2,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  GitMerge,
  History,
  Landmark,
  Layers,
  LogOut,
  RefreshCw,
  School,
  Search,
  ShieldCheck,
  Terminal,
  Users,
} from 'lucide-react'
import {
  ALL_STATES,
  EDUCATION_BOARDS_MASTER,
  EDUCATION_LEVELS,
  INDUSTRY_SECTORS,
  INSTITUTION_TAXONOMY,
  MINISTRIES_DEPARTMENTS,
  OCCUPATION_LIST,
  OFFICIAL_DATA_SOURCES,
  QUALIFICATIONS,
  SCHOOL_DATA_SOURCES,
  SCHOOL_TAXONOMY,
  USER_TYPES,
  AFFILIATION_STATUSES,
  INSTITUTION_CATEGORIES_LIST,
} from '../data'
import {
  getAllRegisteredUsers,
  updateUserAccountStatus,
} from '../utils/authStore'
import {
  appendStatusHistory,
  detectDuplicatesInRegistry,
  getImportLogs,
  getNewInstitutionRequests,
  getPendingReviews,
  getRegistryInstitutions,
  getRegistryUniversities,
  getStatusHistory,
  getSyncSchedules,
  saveRegistryInstitutions,
  saveSyncSchedules,
  appendImportLog,
} from '../utils/institutionRegistryStore'
import {
  appendSchoolImportLog,
  appendSchoolStatusHistory,
  getNewSchoolRequests,
  getPendingSchoolReviews,
  getRegistrySchools,
  getSchoolImportLogs,
  getSchoolStatusHistory,
  getSchoolSyncSchedules,
  saveRegistrySchools,
  saveSchoolSyncSchedules,
} from '../utils/schoolRegistryStore'

const NAV_ITEMS = [
  { id: 'overview', label: 'Command Overview', icon: Activity },
  { id: 'users', label: 'User & Account Control', icon: Users },
  { id: 'colleges', label: 'College Registry', icon: Building2 },
  { id: 'schools', label: 'School Registry', icon: School },
  { id: 'taxonomy', label: 'Master Data Explorer', icon: Layers },
  { id: 'sync', label: 'Sync & Official Sources', icon: RefreshCw },
  { id: 'audit', label: 'Audit & Security Logs', icon: History },
]

export default function AdminDashboard({ adminUser, onSignOut, onBackPortal }) {
  const [activeNav, setActiveNav] = useState('overview')
  const [users, setUsers] = useState(() => getAllRegisteredUsers())
  const [institutions, setInstitutions] = useState(() => getRegistryInstitutions())
  const [universities] = useState(() => getRegistryUniversities())
  const [schools, setSchools] = useState(() => getRegistrySchools())
  const [pendingInst] = useState(() => getPendingReviews())
  const [newInstReqs] = useState(() => getNewInstitutionRequests())
  const [pendingSch] = useState(() => getPendingSchoolReviews())
  const [newSchReqs] = useState(() => getNewSchoolRequests())
  const [instHistory, setInstHistory] = useState(() => getStatusHistory())
  const [schHistory, setSchHistory] = useState(() => getSchoolStatusHistory())
  const [instSchedules, setInstSchedules] = useState(() => getSyncSchedules())
  const [schSchedules, setSchSchedules] = useState(() => getSchoolSyncSchedules())
  const [instLogs, setInstLogs] = useState(() => getImportLogs())
  const [schLogs, setSchLogs] = useState(() => getSchoolImportLogs())

  // Filters
  const [userQuery, setUserQuery] = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState('')
  const [collegeQuery, setCollegeQuery] = useState('')
  const [collegeState, setCollegeState] = useState('')
  const [collegeCat, setCollegeCat] = useState('')
  const [schoolQuery, setSchoolQuery] = useState('')
  const [schoolState, setSchoolState] = useState('')
  const [taxonomyTab, setTaxonomyTab] = useState('sectors')
  const [notice, setNotice] = useState('')

  const duplicates = useMemo(() => detectDuplicatesInRegistry(institutions), [institutions])

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase()
    return users.filter((u) => {
      if (userRoleFilter && u.role !== userRoleFilter) return false
      if (!q) return true
      return (
        (u.username || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.mobile || '').includes(q) ||
        (u.profile?.fullName || u.profile?.companyName || u.profile?.instituteName || '').toLowerCase().includes(q)
      )
    })
  }, [users, userQuery, userRoleFilter])

  const filteredColleges = useMemo(() => {
    const q = collegeQuery.trim().toLowerCase()
    return institutions.filter((i) => {
      if (collegeState && i.state !== collegeState) return false
      if (collegeCat && i.category !== collegeCat) return false
      if (!q) return true
      return (
        i.officialName.toLowerCase().includes(q) ||
        (i.aisheCode && i.aisheCode.toLowerCase().includes(q)) ||
        (i.affiliatedUniversityName && i.affiliatedUniversityName.toLowerCase().includes(q))
      )
    })
  }, [institutions, collegeQuery, collegeState, collegeCat])

  const filteredSchools = useMemo(() => {
    const q = schoolQuery.trim().toLowerCase()
    return schools.filter((s) => {
      if (schoolState && s.state !== schoolState) return false
      if (!q) return true
      return (
        s.officialName.toLowerCase().includes(q) ||
        (s.udiseCode && s.udiseCode.toLowerCase().includes(q)) ||
        (s.educationBoard && s.educationBoard.toLowerCase().includes(q))
      )
    })
  }, [schools, schoolQuery, schoolState])

  const combinedAudit = useMemo(() => {
    const a = instHistory.map((h) => ({ ...h, scope: 'College', target: h.institutionName }))
    const b = schHistory.map((h) => ({ ...h, scope: 'School', target: h.schoolName }))
    return [...a, ...b].sort((x, y) => String(y.changedAt).localeCompare(String(x.changedAt)))
  }, [instHistory, schHistory])

  const kpis = [
    { label: 'Registered Users', value: users.length, accent: 'text-blue-400' },
    { label: 'Govt-Affiliated Colleges', value: institutions.length, accent: 'text-emerald-400' },
    { label: 'Recognised Schools', value: schools.length, accent: 'text-cyan-400' },
    { label: 'Govt Universities Master', value: universities.length, accent: 'text-indigo-400' },
    { label: 'States & UTs Covered', value: ALL_STATES.length, accent: 'text-amber-400' },
    { label: 'Pending Reviews / Reqs', value: pendingInst.length + newInstReqs.length + pendingSch.length + newSchReqs.length, accent: 'text-rose-400' },
  ]

  const handleToggleUserStatus = (userId, nextStatus) => {
    const next = updateUserAccountStatus(userId, nextStatus)
    setUsers(next)
    setNotice(`User ${userId} status updated to ${nextStatus}.`)
  }

  const handleCollegeAffiliationChange = (instId, nextStatus) => {
    const next = institutions.map((inst) => {
      if (inst.id !== instId) return inst
      appendStatusHistory({
        institutionId: inst.id,
        institutionName: inst.officialName,
        fieldName: 'affiliationStatus',
        oldValue: inst.affiliationStatus,
        newValue: nextStatus,
        changedBy: 'admin:skillvistaar',
      })
      return { ...inst, affiliationStatus: nextStatus, lastVerificationDate: new Date().toISOString().slice(0, 10) }
    })
    setInstitutions(next)
    saveRegistryInstitutions(next)
    setInstHistory(getStatusHistory())
  }

  const handleSchoolRecognitionChange = (schoolId, nextStatus) => {
    const next = schools.map((sch) => {
      if (sch.id !== schoolId) return sch
      appendSchoolStatusHistory({
        schoolId: sch.id,
        schoolName: sch.officialName,
        fieldName: 'recognitionStatus',
        oldValue: sch.recognitionStatus,
        newValue: nextStatus,
        changedBy: 'admin:skillvistaar',
      })
      return { ...sch, recognitionStatus: nextStatus, lastVerifiedDate: new Date().toISOString().slice(0, 10) }
    })
    setSchools(next)
    saveRegistrySchools(next)
    setSchHistory(getSchoolStatusHistory())
  }

  const handleMergeDuplicate = (dup) => {
    const next = institutions.filter((i) => i.id !== dup.duplicate.id)
    setInstitutions(next)
    saveRegistryInstitutions(next)
    appendStatusHistory({
      institutionId: dup.primary.id,
      institutionName: dup.primary.officialName,
      fieldName: 'duplicate_merged',
      oldValue: dup.duplicate.officialName,
      newValue: `Merged into ${dup.primary.id}`,
      changedBy: 'admin:skillvistaar',
    })
    setInstHistory(getStatusHistory())
    setNotice(`Merged duplicate ${dup.duplicate.id} into ${dup.primary.id}.`)
  }

  const exportCsv = (filename, headers, rows) => {
    const csv = [
      headers.join(','),
      ...rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col">
      {/* Top Hardcore Command Bar */}
      <header className="h-14 border-b border-slate-800 bg-[#0b1120] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
            <Terminal className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold tracking-wider uppercase text-white flex items-center gap-2">
              <span>SkillVistaar Command Center</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono text-emerald-400">
                ROOT ACCESS
              </span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 hidden sm:block">
              @{adminUser?.username || 'skillvistaar'} · {adminUser?.email || 'skillvistaar@gmail.com'} · +91 {adminUser?.mobile || '9572182088'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackPortal}
            className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-300 transition-colors"
          >
            Public Portal
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 text-xs font-semibold text-rose-300 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Left Sidebar */}
        <aside className="w-full lg:w-64 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0b1120] p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeNav === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-5 sm:p-7 space-y-6 overflow-y-auto">
          {notice && (
            <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs text-blue-300 flex items-center justify-between">
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice('')} className="underline font-semibold">
                Dismiss
              </button>
            </div>
          )}

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {kpis.map((k) => (
              <div key={k.label} className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800">
                <div className="text-[11px] text-slate-400 font-medium">{k.label}</div>
                <div className={`mt-1.5 text-2xl font-bold font-mono ${k.accent}`}>{k.value}</div>
              </div>
            ))}
          </div>

          {/* 1. Command Overview */}
          {activeNav === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="p-5 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-3">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-400" />
                  <span>User Distribution by Persona</span>
                </h2>
                <div className="space-y-2.5">
                  {USER_TYPES.map((role) => {
                    const count = users.filter((u) => u.role === role.id).length
                    const pct = users.length ? Math.round((count / users.length) * 100) : 0
                    return (
                      <div key={role.id} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-300 font-medium">{role.name}</span>
                          <span className="font-mono text-slate-400">{count} ({pct}%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-3">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-400" />
                  <span>Platform Master Data Coverage</span>
                </h2>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-slate-400">Industry Sectors</div>
                    <div className="text-lg font-mono font-bold text-white mt-0.5">{INDUSTRY_SECTORS.length}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-slate-400">Occupation Groups</div>
                    <div className="text-lg font-mono font-bold text-white mt-0.5">{OCCUPATION_LIST.length}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-slate-400">College Categories</div>
                    <div className="text-lg font-mono font-bold text-white mt-0.5">{INSTITUTION_TAXONOMY.length}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-slate-400">School Categories</div>
                    <div className="text-lg font-mono font-bold text-white mt-0.5">{SCHOOL_TAXONOMY.length}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-slate-400">Education Boards</div>
                    <div className="text-lg font-mono font-bold text-white mt-0.5">{EDUCATION_BOARDS_MASTER.length}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-slate-400">Ministries / Depts</div>
                    <div className="text-lg font-mono font-bold text-white mt-0.5">{MINISTRIES_DEPARTMENTS.length}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. User & Account Control */}
          {activeNav === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    placeholder="Search users by @username, email, mobile, or name..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0f172a] border border-slate-800 text-xs text-white placeholder-slate-500"
                  />
                </div>
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#0f172a] border border-slate-800 text-xs text-slate-200"
                >
                  <option value="">All Roles</option>
                  {USER_TYPES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>

              <div className="rounded-2xl bg-[#0f172a] border border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400 bg-slate-900/50">
                    <tr>
                      <th className="px-4 py-3">Unified Username</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Email &amp; Mobile</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredUsers.length === 0 ? (
                      <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">No registered users yet.</td></tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr key={u.id}>
                          <td className="px-4 py-3 font-mono font-semibold text-blue-400">{u.username}</td>
                          <td className="px-4 py-3 text-slate-200">{u.roleName}</td>
                          <td className="px-4 py-3 text-slate-300">
                            <div>{u.email}</div>
                            <div className="text-[11px] text-slate-500">+91 {u.mobile}</div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              u.status === 'Suspended' ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                            }`}>
                              {u.status || 'Active'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleToggleUserStatus(u.id, u.status === 'Suspended' ? 'Active' : 'Suspended')}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium"
                            >
                              {u.status === 'Suspended' ? 'Activate' : 'Suspend'}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. College Registry */}
          {activeNav === 'colleges' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2 flex-1">
                  <input
                    type="text"
                    value={collegeQuery}
                    onChange={(e) => setCollegeQuery(e.target.value)}
                    placeholder="Search college, AISHE code, university..."
                    className="px-3 py-2 rounded-xl bg-[#0f172a] border border-slate-800 text-xs text-white min-w-[220px]"
                  />
                  <select value={collegeState} onChange={(e) => setCollegeState(e.target.value)} className="px-3 py-2 rounded-xl bg-[#0f172a] border border-slate-800 text-xs text-slate-200">
                    <option value="">All States / UTs</option>
                    {ALL_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <select value={collegeCat} onChange={(e) => setCollegeCat(e.target.value)} className="px-3 py-2 rounded-xl bg-[#0f172a] border border-slate-800 text-xs text-slate-200">
                    <option value="">All Categories</option>
                    {INSTITUTION_CATEGORIES_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      'skillvistaar_colleges.csv',
                      ['ID', 'Name', 'AISHE', 'University', 'State', 'Affiliation Status'],
                      filteredColleges.map((c) => [c.id, c.officialName, c.aisheCode, c.affiliatedUniversityName, c.state, c.affiliationStatus])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>

              {duplicates.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <GitMerge className="w-4 h-4" />
                    <span>{duplicates.length} Duplicate College Candidate(s) Detected</span>
                  </div>
                  {duplicates.map((d) => (
                    <div key={d.id} className="flex items-center justify-between text-xs text-amber-200">
                      <span>{d.duplicate.officialName} ({d.reason})</span>
                      <button type="button" onClick={() => handleMergeDuplicate(d)} className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-semibold">
                        Merge
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-2xl bg-[#0f172a] border border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400 bg-slate-900/50">
                    <tr>
                      <th className="px-4 py-3">Institution</th>
                      <th className="px-4 py-3">AISHE</th>
                      <th className="px-4 py-3">Affiliated Govt University</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Affiliation Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredColleges.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-white">{c.officialName}</div>
                          <div className="text-[10px] text-slate-400">{c.managementType} · {c.category}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-300">{c.aisheCode || '—'}</td>
                        <td className="px-4 py-3 text-slate-300">{c.affiliatedUniversityName}</td>
                        <td className="px-4 py-3 text-slate-400">{c.district}, {c.state}</td>
                        <td className="px-4 py-3">
                          <select
                            value={c.affiliationStatus}
                            onChange={(e) => handleCollegeAffiliationChange(c.id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
                          >
                            {AFFILIATION_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. School Registry */}
          {activeNav === 'schools' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2 flex-1">
                  <input
                    type="text"
                    value={schoolQuery}
                    onChange={(e) => setSchoolQuery(e.target.value)}
                    placeholder="Search school name, UDISE+ code, or board..."
                    className="px-3 py-2 rounded-xl bg-[#0f172a] border border-slate-800 text-xs text-white min-w-[220px]"
                  />
                  <select value={schoolState} onChange={(e) => setSchoolState(e.target.value)} className="px-3 py-2 rounded-xl bg-[#0f172a] border border-slate-800 text-xs text-slate-200">
                    <option value="">All States / UTs</option>
                    {ALL_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      'skillvistaar_schools.csv',
                      ['ID', 'Name', 'UDISE+', 'Board', 'State', 'Recognition Status'],
                      filteredSchools.map((s) => [s.id, s.officialName, s.udiseCode, s.educationBoard, s.state, s.recognitionStatus])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>

              <div className="rounded-2xl bg-[#0f172a] border border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400 bg-slate-900/50">
                    <tr>
                      <th className="px-4 py-3">School</th>
                      <th className="px-4 py-3">UDISE+</th>
                      <th className="px-4 py-3">Board &amp; Classes</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Recognition Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredSchools.map((s) => (
                      <tr key={s.id}>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-white">{s.officialName}</div>
                          <div className="text-[10px] text-slate-400">{s.managementType} · {s.category}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-300">{s.udiseCode || '—'}</td>
                        <td className="px-4 py-3 text-slate-300">
                          <div>{s.educationBoard || '—'}</div>
                          <div className="text-[10px] text-slate-500">{s.classesAvailable}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-400">{s.district}, {s.state}</td>
                        <td className="px-4 py-3">
                          <select
                            value={s.recognitionStatus}
                            onChange={(e) => handleSchoolRecognitionChange(s.id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
                          >
                            <option value="Verified">Verified</option>
                            <option value="Pending Verification">Pending Verification</option>
                            <option value="Suspended">Suspended</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. Master Data Explorer */}
          {activeNav === 'taxonomy' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {[
                  ['sectors', `Industry Sectors (${INDUSTRY_SECTORS.length})`],
                  ['occupations', `Occupations (${OCCUPATION_LIST.length} groups)`],
                  ['education', `Education & Qualifications`],
                  ['ministries', `Ministries (${MINISTRIES_DEPARTMENTS.length})`],
                  ['boards', `School Boards (${EDUCATION_BOARDS_MASTER.length})`],
                  ['states', `States & UTs (${ALL_STATES.length})`],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTaxonomyTab(id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      taxonomyTab === id ? 'bg-blue-600 text-white' : 'bg-[#0f172a] border border-slate-800 text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-[#0f172a] border border-slate-800 text-xs">
                {taxonomyTab === 'sectors' && (
                  <div className="flex flex-wrap gap-2">
                    {INDUSTRY_SECTORS.map((s) => (
                      <span key={s} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">{s}</span>
                    ))}
                  </div>
                )}
                {taxonomyTab === 'occupations' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {OCCUPATION_LIST.map((g) => (
                      <div key={g.group} className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                        <div className="font-bold text-blue-400 mb-2">{g.group}</div>
                        <ul className="space-y-1 text-slate-300">{g.items.map((i) => <li key={i}>• {i}</li>)}</ul>
                      </div>
                    ))}
                  </div>
                )}
                {taxonomyTab === 'education' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="font-bold text-blue-400 mb-2">Education Levels</div>
                      <ul className="space-y-1 text-slate-300">{EDUCATION_LEVELS.map((e) => <li key={e}>• {e}</li>)}</ul>
                    </div>
                    <div>
                      <div className="font-bold text-emerald-400 mb-2">Qualifications &amp; NSQF</div>
                      <ul className="space-y-1 text-slate-300">{QUALIFICATIONS.map((q) => <li key={q}>• {q}</li>)}</ul>
                    </div>
                  </div>
                )}
                {taxonomyTab === 'ministries' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {MINISTRIES_DEPARTMENTS.map((m) => (
                      <div key={m} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 flex items-center gap-2">
                        <Landmark className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{m}</span>
                      </div>
                    ))}
                  </div>
                )}
                {taxonomyTab === 'boards' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {EDUCATION_BOARDS_MASTER.map((b) => (
                      <div key={b.id} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex justify-between text-slate-200">
                        <span>{b.name}</span>
                        <span className="text-blue-400 font-mono">{b.scope}</span>
                      </div>
                    ))}
                  </div>
                )}
                {taxonomyTab === 'states' && (
                  <div className="flex flex-wrap gap-2">
                    {ALL_STATES.map((st) => (
                      <span key={st} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">{st}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. Sync & Official Sources */}
          {activeNav === 'sync' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-3">
                  <h3 className="text-sm font-bold text-white">College Registry Sync Schedules</h3>
                  {instSchedules.map((s) => (
                    <div key={s.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-semibold text-white">{s.frequency}</div>
                        <div className="text-slate-400">{s.scope}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const next = instSchedules.map((x) => (x.id === s.id ? { ...x, enabled: !x.enabled } : x))
                            setInstSchedules(next)
                            saveSyncSchedules(next)
                          }}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${s.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}
                        >
                          {s.enabled ? 'Enabled' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            appendImportLog({ source: `${s.frequency} College Sync`, frequency: s.frequency, recordsChecked: institutions.length, newDetected: 0, updated: 0, pendingReview: 0, status: 'Success' })
                            setInstLogs(getImportLogs())
                            setNotice(`${s.frequency} College Sync executed.`)
                          }}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold"
                        >
                          Run
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-3">
                  <h3 className="text-sm font-bold text-white">School Registry Sync Schedules</h3>
                  {schSchedules.map((s) => (
                    <div key={s.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-semibold text-white">{s.frequency}</div>
                        <div className="text-slate-400">{s.scope}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const next = schSchedules.map((x) => (x.id === s.id ? { ...x, enabled: !x.enabled } : x))
                            setSchSchedules(next)
                            saveSchoolSyncSchedules(next)
                          }}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${s.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}
                        >
                          {s.enabled ? 'Enabled' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            appendSchoolImportLog({ source: `${s.frequency} School Sync`, frequency: s.frequency, recordsChecked: schools.length, newDetected: 0, updated: 0, pendingReview: 0, status: 'Success' })
                            setSchLogs(getSchoolImportLogs())
                            setNotice(`${s.frequency} School Sync executed.`)
                          }}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold"
                        >
                          Run
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-2">
                <h3 className="text-sm font-bold text-white">Official Data Sources (AISHE, UGC, AICTE, UDISE+, CBSE, KVS, NVS)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[...OFFICIAL_DATA_SOURCES, ...SCHOOL_DATA_SOURCES].map((src) => (
                    <div key={`${src.id}-${src.name}`} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-slate-200 truncate">{src.name}</span>
                      {src.url && (
                        <a href={src.url} target="_blank" rel="noreferrer" className="text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 shrink-0">
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 7. Audit & Security Logs */}
          {activeNav === 'audit' && (
            <div className="p-5 rounded-2xl bg-[#0f172a] border border-slate-800 space-y-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Immutable Platform Audit &amp; Sync Logs</span>
              </h2>
              <div className="space-y-2 text-xs">
                {combinedAudit.length === 0 ? (
                  <p className="text-slate-500">No field modifications logged yet.</p>
                ) : (
                  combinedAudit.map((h) => (
                    <div key={h.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between gap-2">
                      <div>
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-blue-300 font-mono text-[10px] mr-2">{h.scope}</span>
                        <span className="font-semibold text-white">{h.target}</span> — {h.fieldName}: {h.oldValue || 'null'} → <span className="text-emerald-400 font-semibold">{h.newValue}</span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-500">{h.changedAt?.slice(0, 16).replace('T', ' ')}</span>
                    </div>
                  ))
                )}
                {[...instLogs, ...schLogs].slice(0, 8).map((l) => (
                  <div key={l.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex justify-between gap-2 text-slate-300">
                    <span><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 inline mr-1.5" />{l.source} ({l.frequency})</span>
                    <span className="font-mono text-[10px] text-slate-500">{l.executedAt?.slice(0, 16).replace('T', ' ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

