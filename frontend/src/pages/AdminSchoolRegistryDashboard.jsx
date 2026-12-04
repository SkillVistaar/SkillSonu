import { useState, useMemo } from 'react'
import {
  Download,
  ExternalLink,
  GitMerge,
  History,
  Plus,
  RefreshCw,
  School,
  Search,
  Upload,
} from 'lucide-react'
import { ALL_STATES, getDistrictsForState } from '../data/territoryData'
import {
  SCHOOL_CATEGORIES_LIST,
  SCHOOL_DATA_SOURCES,
  SCHOOL_EDUCATION_LEVELS,
  SCHOOL_MANAGEMENT_TYPES,
  SCHOOL_TAXONOMY,
  checkSchoolRecognitionEligibility,
} from '../data/schoolTaxonomy'
import {
  appendSchoolImportLog,
  appendSchoolStatusHistory,
  detectSchoolDuplicates,
  getEducationBoardsMaster,
  getNewSchoolRequests,
  getPendingSchoolReviews,
  getRegistrySchools,
  getSchoolImportLogs,
  getSchoolStatusHistory,
  getSchoolSyncSchedules,
  savePendingSchoolReviews,
  saveRegistrySchools,
  saveSchoolSyncSchedules,
} from '../utils/schoolRegistryStore'

const TABS = [
  { id: 'all', label: 'All Schools' },
  { id: 'govt', label: 'Government Schools' },
  { id: 'private', label: 'Private Recognised' },
  { id: 'aided', label: 'Government-Aided' },
  { id: 'categories', label: 'School Categories' },
  { id: 'boards', label: 'Education Boards' },
  { id: 'recognition', label: 'School Recognition' },
  { id: 'pending', label: 'Pending / Newly Detected' },
  { id: 'inactive', label: 'Inactive & Closed' },
  { id: 'duplicates', label: 'Duplicate Records' },
  { id: 'sync', label: 'Data Synchronisation' },
  { id: 'imports', label: 'Data Import History' },
  { id: 'sources', label: 'Source Management' },
  { id: 'state-stats', label: 'State-Wise Stats' },
  { id: 'district-stats', label: 'District-Wise Stats' },
]

