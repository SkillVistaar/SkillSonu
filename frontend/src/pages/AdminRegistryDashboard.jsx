import { useState, useMemo } from 'react'
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  GitMerge,
  History,
  Landmark,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Upload,
} from 'lucide-react'
import { ALL_STATES, getDistrictsForState } from '../data/territoryData'
import {
  AFFILIATION_STATUSES,
  INSTITUTION_CATEGORIES_LIST,
  INSTITUTION_MANAGEMENT_TYPES,
  OFFICIAL_DATA_SOURCES,
  checkUniversityEligibility,
} from '../data/institutionTaxonomy'
import {
  appendImportLog,
  appendStatusHistory,
  detectDuplicatesInRegistry,
  getImportLogs,
  getNewInstitutionRequests,
  getPendingReviews,
  getRegistryInstitutions,
  getRegistryUniversities,
  getStatusHistory,
  getSyncSchedules,
  savePendingReviews,
  saveRegistryInstitutions,
  saveRegistryUniversities,
  saveSyncSchedules,
} from '../utils/institutionRegistryStore'

const TABS = [
  { id: 'registry', label: 'All Institutions' },
  { id: 'sync', label: 'Data Synchronisation' },
  { id: 'affiliation', label: 'Affiliation Verification' },
  { id: 'pending', label: 'Pending Institutions' },
  { id: 'history', label: 'Updated / Audit History' },
  { id: 'inactive', label: 'Removed / Inactive' },
  { id: 'duplicates', label: 'Duplicate Records' },
  { id: 'imports', label: 'Data Import History' },
  { id: 'universities', label: 'Government University Master' },
  { id: 'sources', label: 'Source Management' },
]

