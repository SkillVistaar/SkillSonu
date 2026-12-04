import { SCHOOLS_DIRECTORY } from '../data/schoolsDirectory'
import {
  EDUCATION_BOARDS_MASTER,
  SCHOOL_SYNC_SCHEDULES,
  checkSchoolRecognitionEligibility,
} from '../data/schoolTaxonomy'

const KEYS = {
  schools: 'sv_school_registry_list',
  boards: 'sv_school_boards_master',
  requests: 'sv_school_new_requests',
  pending: 'sv_school_pending_reviews',
  history: 'sv_school_status_history',
  schedules: 'sv_school_sync_schedules',
  imports: 'sv_school_import_logs',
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

export function getRegistrySchools() {
  return readJson(KEYS.schools, SCHOOLS_DIRECTORY)
}

export function saveRegistrySchools(list) {
  writeJson(KEYS.schools, list)
}

export function getEducationBoardsMaster() {
  return readJson(KEYS.boards, EDUCATION_BOARDS_MASTER)
}

export function saveEducationBoardsMaster(list) {
  writeJson(KEYS.boards, list)
}

export function getNewSchoolRequests() {
  return readJson(KEYS.requests, [])
}

export function submitNewSchoolRequest(req) {
  const elig = checkSchoolRecognitionEligibility({
    schoolName: req.requestedName,
    recognitionAuthority: req.recognitionAuthority,
    udiseCode: req.udiseCode,
  })

  const entry = {
    id: `SCH-REQ-${Date.now()}`,
    ...req,
    eligibleRecognition: elig.eligible,
    eligibilityNote: elig.reason,
    status: elig.eligible ? 'Registration Requested' : 'Pending Review',
    createdAt: new Date().toISOString(),
  }

  writeJson(KEYS.requests, [entry, ...getNewSchoolRequests()])

  if (!elig.eligible) {
    writeJson(KEYS.pending, [
      {
        id: `SCH-PEND-${Date.now()}`,
        proposedName: req.requestedName,
        udiseCode: req.udiseCode || null,
        recognitionAuthority: req.recognitionAuthority || null,
        state: req.state || null,
        district: req.district || null,
        reason: elig.reason,
        source: 'School Signup Request',
        reviewStatus: 'Pending Review',
        createdAt: new Date().toISOString(),
      },
      ...getPendingSchoolReviews(),
    ])
  }

  return entry
}

export function getPendingSchoolReviews() {
  return readJson(KEYS.pending, [])
}

export function savePendingSchoolReviews(list) {
  writeJson(KEYS.pending, list)
}

export function getSchoolStatusHistory() {
  return readJson(KEYS.history, [])
}

export function appendSchoolStatusHistory(entry) {
  writeJson(KEYS.history, [
    { id: `SCH-AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, changedAt: new Date().toISOString(), ...entry },
    ...getSchoolStatusHistory(),
  ])
}

export function getSchoolSyncSchedules() {
  return readJson(KEYS.schedules, SCHOOL_SYNC_SCHEDULES)
}

export function saveSchoolSyncSchedules(list) {
  writeJson(KEYS.schedules, list)
}

export function getSchoolImportLogs() {
  return readJson(KEYS.imports, [
    {
      id: 'SCH-IMP-INIT',
      source: 'UDISE+ / KVS / NVS / CBSE / State Education Seed',
      frequency: 'Initial Sync',
      recordsChecked: SCHOOLS_DIRECTORY.length,
      newDetected: SCHOOLS_DIRECTORY.length,
      updated: 0,
      pendingReview: 0,
      status: 'Success',
      executedAt: '2026-12-01T06:00:00Z',
    },
  ])
}

export function appendSchoolImportLog(log) {
  writeJson(KEYS.imports, [
    { id: `SCH-IMP-${Date.now()}`, executedAt: new Date().toISOString(), ...log },
    ...getSchoolImportLogs(),
  ])
}

export function detectSchoolDuplicates(schools) {
  const groups = []
  const byUdise = new Map()
  const byName = new Map()

  for (const sch of schools) {
    if (sch.udiseCode) {
      const code = sch.udiseCode.trim()
      if (byUdise.has(code)) {
        groups.push({
          id: `DUP-UDISE-${code}-${sch.id}`,
          reason: `Matching UDISE+ Code (${code})`,
          primary: byUdise.get(code),
          duplicate: sch,
        })
      } else {
        byUdise.set(code, sch)
      }
    }
    const norm = sch.officialName.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
    if (byName.has(norm)) {
      const first = byName.get(norm)
      if (first.id !== sch.id) {
        groups.push({
          id: `DUP-SCH-NAME-${sch.id}`,
          reason: 'Normalized School Name Match',
          primary: first,
          duplicate: sch,
        })
      }
    } else {
      byName.set(norm, sch)
    }
  }
  return groups
}

