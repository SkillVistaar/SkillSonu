const VAULT_STORAGE_KEY = 'sv_unified_vault_v1'

export const VAULT_CATEGORIES = [
  'Identity & KYC',
  'Academic & Qualification',
  'Skill & NSQF Certificate',
  'Employment & Enterprise',
  'Affiliation & Accreditation',
  'Government Authorization',
  'Experience & Service Record',
  'Other Official Document',
]

export const VAULT_STATUSES = [
  'Pending Verification',
  'Under Review',
  'Verified',
  'Needs Resubmission',
  'Rejected',
]

export const VERIFIER_TARGETS = [
  { id: 'any', label: 'Any Authorized Verifier / Admin' },
  { id: 'admin', label: 'SkillVistaar Admin' },
  { id: 'government', label: 'Government Authority' },
  { id: 'institute', label: 'Institute / University' },
  { id: 'employer', label: 'Employer / HR' },
]

function readVault() {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeVault(items) {
  try {
    localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('sv_vault_changed'))
  }
}

function getOwnerDisplayName(user) {
  const p = user?.profile || {}
  return (
    p.fullName ||
    p.companyName ||
    p.instituteName ||
    p.nodalOfficerName ||
    user?.username ||
    user?.email ||
    'Platform User'
  )
}

export function getVaultDocuments() {
  return readVault().sort((a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
  )
}

export function getVaultDocumentsForViewer(user) {
  const all = getVaultDocuments()
  if (!user) return { myDocuments: [], verifyQueue: [] }

  const myDocuments = all.filter((doc) => doc.ownerId === user.id)
  const verifyQueue = all.filter((doc) => {
    if (doc.ownerId === user.id) return false
    if (user.role === 'admin') return true
    if (!doc.targetVerifierRole || doc.targetVerifierRole === 'any') return true
    return doc.targetVerifierRole === user.role
  })

  return { myDocuments, verifyQueue }
}

export function uploadVaultDocument(user, payload) {
  if (!user?.id) return null
  const now = new Date().toISOString()
  const record = {
    id: `VLT-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    ownerId: user.id,
    ownerUsername: user.username || '',
    ownerName: getOwnerDisplayName(user),
    ownerRole: user.role || 'candidate',
    ownerRoleName: user.roleName || user.role || 'User',
    ownerEmail: user.email || '',
    title: (payload.title || '').trim(),
    category: payload.category || VAULT_CATEGORIES[0],
    referenceNumber: (payload.referenceNumber || '').trim(),
    issuingAuthority: (payload.issuingAuthority || '').trim(),
    targetVerifierRole: payload.targetVerifierRole || 'any',
    fileName: payload.fileName || '',
    fileType: payload.fileType || '',
    fileSize: payload.fileSize || 0,
    fileDataUrl: payload.fileDataUrl || '',
    notes: (payload.notes || '').trim(),
    verificationStatus: 'Pending Verification',
    verifiedBy: null,
    verifiedAt: null,
    verifierRemarks: '',
    history: [
      {
        action: 'Uploaded',
        by: getOwnerDisplayName(user),
        role: user.roleName || user.role || 'User',
        at: now,
        remarks: 'Submitted to Unified Verification Vault',
      },
    ],
    createdAt: now,
    updatedAt: now,
  }

  const next = [record, ...readVault()]
  writeVault(next)
  return record
}

export function updateVaultVerification(docId, verifierUser, nextStatus, remarks = '') {
  if (!docId || !verifierUser) return null
  const now = new Date().toISOString()
  const verifierName = getOwnerDisplayName(verifierUser)
  const verifierRoleName = verifierUser.roleName || verifierUser.role || 'Verifier'

  let updatedRecord = null
  const next = readVault().map((doc) => {
    if (doc.id !== docId) return doc
    const history = Array.isArray(doc.history) ? doc.history : []
    updatedRecord = {
      ...doc,
      verificationStatus: nextStatus,
      verifiedBy: {
        id: verifierUser.id,
        name: verifierName,
        username: verifierUser.username || '',
        role: verifierUser.role || '',
        roleName: verifierRoleName,
      },
      verifiedAt: now,
      verifierRemarks: (remarks || '').trim(),
      history: [
        {
          action: nextStatus,
          by: verifierName,
          role: verifierRoleName,
          at: now,
          remarks: (remarks || '').trim() || `Marked as ${nextStatus}`,
        },
        ...history,
      ],
      updatedAt: now,
    }
    return updatedRecord
  })

  writeVault(next)
  return updatedRecord
}

export function deleteVaultDocument(docId) {
  const next = readVault().filter((doc) => doc.id !== docId)
  writeVault(next)
  return next
}