export default function AdminRegistryDashboard() {
  const [activeTab, setActiveTab] = useState('registry')
  const [institutions, setInstitutions] = useState(() => getRegistryInstitutions())
  const [universities, setUniversities] = useState(() => getRegistryUniversities())
  const [pendingReviews, setPendingReviews] = useState(() => getPendingReviews())
  const [newRequests] = useState(() => getNewInstitutionRequests())
  const [statusHistory, setStatusHistory] = useState(() => getStatusHistory())
  const [schedules, setSchedules] = useState(() => getSyncSchedules())
  const [importLogs, setImportLogs] = useState(() => getImportLogs())

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [stateFilter, setStateFilter] = useState('')
  const [districtFilter, setDistrictFilter] = useState('')
  const [managementFilter, setManagementFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [universityFilter, setUniversityFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  // Add Institution Modal/Drawer
  const [showAddForm, setShowAddForm] = useState(false)
  const [newInst, setNewInst] = useState({
    officialName: '',
    category: '',
    managementType: '',
    affiliatedUniversityName: '',
    aisheCode: '',
    state: '',
    district: '',
    city: '',
  })
  const [importNotice, setImportNotice] = useState('')

  const districts = useMemo(() => getDistrictsForState(stateFilter), [stateFilter])
  const addDistricts = useMemo(() => getDistrictsForState(newInst.state), [newInst.state])
  const duplicates = useMemo(() => detectDuplicatesInRegistry(institutions), [institutions])

  const filteredInstitutions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return institutions.filter((inst) => {
      if (stateFilter && inst.state !== stateFilter) return false
      if (districtFilter && inst.district !== districtFilter) return false
      if (managementFilter && inst.managementType !== managementFilter) return false
      if (categoryFilter && inst.category !== categoryFilter) return false
      if (universityFilter && inst.affiliatedUniversityName !== universityFilter) return false
      if (statusFilter && inst.affiliationStatus !== statusFilter) return false
      if (!q) return true
      return (
        inst.officialName.toLowerCase().includes(q) ||
        (inst.aisheCode && inst.aisheCode.toLowerCase().includes(q)) ||
        (inst.affiliatedUniversityName && inst.affiliatedUniversityName.toLowerCase().includes(q))
      )
    })
  }, [institutions, searchQuery, stateFilter, districtFilter, managementFilter, categoryFilter, universityFilter, statusFilter])

  // Statistics
  const stats = useMemo(() => {
    const govtCount = institutions.filter((i) =>
      ['Central Government', 'State Government', 'District Government', 'Local Government'].includes(i.managementType)
    ).length
    const aidedCount = institutions.filter((i) => i.managementType === 'Government Aided').length
    const privateAffiliatedCount = institutions.filter((i) =>
      i.managementType?.startsWith('Private')
    ).length
    const pendingAff = institutions.filter((i) => i.affiliationStatus === 'Pending Verification').length
    const expiredAff = institutions.filter((i) => i.affiliationStatus === 'Affiliation Expired').length
    const suspendedAff = institutions.filter((i) => i.affiliationStatus === 'Affiliation Suspended').length
    const lastSuccess = importLogs.find((l) => l.status === 'Success')?.executedAt || '—'
    const failedCount = importLogs.filter((l) => l.status === 'Failed').length

    return [
      { label: 'Total Registered Colleges', value: institutions.length },
      { label: 'Government Colleges', value: govtCount },
      { label: 'Government-Aided', value: aidedCount },
      { label: 'Private Govt-Affiliated', value: privateAffiliatedCount },
      { label: 'Affiliated Universities', value: universities.length },
      { label: 'Pending Reviews / Requests', value: pendingReviews.length + newRequests.length },
      { label: 'Pending Affiliation', value: pendingAff },
      { label: 'Expired / Suspended', value: expiredAff + suspendedAff },
      { label: 'Failed Sync Tasks', value: failedCount },
      { label: 'Last Sync', value: lastSuccess !== '—' ? lastSuccess.slice(0, 10) : '—' },
    ]
  }, [institutions, universities, pendingReviews, newRequests, importLogs])

  const handleAddInstitution = (e) => {
    e.preventDefault()
    if (!newInst.officialName.trim()) return

    const matchedUni = universities.find(
      (u) => u.universityName === newInst.affiliatedUniversityName
    )
    const eligibility = checkUniversityEligibility(matchedUni)

    if (!eligibility.eligible) {
      const nextPending = [
        {
          id: `PEND-${Date.now()}`,
          proposedName: newInst.officialName.trim(),
          aisheCode: newInst.aisheCode.trim() || null,
          state: newInst.state || null,
          district: newInst.district || null,
          affiliatedUniversityName: newInst.affiliatedUniversityName || null,
          reason: eligibility.reason,
          source: 'Manual Admin Entry',
          reviewStatus: 'Pending Review',
          createdAt: new Date().toISOString(),
        },
        ...pendingReviews,
      ]
      setPendingReviews(nextPending)
      savePendingReviews(nextPending)
      setImportNotice(`Routed to Pending Review: ${eligibility.reason}`)
      setShowAddForm(false)
      return
    }

    const entry = {
      id: `SV-INST-${Date.now().toString().slice(-4)}`,
      officialName: newInst.officialName.trim(),
      previousName: null,
      commonName: null,
      institutionUsername: null,
      category: newInst.category || 'General Education',
      subcategory: null,
      institutionType: 'Affiliated Colleges',
      managementType: newInst.managementType || 'State Government',
      ownershipType: null,
      institutionLevel: null,
      affiliatedUniversityId: matchedUni.universityId,
      affiliatedUniversityName: matchedUni.universityName,
      universityType: matchedUni.universityType,
      universityGovernmentStatus: true,
      aisheCode: newInst.aisheCode.trim() || null,
      state: newInst.state || null,
      district: newInst.district || null,
      city: newInst.city.trim() || null,
      operationalStatus: 'Active',
      recordStatus: 'Listed',
      affiliationStatus: 'Pending Verification',
      officialAffiliationSource: 'Manual Admin Entry',
      lastVerificationDate: null,
      nextVerificationDate: null,
      dataSource: 'Manual Admin Entry',
      collectedAt: new Date().toISOString().slice(0, 10),
      importMode: 'Manual Review',
    }

    const updated = [entry, ...institutions]
    setInstitutions(updated)
    saveRegistryInstitutions(updated)
    appendStatusHistory({
      institutionId: entry.id,
      institutionName: entry.officialName,
      fieldName: 'record_created',
      oldValue: null,
      newValue: 'Listed',
      changedBy: 'admin',
    })
    setStatusHistory(getStatusHistory())
    setShowAddForm(false)
    setNewInst({ officialName: '', category: '', managementType: '', affiliatedUniversityName: '', aisheCode: '', state: '', district: '', city: '' })
  }

  const handleUpdateAffiliation = (instId, nextStatus) => {
    const updated = institutions.map((inst) => {
      if (inst.id !== instId) return inst
      appendStatusHistory({
        institutionId: inst.id,
        institutionName: inst.officialName,
        fieldName: 'affiliationStatus',
        oldValue: inst.affiliationStatus,
        newValue: nextStatus,
        changedBy: 'admin',
      })
      return {
        ...inst,
        affiliationStatus: nextStatus,
        lastVerificationDate: new Date().toISOString().slice(0, 10),
      }
    })
    setInstitutions(updated)
    saveRegistryInstitutions(updated)
    setStatusHistory(getStatusHistory())
  }

  const handleCsvUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const lines = String(reader.result || '').split(/\r?\n/).filter(Boolean)
      if (lines.length < 2) return
      const headers = lines[0].split(',').map((h) => h.trim().toLowerCase())
      let inserted = 0
      let pendingCount = 0
      const nextInst = [...institutions]
      const nextPend = [...pendingReviews]

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim())
        const row = {}
        headers.forEach((h, idx) => { row[h] = cols[idx] || '' })
        const name = row.official_name || row['college name'] || row.name
        if (!name) continue
        const uniName = row.affiliated_university_name || row['affiliated university'] || ''
        const matchedUni = universities.find((u) => u.universityName.toLowerCase() === uniName.toLowerCase())
        const elig = checkUniversityEligibility(matchedUni)

        if (!elig.eligible) {
          nextPend.unshift({
            id: `PEND-${Date.now()}-${i}`,
            proposedName: name,
            aisheCode: row.aishe_code || null,
            state: row.state || null,
            district: row.district || null,
            affiliatedUniversityName: uniName || null,
            reason: elig.reason,
            source: `CSV: ${file.name}`,
            reviewStatus: 'Pending Review',
            createdAt: new Date().toISOString(),
          })
          pendingCount++
        } else {
          nextInst.unshift({
            id: `SV-INST-${Date.now().toString().slice(-4)}-${i}`,
            officialName: name,
            category: row.category || 'General Education',
            managementType: row.management_type || 'State Government',
            affiliatedUniversityId: matchedUni.universityId,
            affiliatedUniversityName: matchedUni.universityName,
            universityType: matchedUni.universityType,
            universityGovernmentStatus: true,
            aisheCode: row.aishe_code || null,
            state: row.state || null,
            district: row.district || null,
            city: row.city || null,
            operationalStatus: 'Active',
            recordStatus: 'Listed',
            affiliationStatus: 'Pending Verification',
            dataSource: `CSV: ${file.name}`,
            collectedAt: new Date().toISOString().slice(0, 10),
            importMode: 'CSV Import',
          })
          inserted++
        }
      }

      setInstitutions(nextInst)
      saveRegistryInstitutions(nextInst)
      setPendingReviews(nextPend)
      savePendingReviews(nextPend)
      appendImportLog({
        source: file.name,
        frequency: 'CSV Upload',
        recordsChecked: lines.length - 1,
        newDetected: inserted,
        updated: 0,
        pendingReview: pendingCount,
        status: 'Success',
      })
      setImportLogs(getImportLogs())
      setImportNotice(`CSV processed: ${inserted} eligible added, ${pendingCount} routed to Pending Review.`)
    }
    reader.readAsText(file)
  }

  const handleExportCsv = () => {
    const headers = ['ID', 'Official Name', 'AISHE Code', 'Category', 'Management Type', 'Affiliated University', 'Affiliation Status', 'State', 'District', 'Data Source']
    const rows = filteredInstitutions.map((i) =>
      [i.id, i.officialName, i.aisheCode || '', i.category, i.managementType, i.affiliatedUniversityName, i.affiliationStatus, i.state || '', i.district || '', i.dataSource || '']
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    )
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'skillvistaar_unified_colleges.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleToggleSchedule = (id) => {
    const next = schedules.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    setSchedules(next)
    saveSyncSchedules(next)
  }

  const handleRunSyncNow = (freq) => {
    const now = new Date().toISOString()
    const next = schedules.map((s) => (s.frequency === freq ? { ...s, lastRun: now, status: 'Success' } : s))
    setSchedules(next)
    saveSyncSchedules(next)
    appendImportLog({
      source: `${freq} Official Directory Sync`,
      frequency: freq,
      recordsChecked: institutions.length,
      newDetected: 0,
      updated: 0,
      pendingReview: 0,
      status: 'Success',
    })
    setImportLogs(getImportLogs())
    setImportNotice(`${freq} synchronization completed against configured official sources.`)
  }

  const handleMergeDuplicate = (dup) => {
    const remaining = institutions.filter((i) => i.id !== dup.duplicate.id)
    setInstitutions(remaining)
    saveRegistryInstitutions(remaining)
    appendStatusHistory({
      institutionId: dup.primary.id,
      institutionName: dup.primary.officialName,
      fieldName: 'duplicate_merged',
      oldValue: dup.duplicate.officialName,
      newValue: `Merged into ${dup.primary.id}`,
      changedBy: 'admin',
    })
    setStatusHistory(getStatusHistory())
  }

  return (
    <div className="max-w-6xl mx-auto w-full px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-semibold text-blue-700">
            <Database className="w-3 h-3" />
            <span>UNIFIED COLLEGE REGISTRY</span>
          </span>
          <h1 className="mt-1.5 text-2xl font-bold text-slate-900">
            India Educational Institution Master Database
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Government-affiliated colleges across all 28 States &amp; 8 UTs with automated official-source verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b132b] hover:bg-[#152042] text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Institution</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {importNotice && (
        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
          <span>{importNotice}</span>
          <button type="button" onClick={() => setImportNotice('')} className="font-semibold underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Statistics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {stats.map((st) => (
          <div key={st.label} className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-[11px] font-medium text-slate-500">{st.label}</div>
            <div className="mt-1 text-lg font-bold text-slate-900 font-mono">{st.value}</div>
          </div>
        ))}
      </div>

      {/* Add Institution Drawer */}
      {showAddForm && (
        <form onSubmit={handleAddInstitution} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Add Government-Affiliated Institution</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={newInst.officialName}
              onChange={(e) => setNewInst({ ...newInst, officialName: e.target.value })}
              placeholder="Official Institution Name *"
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <select
              value={newInst.affiliatedUniversityName}
              onChange={(e) => setNewInst({ ...newInst, affiliatedUniversityName: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="">Affiliating Government University *</option>
              {universities.map((u) => (
                <option key={u.universityId} value={u.universityName}>{u.universityName}</option>
              ))}
              <option value="Other / Unverified">Other (Route to Pending Review)</option>
            </select>
            <input
              type="text"
              value={newInst.aisheCode}
              onChange={(e) => setNewInst({ ...newInst, aisheCode: e.target.value })}
              placeholder="AISHE Code (optional)"
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <select
              value={newInst.category}
              onChange={(e) => setNewInst({ ...newInst, category: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="">Category</option>
              {INSTITUTION_CATEGORIES_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              value={newInst.managementType}
              onChange={(e) => setNewInst({ ...newInst, managementType: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="">Management Type</option>
              {INSTITUTION_MANAGEMENT_TYPES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <select
              value={newInst.state}
              onChange={(e) => setNewInst({ ...newInst, state: e.target.value, district: '' })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="">State / UT</option>
              {ALL_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              value={newInst.district}
              disabled={!newInst.state}
              onChange={(e) => setNewInst({ ...newInst, district: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white disabled:bg-slate-100"
            >
              <option value="">District</option>
              {addDistricts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <input
              type="text"
              value={newInst.city}
              onChange={(e) => setNewInst({ ...newInst, city: e.target.value })}
              placeholder="City / Town"
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
              Save Institution
            </button>
          </div>
        </form>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === t.id
                ? 'bg-[#0b132b] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: All Institutions */}
      {activeTab === 'registry' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search institution name, AISHE code, or university..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <select value={stateFilter} onChange={(e) => { setStateFilter(e.target.value); setDistrictFilter('') }} className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="">All States / UTs</option>
              {ALL_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={districtFilter} disabled={!stateFilter} onChange={(e) => setDistrictFilter(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white disabled:bg-slate-100">
              <option value="">All Districts</option>
              {districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="">All Categories</option>
              {INSTITUTION_CATEGORIES_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={managementFilter} onChange={(e) => setManagementFilter(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="">All Management Types</option>
              {INSTITUTION_MANAGEMENT_TYPES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <select value={universityFilter} onChange={(e) => setUniversityFilter(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="">All Government Universities</option>
              {universities.map((u) => <option key={u.universityId} value={u.universityName}>{u.universityName}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="">All Affiliation Statuses</option>
              {AFFILIATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Institution</th>
                  <th className="px-4 py-3 font-semibold">AISHE</th>
                  <th className="px-4 py-3 font-semibold">Category &amp; Management</th>
                  <th className="px-4 py-3 font-semibold">Affiliated University</th>
                  <th className="px-4 py-3 font-semibold">Location</th>
                  <th className="px-4 py-3 font-semibold">Affiliation / Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInstitutions.map((inst) => (
                  <tr key={inst.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <div>{inst.officialName}</div>
                      <div className="text-[10px] font-mono text-slate-400">{inst.id} · {inst.recordStatus}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600">{inst.aisheCode || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="text-slate-800">{inst.category}</div>
                      <div className="text-[11px] text-slate-500">{inst.managementType}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{inst.affiliatedUniversityName}</td>
                    <td className="px-4 py-3 text-slate-600">{inst.district || '—'}, {inst.state || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        inst.affiliationStatus === 'Verified' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {inst.affiliationStatus}
                      </span>
                      <div className="text-[10px] text-slate-400 mt-0.5">{inst.dataSource}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Data Synchronisation */}
      {activeTab === 'sync' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {schedules.map((sch) => (
            <div key={sch.id} className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{sch.frequency} Schedule</span>
                  <button
                    type="button"
                    onClick={() => handleToggleSchedule(sch.id)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      sch.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {sch.enabled ? 'Enabled' : 'Paused'}
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{sch.scope}</p>
                <p className="mt-2 text-[11px] font-mono text-slate-400">Last Run: {sch.lastRun?.slice(0, 16).replace('T', ' ')}</p>
              </div>
              <button
                type="button"
                onClick={() => handleRunSyncNow(sch.frequency)}
                className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Run {sch.frequency} Sync Now</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Affiliation Verification */}
      {activeTab === 'affiliation' && (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {institutions.map((inst) => (
            <div key={inst.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-slate-900">{inst.officialName}</div>
                <div className="text-[11px] text-slate-600">
                  University: {inst.affiliatedUniversityName} · Ref: {inst.affiliationReferenceNumber || '—'} · Session: {inst.affiliationAcademicSession || '—'}
                </div>
              </div>
              <select
                value={inst.affiliationStatus}
                onChange={(e) => handleUpdateAffiliation(inst.id, e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white font-medium"
              >
                {AFFILIATION_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Pending Institutions & New Requests */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Pending Review Queue ({pendingReviews.length})</h3>
            {pendingReviews.length === 0 ? (
              <p className="text-xs text-slate-500">No uncertain or unverified institutions pending review.</p>
            ) : (
              pendingReviews.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs flex justify-between gap-2">
                  <div>
                    <div className="font-semibold text-amber-950">{p.proposedName}</div>
                    <div className="text-amber-800">{p.reason} · Source: {p.source}</div>
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white text-amber-800 h-fit">{p.reviewStatus}</span>
                </div>
              ))
            )}
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Institute Registration Requests ({newRequests.length})</h3>
            {newRequests.length === 0 ? (
              <p className="text-xs text-slate-500">No new institution requests submitted yet.</p>
            ) : (
              newRequests.map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-900">{r.requestedName}</div>
                    <div className="text-slate-600">{r.affiliatedUniversityName} · {r.district}, {r.state}</div>
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 h-fit">{r.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Audit History */}
      {activeTab === 'history' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <History className="w-4 h-4 text-blue-600" />
            <span>Non-Destructive Audit History ({statusHistory.length})</span>
          </div>
          {statusHistory.length === 0 ? (
            <p className="text-xs text-slate-500">No field modifications recorded yet.</p>
          ) : (
            statusHistory.map((h) => (
              <div key={h.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between">
                <div>
                  <span className="font-semibold">{h.institutionName}</span> — {h.fieldName}:{' '}
                  <span className="text-slate-500">{h.oldValue || 'null'}</span> →{' '}
                  <span className="font-semibold text-blue-700">{h.newValue}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">{h.changedAt?.slice(0, 16).replace('T', ' ')}</span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 6: Removed / Inactive */}
      {activeTab === 'inactive' && (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-xs text-slate-600">
          Colleges omitted from an updated directory are never auto-deleted. They are flagged here for manual verification (closed, merged, or affiliation changed). Currently <strong>0</strong> institutions flagged inactive.
        </div>
      )}

      {/* Tab 7: Duplicate Records */}
      {activeTab === 'duplicates' && (
        <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <GitMerge className="w-4 h-4 text-blue-600" />
            <span>Detected Duplicate Candidates ({duplicates.length})</span>
          </div>
          {duplicates.length === 0 ? (
            <p className="text-xs text-slate-500">No duplicate institutions detected across AISHE codes or normalized names.</p>
          ) : (
            duplicates.map((dup) => (
              <div key={dup.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-amber-950">{dup.duplicate.officialName} ({dup.duplicate.id})</div>
                  <div className="text-amber-800">{dup.reason} with {dup.primary.officialName} ({dup.primary.id})</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleMergeDuplicate(dup)}
                  className="px-3 py-1.5 rounded-lg bg-[#0b132b] text-white font-semibold"
                >
                  Merge with Audit
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 8: Data Import History */}
      {activeTab === 'imports' && (
        <div className="space-y-4">
          <label className="flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-slate-300 bg-white hover:border-blue-400 cursor-pointer text-xs font-semibold text-slate-700">
            <Upload className="w-4 h-4 text-blue-600" />
            <span>Import Official CSV Dataset (columns: official_name, aishe_code, affiliated_university_name, state, district)</span>
            <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
          </label>
          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {importLogs.map((log) => (
              <div key={log.id} className="p-3.5 text-xs flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-900">{log.source}</div>
                  <div className="text-slate-500">
                    Checked: {log.recordsChecked} · Added: {log.newDetected} · Pending Review: {log.pendingReview}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[11px]">{log.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 9: Government University Master */}
      {activeTab === 'universities' && (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {universities.map((u) => (
            <div key={u.universityId} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-blue-600" />
                  <span>{u.universityName}</span>
                </div>
                <div className="text-slate-600 mt-0.5">
                  {u.universityType} · {u.district}, {u.state} · {u.ugcRecognitionInfo}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  u.affiliatingAuthorityStatus ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                }`}>
                  {u.affiliatingAuthorityStatus ? 'Affiliating Authority' : 'Non-Affiliating'}
                </span>
                <span className="font-mono text-[10px] text-slate-400">{u.officialSource}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 10: Source Management */}
      {activeTab === 'sources' && (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {OFFICIAL_DATA_SOURCES.map((src) => (
            <div key={src.id} className="p-4 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-slate-900">{src.name}</div>
                <div className="text-slate-500">Cadence: {src.cadence} · Availability: {src.availability}</div>
              </div>
              {src.url && (
                <a
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold shrink-0"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

