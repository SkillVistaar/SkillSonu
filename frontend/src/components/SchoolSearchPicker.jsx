import { useState, useMemo } from 'react'
import { CheckCircle2, PlusCircle, School, Search, ShieldAlert } from 'lucide-react'
import { ALL_STATES, getDistrictsForState } from '../data/territoryData'
import { SCHOOL_CATEGORIES_LIST, SCHOOL_MANAGEMENT_TYPES } from '../data/schoolTaxonomy'
import {
  getEducationBoardsMaster,
  getRegistrySchools,
  submitNewSchoolRequest,
} from '../utils/schoolRegistryStore'

export default function SchoolSearchPicker({ selectedSchool, onSelectSchool, requesterEmail }) {
  const [query, setQuery] = useState('')
  const [stateFilter, setStateFilter] = useState('')
  const [districtFilter, setDistrictFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [boardFilter, setBoardFilter] = useState('')
  const [showRequestForm, setShowRequestForm] = useState(false)
  const [requestSubmitted, setRequestSubmitted] = useState(null)

  const [reqForm, setReqForm] = useState({
    requestedName: '',
    udiseCode: '',
    educationBoard: '',
    recognitionAuthority: '',
    managementType: '',
    state: '',
    district: '',
  })

  const schools = useMemo(() => getRegistrySchools(), [])
  const boards = useMemo(() => getEducationBoardsMaster(), [])
  const districts = useMemo(() => getDistrictsForState(stateFilter), [stateFilter])
  const reqDistricts = useMemo(() => getDistrictsForState(reqForm.state), [reqForm.state])

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    return schools
      .filter((sch) => {
        if (stateFilter && sch.state !== stateFilter) return false
        if (districtFilter && sch.district !== districtFilter) return false
        if (categoryFilter && sch.category !== categoryFilter) return false
        if (boardFilter && sch.educationBoard !== boardFilter) return false
        if (!q) return true
        return (
          sch.officialName.toLowerCase().includes(q) ||
          (sch.commonName && sch.commonName.toLowerCase().includes(q)) ||
          (sch.udiseCode && sch.udiseCode.toLowerCase().includes(q)) ||
          (sch.educationBoard && sch.educationBoard.toLowerCase().includes(q))
        )
      })
      .slice(0, 8)
  }, [schools, query, stateFilter, districtFilter, categoryFilter, boardFilter])

  const handleRequestSubmit = (e) => {
    e.preventDefault()
    if (!reqForm.requestedName.trim()) return
    const saved = submitNewSchoolRequest({
      ...reqForm,
      requesterEmail: requesterEmail || null,
    })
    setRequestSubmitted(saved)
    setShowRequestForm(false)
    onSelectSchool({
      id: saved.id,
      officialName: saved.requestedName,
      udiseCode: saved.udiseCode || '',
      educationBoard: saved.educationBoard || '',
      state: saved.state || '',
      district: saved.district || '',
      recordStatus: saved.status,
      isNewRequest: true,
    })
  }

  return (
    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-700">
          <School className="w-3.5 h-3.5 text-blue-600" />
          <span>Search Unified India School Master Database</span>
        </div>
        <button
          type="button"
          onClick={() => setShowRequestForm((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>{showRequestForm ? 'Back to Search' : 'Not Listed? Request School'}</span>
        </button>
      </div>

      {selectedSchool && (
        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-blue-950 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{selectedSchool.officialName}</span>
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white border border-blue-200 text-[10px] font-semibold text-blue-700">
              {selectedSchool.recordStatus || 'Listed'}
            </span>
          </div>
          <p className="text-blue-800">
            UDISE+: <span className="font-mono font-semibold">{selectedSchool.udiseCode || 'Pending'}</span> · Board: <span className="font-semibold">{selectedSchool.educationBoard || 'Pending'}</span>
          </p>
          <p className="text-[11px] text-amber-800 flex items-center gap-1 pt-0.5">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Master listing does not automatically verify your SkillVistaar account.</span>
          </p>
        </div>
      )}

      {requestSubmitted && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          New school request <span className="font-mono font-semibold">{requestSubmitted.id}</span> submitted ({requestSubmitted.status}).
        </div>
      )}

      {!showRequestForm ? (
        <>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by official school name, UDISE+ code, or board..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <select
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value)
                setDistrictFilter('')
              }}
              className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800"
            >
              <option value="">All States / UTs</option>
              {ALL_STATES.map((st) => <option key={st} value={st}>{st}</option>)}
            </select>

            <select
              value={districtFilter}
              disabled={!stateFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 disabled:bg-slate-100"
            >
              <option value="">All Districts</option>
              {districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800"
            >
              <option value="">All School Categories</option>
              {SCHOOL_CATEGORIES_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>

            <select
              value={boardFilter}
              onChange={(e) => setBoardFilter(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800"
            >
              <option value="">All Education Boards</option>
              {boards.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
            </select>
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
            {matches.length === 0 ? (
              <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-500 text-center">
                No matching recognised school found. Click <strong>Not Listed? Request School</strong> above.
              </div>
            ) : (
              matches.map((sch) => {
                const isSelected = selectedSchool?.id === sch.id
                return (
                  <button
                    key={sch.id}
                    type="button"
                    onClick={() => onSelectSchool(sch)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                        : 'bg-white border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">{sch.officialName}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                        UDISE: {sch.udiseCode || 'N/A'}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-600 flex flex-wrap gap-x-2 gap-y-0.5">
                      <span>{sch.managementType}</span>
                      <span>·</span>
                      <span>{sch.classesAvailable}</span>
                      <span>·</span>
                      <span>{sch.district}, {sch.state}</span>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </>
      ) : (
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5">
          <p className="text-xs font-semibold text-slate-800">
            Request New Recognised School Listing
          </p>
          <input
            type="text"
            value={reqForm.requestedName}
            onChange={(e) => setReqForm({ ...reqForm, requestedName: e.target.value })}
            placeholder="Official School Name *"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={reqForm.udiseCode}
              onChange={(e) => setReqForm({ ...reqForm, udiseCode: e.target.value })}
              placeholder="UDISE+ Code (11-digit, if available)"
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <input
              type="text"
              value={reqForm.recognitionAuthority}
              onChange={(e) => setReqForm({ ...reqForm, recognitionAuthority: e.target.value })}
              placeholder="Govt Recognition Authority (e.g. State DoE / MoE)"
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={reqForm.educationBoard}
              onChange={(e) => setReqForm({ ...reqForm, educationBoard: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            >
              <option value="">Education Board</option>
              {boards.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
            </select>
            <select
              value={reqForm.state}
              onChange={(e) => setReqForm({ ...reqForm, state: e.target.value, district: '' })}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            >
              <option value="">Select State / UT</option>
              {ALL_STATES.map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
            <select
              value={reqForm.district}
              disabled={!reqForm.state}
              onChange={(e) => setReqForm({ ...reqForm, district: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white disabled:bg-slate-100"
            >
              <option value="">Select District</option>
              {reqDistricts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <select
            value={reqForm.managementType}
            onChange={(e) => setReqForm({ ...reqForm, managementType: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="">Select Management Type</option>
            {SCHOOL_MANAGEMENT_TYPES.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <button
            type="button"
            onClick={handleRequestSubmit}
            className="w-full py-2 rounded-lg bg-[#0b132b] hover:bg-[#152042] text-white text-xs font-semibold"
          >
            Submit School Listing Request for Verification
          </button>
        </div>
      )}
    </div>
  )
}

