import { useState, useMemo } from 'react'
import { Building, CheckCircle2, PlusCircle, Search, ShieldAlert } from 'lucide-react'
import { ALL_STATES, getDistrictsForState } from '../data/territoryData'
import { INSTITUTION_CATEGORIES_LIST, INSTITUTION_MANAGEMENT_TYPES } from '../data/institutionTaxonomy'
import {
  getRegistryInstitutions,
  getRegistryUniversities,
  submitNewInstitutionRequest,
} from '../utils/institutionRegistryStore'

export default function InstitutionSearchPicker({ selectedInstitution, onSelectInstitution, requesterEmail }) {
  const [query, setQuery] = useState('')
  const [stateFilter, setStateFilter] = useState('')
  const [districtFilter, setDistrictFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [showRequestForm, setShowRequestForm] = useState(false)
  const [requestSubmitted, setRequestSubmitted] = useState(null)

  const [reqForm, setReqForm] = useState({
    requestedName: '',
    categoryName: '',
    managementType: '',
    affiliatedUniversityName: '',
    state: '',
    district: '',
    city: '',
    aisheCode: '',
  })

  const institutions = useMemo(() => getRegistryInstitutions(), [])
  const universities = useMemo(() => getRegistryUniversities(), [])
  const districts = useMemo(() => getDistrictsForState(stateFilter), [stateFilter])
  const reqDistricts = useMemo(() => getDistrictsForState(reqForm.state), [reqForm.state])

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    return institutions
      .filter((inst) => {
        if (stateFilter && inst.state !== stateFilter) return false
        if (districtFilter && inst.district !== districtFilter) return false
        if (categoryFilter && inst.category !== categoryFilter) return false
        if (!q) return true
        return (
          inst.officialName.toLowerCase().includes(q) ||
          (inst.commonName && inst.commonName.toLowerCase().includes(q)) ||
          (inst.aisheCode && inst.aisheCode.toLowerCase().includes(q)) ||
          (inst.affiliatedUniversityName && inst.affiliatedUniversityName.toLowerCase().includes(q))
        )
      })
      .slice(0, 8)
  }, [institutions, query, stateFilter, districtFilter, categoryFilter])

  const handleRequestSubmit = (e) => {
    e.preventDefault()
    if (!reqForm.requestedName.trim()) return
    const saved = submitNewInstitutionRequest({
      ...reqForm,
      requesterEmail: requesterEmail || null,
    })
    setRequestSubmitted(saved)
    setShowRequestForm(false)
    onSelectInstitution({
      id: saved.id,
      officialName: saved.requestedName,
      category: saved.categoryName || '',
      managementType: saved.managementType || '',
      affiliatedUniversityName: saved.affiliatedUniversityName || '',
      aisheCode: saved.aisheCode || '',
      state: saved.state || '',
      district: saved.district || '',
      recordStatus: saved.status,
      affiliationStatus: 'Pending Verification',
      isNewRequest: true,
    })
  }

  return (
    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-700">
          <Building className="w-3.5 h-3.5 text-blue-600" />
          <span>Search Unified Institution Master Database</span>
        </div>
        <button
          type="button"
          onClick={() => setShowRequestForm((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>{showRequestForm ? 'Back to Search' : 'Not Listed? Request New'}</span>
        </button>
      </div>

      {selectedInstitution && (
        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-blue-950 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{selectedInstitution.officialName}</span>
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white border border-blue-200 text-[10px] font-semibold text-blue-700">
              {selectedInstitution.recordStatus || 'Listed'}
            </span>
          </div>
          <p className="text-blue-800">
            Affiliated University: <span className="font-semibold">{selectedInstitution.affiliatedUniversityName || 'Pending Review'}</span>
          </p>
          <p className="text-[11px] text-amber-800 flex items-center gap-1 pt-0.5">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Note: Master listing does not grant SkillVistaar verification. Documents will be reviewed.</span>
          </p>
        </div>
      )}

      {requestSubmitted && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          New institution request <span className="font-mono font-semibold">{requestSubmitted.id}</span> submitted ({requestSubmitted.status}).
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
              placeholder="Search by college name, AISHE code, or affiliating university..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value)
                setDistrictFilter('')
              }}
              className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800"
            >
              <option value="">All States / UTs</option>
              {ALL_STATES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>

            <select
              value={districtFilter}
              disabled={!stateFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 disabled:bg-slate-100"
            >
              <option value="">All Districts</option>
              {districts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800"
            >
              <option value="">All Categories</option>
              {INSTITUTION_CATEGORIES_LIST.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
            {matches.length === 0 ? (
              <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-500 text-center">
                No matching government-affiliated institution found. Click <strong>Not Listed? Request New</strong> above.
              </div>
            ) : (
              matches.map((inst) => {
                const isSelected = selectedInstitution?.id === inst.id
                return (
                  <button
                    key={inst.id}
                    type="button"
                    onClick={() => onSelectInstitution(inst)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                        : 'bg-white border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {inst.officialName}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                        {inst.aisheCode || inst.id}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-600 flex flex-wrap gap-x-2 gap-y-0.5">
                      <span>{inst.managementType}</span>
                      <span>·</span>
                      <span>{inst.affiliatedUniversityName}</span>
                      <span>·</span>
                      <span>{inst.district}, {inst.state}</span>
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
            Request New Government-Affiliated Institution Record
          </p>
          <input
            type="text"
            value={reqForm.requestedName}
            onChange={(e) => setReqForm({ ...reqForm, requestedName: e.target.value })}
            placeholder="Official Institution Name *"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={reqForm.affiliatedUniversityName}
              onChange={(e) => setReqForm({ ...reqForm, affiliatedUniversityName: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            >
              <option value="">Select Affiliating Government University *</option>
              {universities.map((u) => (
                <option key={u.universityId} value={u.universityName}>{u.universityName}</option>
              ))}
              <option value="Other / Pending University Check">Other (Send to Pending Review)</option>
            </select>
            <select
              value={reqForm.categoryName}
              onChange={(e) => setReqForm({ ...reqForm, categoryName: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            >
              <option value="">Select Category</option>
              {INSTITUTION_CATEGORIES_LIST.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={reqForm.managementType}
              onChange={(e) => setReqForm({ ...reqForm, managementType: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            >
              <option value="">Management Type</option>
              {INSTITUTION_MANAGEMENT_TYPES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select
              value={reqForm.state}
              onChange={(e) => setReqForm({ ...reqForm, state: e.target.value, district: '' })}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            >
              <option value="">Select State / UT</option>
              {ALL_STATES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
            <select
              value={reqForm.district}
              disabled={!reqForm.state}
              onChange={(e) => setReqForm({ ...reqForm, district: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white disabled:bg-slate-100"
            >
              <option value="">Select District</option>
              {reqDistricts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleRequestSubmit}
            className="w-full py-2 rounded-lg bg-[#0b132b] hover:bg-[#152042] text-white text-xs font-semibold"
          >
            Submit Institution Request for Admin Review
          </button>
        </div>
      )}
    </div>
  )
}

