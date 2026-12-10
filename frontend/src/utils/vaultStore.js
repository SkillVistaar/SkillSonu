import { logUserActivity } from './activityStore'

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
  logUserActivity(user, {
    actionType: 'VAULT_UPLOAD',
    title: `Uploaded "${record.title}" to Unified Vault`,
    description: `Submitted ${record.category} document (${record.fileName}) for verification.`,
    category: 'Unified Vault',
    targetNav: 'vault',
    targetLabel: 'Open Unified Vault',
    metadata: {
      documentId: record.id,
      title: record.title,
      category: record.category,
      fileName: record.fileName,
      referenceNumber: record.referenceNumber || '—',
      issuingAuthority: record.issuingAuthority || '—',
      targetVerifierRole: record.targetVerifierRole,
    },
  })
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
  if (updatedRecord) {
    logUserActivity(verifierUser, {
      actionType: 'VAULT_VERIFY',
      title: `Marked "${updatedRecord.title}" as ${nextStatus}`,
      description: `Reviewed ${updatedRecord.ownerName}'s submission (${updatedRecord.id}).`,
      category: 'Unified Vault',
      targetNav: 'vault',
      targetLabel: 'Open Unified Vault',
      metadata: {
        documentId: updatedRecord.id,
        title: updatedRecord.title,
        submittedBy: updatedRecord.ownerName,
        decision: nextStatus,
        remarks: (remarks || '').trim() || '—',
      },
    })
  }
  return updatedRecord
}

export function deleteVaultDocument(docId, actorUser = null) {
  const existing = readVault()
  const target = existing.find((doc) => doc.id === docId)
  const next = existing.filter((doc) => doc.id !== docId)
  writeVault(next)
  if (target && (actorUser || target.ownerId)) {
    logUserActivity(actorUser || target.ownerId, {
      actionType: 'VAULT_DELETE',
      title: `Removed "${target.title}" from Unified Vault`,
      description: `Deleted document ${target.id} (${target.fileName}).`,
      category: 'Unified Vault',
      targetNav: 'vault',
      targetLabel: 'Open Unified Vault',
      metadata: {
        documentId: target.id,
        title: target.title,
        category: target.category,
        fileName: target.fileName,
      },
    })
  }
  return next
}
