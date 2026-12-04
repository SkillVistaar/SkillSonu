import { COLLEGES_DIRECTORY, GOVERNMENT_UNIVERSITIES_MASTER } from '../data/collegesDirectory'
import { SYNC_SCHEDULES, checkUniversityEligibility } from '../data/institutionTaxonomy'

const KEYS = {
  institutions: 'sv_registry_institutions',
  universities: 'sv_registry_universities',
  requests: 'sv_registry_new_requests',
  pending: 'sv_registry_pending_reviews',
  history: 'sv_registry_status_history',
  schedules: 'sv_registry_sync_schedules',
  imports: 'sv_registry_import_logs',
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors
  }
}

export function getRegistryInstitutions() {
  return readJson(KEYS.institutions, COLLEGES_DIRECTORY)
}

export function saveRegistryInstitutions(list) {
  writeJson(KEYS.institutions, list)
}

export function getRegistryUniversities() {
  return readJson(KEYS.universities, GOVERNMENT_UNIVERSITIES_MASTER)
}

export function saveRegistryUniversities(list) {
  writeJson(KEYS.universities, list)
}

export function getNewInstitutionRequests() {
  return readJson(KEYS.requests, [])
}

export function submitNewInstitutionRequest(req) {
  const universities = getRegistryUniversities()
  const matchedUni = universities.find(
    (u) => u.universityName.toLowerCase() === (req.affiliatedUniversityName || '').toLowerCase()
  )
  const eligibility = checkUniversityEligibility(matchedUni)

  const entry = {
    id: `REQ-${Date.now()}`,
    ...req,
    eligibleUniversity: eligibility.eligible,
    eligibilityNote: eligibility.reason,
    status: eligibility.eligible ? 'Registration Requested' : 'Pending Review',
    createdAt: new Date().toISOString(),
  }

  const existing = getNewInstitutionRequests()
  writeJson(KEYS.requests, [entry, ...existing])

  if (!eligibility.eligible) {
    const pending = getPendingReviews()
    writeJson(KEYS.pending, [
      {
        id: `PEND-${Date.now()}`,
        proposedName: req.requestedName,
        aisheCode: req.aisheCode || null,
        state: req.state || null,
        district: req.district || null,
        affiliatedUniversityName: req.affiliatedUniversityName || null,
        reason: eligibility.reason,
        source: 'Institute Signup Request',
        reviewStatus: 'Pending Review',
        createdAt: new Date().toISOString(),
      },
      ...pending,
    ])
  }

  return entry
}

export function getPendingReviews() {
  return readJson(KEYS.pending, [])
}

export function savePendingReviews(list) {
  writeJson(KEYS.pending, list)
}

export function getStatusHistory() {
  return readJson(KEYS.history, [])
}

export function appendStatusHistory(entry) {
  const list = getStatusHistory()
  writeJson(KEYS.history, [
    { id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, changedAt: new Date().toISOString(), ...entry },
    ...list,
  ])
}

export function getSyncSchedules() {
  return readJson(KEYS.schedules, SYNC_SCHEDULES)
}

export function saveSyncSchedules(list) {
  writeJson(KEYS.schedules, list)
}

export function getImportLogs() {
  return readJson(KEYS.imports, [
    {
      id: 'IMP-INIT',
      source: 'AISHE / UGC / AICTE / NMC / DGT Seed',
      frequency: 'Initial Sync',
      recordsChecked: COLLEGES_DIRECTORY.length,
      newDetected: COLLEGES_DIRECTORY.length,
      updated: 0,
      pendingReview: 0,
      status: 'Success',
      executedAt: '2026-12-01T06:00:00Z',
    },
  ])
}

export function appendImportLog(log) {
  const logs = getImportLogs()
  writeJson(KEYS.imports, [
    { id: `IMP-${Date.now()}`, executedAt: new Date().toISOString(), ...log },
    ...logs,
  ])
}

export function detectDuplicatesInRegistry(institutions) {
  const groups = []
  const seenByAishe = new Map()
  const seenByName = new Map()

  for (const inst of institutions) {
    if (inst.aisheCode) {
      const code = inst.aisheCode.trim().toUpperCase()
      if (seenByAishe.has(code)) {
        groups.push({
          id: `DUP-AISHE-${code}-${inst.id}`,
          reason: `Matching AISHE Code (${code})`,
          primary: seenByAishe.get(code),
          duplicate: inst,
        })
      } else {
        seenByAishe.set(code, inst)
      }
    }

    const norm = inst.officialName.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
    if (seenByName.has(norm)) {
      const first = seenByName.get(norm)
      if (first.id !== inst.id) {
        groups.push({
          id: `DUP-NAME-${inst.id}`,
          reason: 'Normalized Name Match',
          primary: first,
          duplicate: inst,
        })
      }
    } else {
      seenByName.set(norm, inst)
    }
  }
  return groups
}

