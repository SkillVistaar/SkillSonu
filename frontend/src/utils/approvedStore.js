import { getAllRegisteredUsers } from './authStore'
import { getVaultDocuments } from './vaultStore'
import { getAccountVerificationStatus } from './verificationRules'

const APPROVED_STORAGE_KEY = 'sv_approved_records_v1'

function readApprovedMap() {
  try {
    const raw = localStorage.getItem(APPROVED_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeApprovedMap(map) {
  try {
    localStorage.setItem(APPROVED_STORAGE_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('sv_approved_changed'))
  }
}

export function extractAccountDocuments(user) {
  if (!user) return []
  const docs = []
  const p = user.profile || {}

  for (const [key, val] of Object.entries(p)) {
    if (!val) continue
    const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
    if (typeof val === 'object' && val.name) {
      docs.push({
        id: `prof-${key}`,
        label,
        name: val.name,
        type: val.type || '',
        size: val.size || 0,
        dataUrl: val.dataUrl || '',
        source: 'Signup Submission',
      })
    } else if (typeof val === 'string' && /\.(pdf|jpe?g|png|webp)$/i.test(val.trim())) {
      docs.push({
        id: `prof-${key}`,
        label,
        name: val.trim(),
        type: val.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/*',
        size: 0,
        dataUrl: '',
        source: 'Signup Submission',
      })
    }
  }

  const vaultDocs = getVaultDocuments().filter((d) => d.ownerId === user.id)
  for (const vd of vaultDocs) {
    docs.push({
      id: vd.id,
      label: vd.title || vd.category,
      name: vd.fileName || vd.title,
      type: vd.fileType || '',
      size: vd.fileSize || 0,
      dataUrl: vd.fileDataUrl || '',
      source: `Unified Vault (${vd.verificationStatus})`,
    })
  }

  return docs
}

export function recordApprovedItem(verifierId, item) {
  if (!verifierId || !item?.id) return
  const map = readApprovedMap()
  const existing = Array.isArray(map[verifierId]) ? map[verifierId] : []
  const filtered = existing.filter((x) => x.id !== item.id)
  map[verifierId] = [item, ...filtered].slice(0, 300)
  writeApprovedMap(map)
}

export function getApprovedItemsForVerifier(verifierUser) {
  if (!verifierUser?.id) return []
  const map = readApprovedMap()
  const stored = Array.isArray(map[verifierUser.id]) ? map[verifierUser.id] : []

  const byId = new Map()
  for (const item of stored) {
    byId.set(item.id, item)
  }

  // Live merge: verified accounts approved by this verifier
  const allUsers = getAllRegisteredUsers()
  for (const u of allUsers) {
    if (getAccountVerificationStatus(u) !== 'Verified') continue
    const vBy = u.profile?.verifiedBy
    if (!vBy) continue
    const matchesVerifier =
      vBy.id === verifierUser.id ||
      (verifierUser.role === 'admin' && vBy.role === 'admin')
    if (!matchesVerifier) continue

    const p = u.profile || {}
    const displayName =
      p.companyName ||
      p.instituteName ||
      p.nodalOfficerName ||
      p.fullName ||
      u.username ||
      u.email

    const details = {}
    details['Email'] = u.email || '—'
    details['Mobile'] = u.mobile || '—'
    details['Username'] = u.username || '—'
    details['Role'] = u.roleName || u.role
    for (const [k, v] of Object.entries(p)) {
      if (
        ['accountVerificationStatus', 'verifiedBy', 'verifiedAt', 'verificationRemarks'].includes(k) ||
        (typeof v === 'object' && v?.name) ||
        (typeof v === 'string' && /\.(pdf|jpe?g|png|webp)$/i.test(v.trim())) ||
        /file$/i.test(k)
      ) {
        continue
      }
      const label = k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
      details[label] =
        typeof v === 'object' && v !== null
          ? v.officialName || v.name || JSON.stringify(v)
          : String(v || '—')
    }

    byId.set(`acct-${u.id}`, {
      id: `acct-${u.id}`,
      kind: 'account',
      title: displayName,
      subtitle: `${u.roleName}${p.adminTier ? ` · ${p.adminTier}` : ''}`,
      category: 'Account Verification',
      subjectName: displayName,
      subjectUsername: u.username || '',
      remarks: p.verificationRemarks || '',
      approvedAt: p.verifiedAt || u.updatedAt || u.createdAt,
      details,
      documents: extractAccountDocuments(u),
    })
  }

  // Live merge: verified vault documents (certificates, skills, marksheets, etc.) approved by this verifier
  const allDocs = getVaultDocuments()
  for (const d of allDocs) {
    if (d.verificationStatus !== 'Verified') continue
    const vBy = d.verifiedBy
    if (!vBy) continue
    const matchesVerifier =
      vBy.id === verifierUser.id ||
      (verifierUser.role === 'admin' && vBy.role === 'admin')
    if (!matchesVerifier) continue

    byId.set(`doc-${d.id}`, {
      id: `doc-${d.id}`,
      kind: 'document',
      title: d.title,
      subtitle: `${d.category} · ${d.ownerName}`,
      category: d.category || 'Document',
      subjectName: d.ownerName,
      subjectUsername: d.ownerUsername || '',
      remarks: d.verifierRemarks || '',
      approvedAt: d.verifiedAt || d.updatedAt || d.createdAt,
      details: {
        'Document ID': d.id,
        'Title': d.title,
        'Category': d.category,
        'Submitted By': `${d.ownerName} (${d.ownerRoleName})`,
        'Reference Number': d.referenceNumber || '—',
        'Issuing Authority': d.issuingAuthority || '—',
        'Uploader Notes': d.notes || '—',
      },
      documents: [
        {
          id: d.id,
          label: d.title,
          name: d.fileName || d.title,
          type: d.fileType || '',
          size: d.fileSize || 0,
          dataUrl: d.fileDataUrl || '',
          source: 'Unified Vault (Verified)',
        },
      ],
    })
  }

  return Array.from(byId.values()).sort((a, b) =>
    String(b.approvedAt || '').localeCompare(String(a.approvedAt || ''))
  )
}