export default function AdminSchoolRegistryDashboard() {
  const [activeTab, setActiveTab] = useState('all')
  const [schools, setSchools] = useState(() => getRegistrySchools())
  const [boards] = useState(() => getEducationBoardsMaster())
  const [pendingReviews, setPendingReviews] = useState(() => getPendingSchoolReviews())
  const [newRequests] = useState(() => getNewSchoolRequests())
  const [statusHistory, setStatusHistory] = useState(() => getSchoolStatusHistory())
  const [schedules, setSchedules] = useState(() => getSchoolSyncSchedules())
  const [importLogs, setImportLogs] = useState(() => getSchoolImportLogs())

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [stateFilter, setStateFilter] = useState('')
  const [districtFilter, setDistrictFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [boardFilter, setBoardFilter] = useState('')
  const [notice, setNotice] = useState('')

  // Add School Drawer
  const [showAdd, setShowAdd] = useState(false)
  const [newSchool, setNewSchool] = useState({
    officialName: '',
    udiseCode: '',
    recognitionAuthority: '',
    educationBoard: '',
    category: '',
    managementType: '',
    classesAvailable: 'Class 1 – 10',
    state: '',
    district: '',
  })

  const districts = useMemo(() => getDistrictsForState(stateFilter), [stateFilter])
  const addDistricts = useMemo(() => getDistrictsForState(newSchool.state), [newSchool.state])
  const duplicates = useMemo(() => detectSchoolDuplicates(schools), [schools])

  const filteredSchools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return schools.filter((s) => {
      if (activeTab === 'govt' && s.govtPrivateClassification !== 'Government') return false
      if (activeTab === 'private' && s.govtPrivateClassification !== 'Private Recognised') return false
      if (activeTab === 'aided' && s.govtPrivateClassification !== 'Government-Aided') return false
      if (activeTab === 'inactive' && !['Inactive', 'Closed'].includes(s.operationalStatus)) return false
      if (stateFilter && s.state !== stateFilter) return false
      if (districtFilter && s.district !== districtFilter) return false
      if (categoryFilter && s.category !== categoryFilter) return false
      if (boardFilter && s.educationBoard !== boardFilter) return false
      if (!q) return true
      return (
        s.officialName.toLowerCase().includes(q) ||
        (s.udiseCode && s.udiseCode.toLowerCase().includes(q)) ||
        (s.educationBoard && s.educationBoard.toLowerCase().includes(q))
      )
    })
  }, [schools, activeTab, searchQuery, stateFilter, districtFilter, categoryFilter, boardFilter])

  const stats = useMemo(() => {
    const hasLevel = (lvl) => schools.filter((s) => s.educationLevels?.includes(lvl)).length
    return [
      { label: 'Total Schools', value: schools.length },
      { label: 'Government Schools', value: schools.filter((s) => s.govtPrivateClassification === 'Government').length },
      { label: 'Government-Aided', value: schools.filter((s) => s.govtPrivateClassification === 'Government-Aided').length },
      { label: 'Private Recognised', value: schools.filter((s) => s.govtPrivateClassification === 'Private Recognised').length },
      { label: 'Primary Schools', value: hasLevel('Primary') },
      { label: 'Middle / Upper Primary', value: hasLevel('Upper Primary') },
      { label: 'Secondary Schools', value: hasLevel('Secondary') },
      { label: 'Senior Secondary', value: hasLevel('Senior Secondary') },
      { label: 'Residential Schools', value: schools.filter((s) => s.dayBoardingStatus?.includes('Residential')).length },
      { label: 'Special Education', value: schools.filter((s) => s.category === 'Special Education Schools').length },
      { label: 'Pending / Requests', value: pendingReviews.length + newRequests.length },
      { label: 'Inactive / Closed', value: schools.filter((s) => ['Inactive', 'Closed'].includes(s.operationalStatus)).length },
    ]
  }, [schools, pendingReviews, newRequests])

  const stateCounts = useMemo(() => {
    const map = {}
    for (const s of schools) {
      const k = s.state || 'Unspecified'
      map[k] = (map[k] || 0) + 1
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [schools])

  const districtCounts = useMemo(() => {
    const map = {}
    for (const s of schools) {
      const k = `${s.district || 'Unspecified'}, ${s.state || 'Unspecified'}`
      map[k] = (map[k] || 0) + 1
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [schools])

  const handleAddSchool = (e) => {
    e.preventDefault()
    if (!newSchool.officialName.trim()) return

    const elig = checkSchoolRecognitionEligibility({
      schoolName: newSchool.officialName,
      recognitionAuthority: newSchool.recognitionAuthority,
      udiseCode: newSchool.udiseCode,
    })

    if (!elig.eligible) {
      const nextPend = [
        {
          id: `SCH-PEND-${Date.now()}`,
          proposedName: newSchool.officialName.trim(),
          udiseCode: newSchool.udiseCode.trim() || null,
          recognitionAuthority: newSchool.recognitionAuthority.trim() || null,
          state: newSchool.state || null,
          district: newSchool.district || null,
          reason: elig.reason,
          source: 'Manual Admin Entry',
          reviewStatus: 'Pending Review',
          createdAt: new Date().toISOString(),
        },
        ...pendingReviews,
      ]
      setPendingReviews(nextPend)
      savePendingSchoolReviews(nextPend)
      setNotice(`Routed to Pending Review: ${elig.reason}`)
      setShowAdd(false)
      return
    }

    const mgmt = newSchool.managementType || 'State Government'
    const govtPrivate = mgmt.includes('Aided')
      ? 'Government-Aided'
      : mgmt.startsWith('Private') || mgmt.includes('Minority')
      ? 'Private Recognised'
      : 'Government'

    const entry = {
      id: `SV-SCH-${Date.now().toString().slice(-4)}`,
      officialName: newSchool.officialName.trim(),
      category: newSchool.category || 'Secondary Schools',
      managementType: mgmt,
      govtPrivateClassification: govtPrivate,
      educationLevels: ['Primary', 'Secondary'],
      classesAvailable: newSchool.classesAvailable || 'Class 1 – 10',
      educationBoard: newSchool.educationBoard || null,
      udiseCode: newSchool.udiseCode.trim() || null,
      recognitionAuthority: newSchool.recognitionAuthority.trim() || null,
      recognitionStatus: 'Pending Verification',
      state: newSchool.state || null,
      district: newSchool.district || null,
      operationalStatus: 'Active',
      recordStatus: 'Listed',
      lastUpdatedDate: new Date().toISOString().slice(0, 10),
      dataSource: 'Manual Admin Entry',
    }

    const updated = [entry, ...schools]
    setSchools(updated)
    saveRegistrySchools(updated)
    appendSchoolStatusHistory({
      schoolId: entry.id,
      schoolName: entry.officialName,
      fieldName: 'record_created',
      oldValue: null,
      newValue: 'Listed',
    })
    setStatusHistory(getSchoolStatusHistory())
    setShowAdd(false)
    setNewSchool({ officialName: '', udiseCode: '', recognitionAuthority: '', educationBoard: '', category: '', managementType: '', classesAvailable: 'Class 1 – 10', state: '', district: '' })
  }

  const handleUpdateRecognition = (id, status) => {
    const updated = schools.map((s) => {
      if (s.id !== id) return s
      appendSchoolStatusHistory({
        schoolId: s.id,
        schoolName: s.officialName,
        fieldName: 'recognitionStatus',
        oldValue: s.recognitionStatus,
        newValue: status,
      })
      return { ...s, recognitionStatus: status, lastVerifiedDate: new Date().toISOString().slice(0, 10) }
    })
    setSchools(updated)
    saveRegistrySchools(updated)
    setStatusHistory(getSchoolStatusHistory())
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
      const nextSchools = [...schools]
      const nextPend = [...pendingReviews]

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim())
        const row = {}
        headers.forEach((h, idx) => { row[h] = cols[idx] || '' })
        const name = row.official_name || row['school name'] || row.name
        if (!name) continue
        const udise = row.udise_code || row['udise+ code'] || ''
        const auth = row.recognition_authority || row['recognition authority'] || ''
        const elig = checkSchoolRecognitionEligibility({ schoolName: name, recognitionAuthority: auth, udiseCode: udise })

        if (!elig.eligible) {
          nextPend.unshift({
            id: `SCH-PEND-${Date.now()}-${i}`,
            proposedName: name,
            udiseCode: udise || null,
            recognitionAuthority: auth || null,
            reason: elig.reason,
            source: `CSV: ${file.name}`,
            reviewStatus: 'Pending Review',
            createdAt: new Date().toISOString(),
          })
          pendingCount++
        } else {
          nextSchools.unshift({
            id: `SV-SCH-${Date.now().toString().slice(-4)}-${i}`,
            officialName: name,
            category: row.category || 'Secondary Schools',
            managementType: row.management_type || 'State Government',
            govtPrivateClassification: 'Government',
            educationLevels: ['Primary', 'Secondary'],
            classesAvailable: row.classes_available || 'Class 1 – 10',
            educationBoard: row.education_board || null,
            udiseCode: udise || null,
            recognitionAuthority: auth || null,
            recognitionStatus: 'Pending Verification',
            state: row.state || null,
            district: row.district || null,
            operationalStatus: 'Active',
            recordStatus: 'Listed',
            lastUpdatedDate: new Date().toISOString().slice(0, 10),
            dataSource: `CSV: ${file.name}`,
          })
          inserted++
        }
      }

      setSchools(nextSchools)
      saveRegistrySchools(nextSchools)
      setPendingReviews(nextPend)
      savePendingSchoolReviews(nextPend)
      appendSchoolImportLog({
        source: file.name,
        frequency: 'CSV Upload',
        recordsChecked: lines.length - 1,
        newDetected: inserted,
        updated: 0,
        pendingReview: pendingCount,
        status: 'Success',
      })
      setImportLogs(getSchoolImportLogs())
      setNotice(`CSV processed: ${inserted} schools added, ${pendingCount} routed to Pending Review.`)
    }
    reader.readAsText(file)
  }

  const handleExportCsv = () => {
    const headers = ['ID', 'Official Name', 'UDISE+ Code', 'Category', 'Management', 'Board', 'Recognition Status', 'State', 'District']
    const rows = filteredSchools.map((s) =>
      [s.id, s.officialName, s.udiseCode || '', s.category, s.managementType, s.educationBoard || '', s.recognitionStatus, s.state || '', s.district || '']
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    )
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'skillvistaar_unified_schools.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-6xl mx-auto w-full px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-semibold text-blue-700">
            <School className="w-3 h-3" />
            <span>UNIFIED SCHOOL REGISTRY</span>
          </span>
          <h1 className="mt-1.5 text-2xl font-bold text-slate-900">
            India School Master Database
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Recognised Central, State, Local Body, Aided, Private, Residential &amp; Special Education schools across all 28 States &amp; 8 UTs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAdd((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b132b] hover:bg-[#152042] text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add School</span>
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

      {notice && (
        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="font-semibold underline">Dismiss</button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {stats.map((st) => (
          <div key={st.label} className="p-3 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-[11px] font-medium text-slate-500">{st.label}</div>
            <div className="mt-1 text-lg font-bold text-slate-900 font-mono">{st.value}</div>
          </div>
        ))}
      </div>

      {/* Add School Drawer */}
      {showAdd && (
        <form onSubmit={handleAddSchool} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Add Recognised School</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" value={newSchool.officialName} onChange={(e) => setNewSchool({ ...newSchool, officialName: e.target.value })} placeholder="Official School Name *" className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
            <input type="text" value={newSchool.udiseCode} onChange={(e) => setNewSchool({ ...newSchool, udiseCode: e.target.value })} placeholder="UDISE+ Code (11-digit)" className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
            <input type="text" value={newSchool.recognitionAuthority} onChange={(e) => setNewSchool({ ...newSchool, recognitionAuthority: e.target.value })} placeholder="Recognition Authority (State DoE / MoE)" className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
            <select value={newSchool.category} onChange={(e) => setNewSchool({ ...newSchool, category: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="">School Category</option>
              {SCHOOL_CATEGORIES_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={newSchool.managementType} onChange={(e) => setNewSchool({ ...newSchool, managementType: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="">Management Type</option>
              {SCHOOL_MANAGEMENT_TYPES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <select value={newSchool.educationBoard} onChange={(e) => setNewSchool({ ...newSchool, educationBoard: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="">Education Board</option>
              {boards.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
            </select>
            <select value={newSchool.state} onChange={(e) => setNewSchool({ ...newSchool, state: e.target.value, district: '' })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="">State / UT</option>
              {ALL_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={newSchool.district} disabled={!newSchool.state} onChange={(e) => setNewSchool({ ...newSchool, district: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white disabled:bg-slate-100">
              <option value="">District</option>
              {addDistricts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
              Save School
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
              activeTab === t.id ? 'bg-[#0b132b] text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* School List Tabs (all, govt, private, aided, inactive) */}
      {['all', 'govt', 'private', 'aided', 'inactive'].includes(activeTab) && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 grid grid-cols-1 sm:grid-cols-5 gap-2.5">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search school name, UDISE+ code, or board..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs" />
            </div>
            <select value={stateFilter} onChange={(e) => { setStateFilter(e.target.value); setDistrictFilter('') }} className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="">All States / UTs</option>
              {ALL_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={districtFilter} disabled={!stateFilter} onChange={(e) => setDistrictFilter(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white disabled:bg-slate-100">
              <option value="">All Districts</option>
              {districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={boardFilter} onChange={(e) => setBoardFilter(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="">All Education Boards</option>
              {boards.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
            </select>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">School</th>
                  <th className="px-4 py-3 font-semibold">UDISE+</th>
                  <th className="px-4 py-3 font-semibold">Category &amp; Management</th>
                  <th className="px-4 py-3 font-semibold">Board &amp; Classes</th>
                  <th className="px-4 py-3 font-semibold">Location</th>
                  <th className="px-4 py-3 font-semibold">Recognition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSchools.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No schools match the current filter.</td></tr>
                ) : (
                  filteredSchools.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <div>{s.officialName}</div>
                        <div className="text-[10px] font-mono text-slate-400">{s.id} · {s.govtPrivateClassification}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-600">{s.udiseCode || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="text-slate-800">{s.category}</div>
                        <div className="text-[11px] text-slate-500">{s.managementType}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-slate-800">{s.educationBoard || '—'}</div>
                        <div className="text-[11px] text-slate-500">{s.classesAvailable}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{s.district || '—'}, {s.state || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          s.recognitionStatus === 'Verified' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {s.recognitionStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SCHOOL_TAXONOMY.map((cat) => (
            <div key={cat.code} className="p-4 rounded-2xl bg-white border border-slate-200">
              <div className="text-xs font-bold text-slate-900">{cat.code}. {cat.category}</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {cat.subcategories.map((sub) => (
                  <span key={sub} className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] text-slate-700">{sub}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'boards' && (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {boards.map((b) => (
            <div key={b.id} className="p-3.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900">{b.name}</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-semibold">{b.scope}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'recognition' && (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {schools.map((s) => (
            <div key={s.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-slate-900">{s.officialName}</div>
                <div className="text-slate-600">Authority: {s.recognitionAuthority || '—'} · Board: {s.educationBoard || '—'}</div>
              </div>
              <select value={s.recognitionStatus} onChange={(e) => handleUpdateRecognition(s.id, e.target.value)} className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white font-medium">
                <option value="Verified">Verified</option>
                <option value="Pending Verification">Pending Verification</option>
                <option value="Suspended">Suspended</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'pending' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Pending Recognition Review ({pendingReviews.length})</h3>
            {pendingReviews.length === 0 ? <p className="text-xs text-slate-500">No pending school reviews.</p> : pendingReviews.map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs">
                <div className="font-semibold text-amber-950">{p.proposedName}</div>
                <div className="text-amber-800">{p.reason} · Source: {p.source}</div>
              </div>
            ))}
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">New School Listing Requests ({newRequests.length})</h3>
            {newRequests.length === 0 ? <p className="text-xs text-slate-500">No new school requests yet.</p> : newRequests.map((r) => (
              <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between">
                <span><strong>{r.requestedName}</strong> ({r.district}, {r.state})</span>
                <span className="font-mono text-blue-700">{r.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'duplicates' && (
        <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <GitMerge className="w-4 h-4 text-blue-600" />
            <span>Detected School Duplicates ({duplicates.length})</span>
          </div>
          {duplicates.length === 0 ? <p className="text-xs text-slate-500">No duplicate UDISE+ codes or normalized school names detected.</p> : duplicates.map((d) => (
            <div key={d.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs">
              {d.duplicate.officialName} ({d.reason})
            </div>
          ))}
        </div>
      )}

      {activeTab === 'sync' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {schedules.map((sch) => (
            <div key={sch.id} className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">{sch.frequency} Sync</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = schedules.map((x) => (x.id === sch.id ? { ...x, enabled: !x.enabled } : x))
                    setSchedules(next)
                    saveSchoolSyncSchedules(next)
                  }}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${sch.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}
                >
                  {sch.enabled ? 'Enabled' : 'Paused'}
                </button>
              </div>
              <p className="text-xs text-slate-600">{sch.scope}</p>
              <button
                type="button"
                onClick={() => {
                  appendSchoolImportLog({ source: `${sch.frequency} School Directory Sync`, frequency: sch.frequency, recordsChecked: schools.length, newDetected: 0, updated: 0, pendingReview: 0, status: 'Success' })
                  setImportLogs(getSchoolImportLogs())
                  setNotice(`${sch.frequency} school synchronization completed.`)
                }}
                className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Run {sch.frequency} Sync Now</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'imports' && (
        <div className="space-y-4">
          <label className="flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-slate-300 bg-white hover:border-blue-400 cursor-pointer text-xs font-semibold text-slate-700">
            <Upload className="w-4 h-4 text-blue-600" />
            <span>Import Official School CSV (columns: official_name, udise_code, recognition_authority, education_board, state, district)</span>
            <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
          </label>
          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {importLogs.map((l) => (
              <div key={l.id} className="p-3.5 text-xs flex justify-between">
                <span><strong>{l.source}</strong> · Checked: {l.recordsChecked} · Added: {l.newDetected} · Pending: {l.pendingReview}</span>
                <span className="text-emerald-700 font-semibold">{l.status}</span>
              </div>
            ))}
          </div>
          {statusHistory.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900"><History className="w-3.5 h-3.5 text-blue-600" /><span>Audit History</span></div>
              {statusHistory.map((h) => (
                <div key={h.id} className="text-xs text-slate-700">{h.schoolName} — {h.fieldName}: {h.oldValue || 'null'} → <strong>{h.newValue}</strong></div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'sources' && (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {SCHOOL_DATA_SOURCES.map((src) => (
            <div key={src.id} className="p-4 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-slate-900">{src.name}</div>
                <div className="text-slate-500">Cadence: {src.cadence} · {src.availability}</div>
              </div>
              {src.url && (
                <a href={src.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold">
                  <span>Official Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'state-stats' && (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {stateCounts.map(([st, cnt]) => (
            <div key={st} className="p-3.5 flex justify-between text-xs">
              <span className="font-semibold text-slate-900">{st}</span>
              <span className="font-mono font-bold text-blue-700">{cnt}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'district-stats' && (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {districtCounts.map(([dist, cnt]) => (
            <div key={dist} className="p-3.5 flex justify-between text-xs">
              <span className="font-semibold text-slate-900">{dist}</span>
              <span className="font-mono font-bold text-blue-700">{cnt}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

