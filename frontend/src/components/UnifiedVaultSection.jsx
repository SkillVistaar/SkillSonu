import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  FileText,
  FolderLock,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
  XCircle,
} from 'lucide-react'
import {
  VAULT_CATEGORIES,
  VAULT_STATUSES,
  VERIFIER_TARGETS,
  deleteVaultDocument,
  getVaultDocumentsForViewer,
  updateVaultVerification,
  uploadVaultDocument,
} from '../utils/vaultStore'
import { getAllRegisteredUsers, syncUsersFromBackend } from '../utils/authStore'
import { canVerifyAccount, getAccountVerificationStatus } from '../utils/verificationRules'
import AccountVerificationSection from './AccountVerificationSection'
import LoadingRing from './LoadingRing'

function getStatusBadge(status, isDark) {
  switch (status) {
    case 'Verified':
      return isDark
        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
    case 'Under Review':
      return isDark
        ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
        : 'bg-blue-50 text-blue-700 border-blue-200'
    case 'Needs Resubmission':
      return isDark
        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
        : 'bg-amber-50 text-amber-700 border-amber-200'
    case 'Rejected':
      return isDark
        ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
        : 'bg-rose-50 text-rose-700 border-rose-200'
    default:
      return isDark
        ? 'bg-slate-800 text-slate-300 border-slate-700'
        : 'bg-slate-100 text-slate-700 border-slate-200'
  }
}

export default function UnifiedVaultSection({ user, theme = 'light' }) {
  const isDark = theme === 'dark'
  const isAdmin = user?.role === 'admin'
  const canVerifyAccounts =
    isAdmin || (user?.role === 'government' && user?.profile?.adminTier !== 'Local Government')
  const [activeTab, setActiveTab] = useState(
    isAdmin ? 'verify' : canVerifyAccounts ? 'accounts' : 'my_vault'
  )
  const [vaultData, setVaultData] = useState(() => getVaultDocumentsForViewer(user))
  const [eligibleAccounts, setEligibleAccounts] = useState(() =>
    getAllRegisteredUsers().filter((u) => canVerifyAccount(user, u))
  )
  const [syncing, setSyncing] = useState(false)
  const [accountStatusFilter, setAccountStatusFilter] = useState('Pending Verification')
  const [activeKpiId, setActiveKpiId] = useState(
    isAdmin ? 'doc_all' : canVerifyAccounts ? 'acct_pending' : 'my_all'
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [notice, setNotice] = useState('')
  const [previewDoc, setPreviewDoc] = useState(null)
  const [remarksInput, setRemarksInput] = useState('')

  // Upload Form State
  const [showUploadForm, setShowUploadForm] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(VAULT_CATEGORIES[0])
  const [referenceNumber, setReferenceNumber] = useState('')
  const [issuingAuthority, setIssuingAuthority] = useState('')
  const [targetVerifierRole, setTargetVerifierRole] = useState('any')
  const [notes, setNotes] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [fileError, setFileError] = useState('')

  const reloadVault = useCallback(async () => {
    const fresh = getVaultDocumentsForViewer(user)
    setVaultData(fresh)
    setEligibleAccounts(
      getAllRegisteredUsers().filter((u) => canVerifyAccount(user, u))
    )
    setPreviewDoc((prev) => {
      if (!prev) return null
      const all = [...fresh.myDocuments, ...fresh.verifyQueue]
      return all.find((d) => d.id === prev.id) || null
    })
    if (canVerifyAccounts) {
      setSyncing(true)
      try {
        const { users: synced } = await syncUsersFromBackend()
        setEligibleAccounts(synced.filter((u) => canVerifyAccount(user, u)))
      } finally {
        setSyncing(false)
      }
    }
  }, [user, canVerifyAccounts])

  useEffect(() => {
    reloadVault()
    const syncLocalOnly = () => {
      setVaultData(getVaultDocumentsForViewer(user))
      setEligibleAccounts(getAllRegisteredUsers().filter((u) => canVerifyAccount(user, u)))
    }
    window.addEventListener('sv_vault_changed', syncLocalOnly)
    window.addEventListener('sv_users_changed', syncLocalOnly)
    window.addEventListener('sv_users_synced', syncLocalOnly)
    window.addEventListener('storage', syncLocalOnly)
    return () => {
      window.removeEventListener('sv_vault_changed', syncLocalOnly)
      window.removeEventListener('sv_users_changed', syncLocalOnly)
      window.removeEventListener('sv_users_synced', syncLocalOnly)
      window.removeEventListener('storage', syncLocalOnly)
    }
  }, [reloadVault, user])

  const kpiCards = useMemo(() => {
    const myDocs = vaultData.myDocuments
    const otherDocs = vaultData.verifyQueue
    const pendingOtherDocs = otherDocs.filter(
      (d) => d.verificationStatus === 'Pending Verification' || d.verificationStatus === 'Under Review'
    ).length
    const verifiedOtherDocs = otherDocs.filter((d) => d.verificationStatus === 'Verified').length

    const myPending = myDocs.filter(
      (d) => d.verificationStatus === 'Pending Verification' || d.verificationStatus === 'Under Review'
    ).length
    const myVerified = myDocs.filter((d) => d.verificationStatus === 'Verified').length

    const acctTotal = eligibleAccounts.length
    const acctPending = eligibleAccounts.filter(
      (u) => getAccountVerificationStatus(u) === 'Pending Verification'
    ).length
    const acctVerified = eligibleAccounts.filter(
      (u) => getAccountVerificationStatus(u) === 'Verified'
    ).length

    const cards = []

    if (!isAdmin) {
      cards.push(
        {
          id: 'my_all',
          label: 'My Uploads',
          value: myDocs.length,
          icon: UploadCloud,
          color: 'text-indigo-500',
          onSelect: () => {
            setActiveTab('my_vault')
            setStatusFilter('all')
          },
        },
        {
          id: 'my_pending',
          label: 'My Pending Docs',
          value: myPending,
          icon: Clock,
          color: 'text-amber-500',
          onSelect: () => {
            setActiveTab('my_vault')
            setStatusFilter('Pending Verification')
          },
        },
        {
          id: 'my_verified',
          label: 'My Verified Docs',
          value: myVerified,
          icon: ShieldCheck,
          color: 'text-emerald-500',
          onSelect: () => {
            setActiveTab('my_vault')
            setStatusFilter('Verified')
          },
        }
      )
    }

    cards.push(
      {
        id: 'doc_all',
        label: isAdmin ? 'Total Documents' : 'Verify Others Docs',
        value: otherDocs.length,
        icon: FileText,
        color: 'text-blue-500',
        onSelect: () => {
          setActiveTab('verify')
          setStatusFilter('all')
        },
      },
      {
        id: 'doc_pending',
        label: 'Pending Documents',
        value: pendingOtherDocs,
        icon: Clock,
        color: 'text-amber-500',
        onSelect: () => {
          setActiveTab('verify')
          setStatusFilter('Pending Verification')
        },
      },
      {
        id: 'doc_verified',
        label: 'Verified Documents',
        value: verifiedOtherDocs,
        icon: ShieldCheck,
        color: 'text-emerald-500',
        onSelect: () => {
          setActiveTab('verify')
          setStatusFilter('Verified')
        },
      }
    )

    if (canVerifyAccounts) {
      cards.push(
        {
          id: 'acct_all',
          label: 'Total Accounts',
          value: acctTotal,
          icon: FileCheck2,
          color: 'text-blue-400',
          onSelect: () => {
            setActiveTab('accounts')
            setAccountStatusFilter('all')
          },
        },
        {
          id: 'acct_pending',
          label: 'Pending Accounts',
          value: acctPending,
          icon: ShieldAlert,
          color: 'text-amber-400',
          onSelect: () => {
            setActiveTab('accounts')
            setAccountStatusFilter('Pending Verification')
          },
        },
        {
          id: 'acct_verified',
          label: 'Verified Accounts',
          value: acctVerified,
          icon: CheckCircle2,
          color: 'text-emerald-400',
          onSelect: () => {
            setActiveTab('accounts')
            setAccountStatusFilter('Verified')
          },
        }
      )
    }

    return cards
  }, [vaultData, eligibleAccounts, isAdmin, canVerifyAccounts])

  const activeList = activeTab === 'my_vault' ? vaultData.myDocuments : vaultData.verifyQueue

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return activeList.filter((doc) => {
      if (statusFilter !== 'all' && doc.verificationStatus !== statusFilter) return false
      if (!q) return true
      return (
        (doc.title || '').toLowerCase().includes(q) ||
        (doc.category || '').toLowerCase().includes(q) ||
        (doc.referenceNumber || '').toLowerCase().includes(q) ||
        (doc.ownerName || '').toLowerCase().includes(q) ||
        (doc.ownerUsername || '').toLowerCase().includes(q) ||
        (doc.issuingAuthority || '').toLowerCase().includes(q)
      )
    })
  }, [activeList, searchQuery, statusFilter])

  const handleFileChange = (e) => {
    setFileError('')
    const file = e.target.files?.[0]
    if (!file) {
      setSelectedFile(null)
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setFileError('File size must be 10 MB or less.')
      return
    }
    if (file.size <= 1.5 * 1024 * 1024) {
      const reader = new FileReader()
      reader.onload = () => {
        setSelectedFile({
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl: typeof reader.result === 'string' ? reader.result : '',
        })
      }
      reader.readAsDataURL(file)
    } else {
      setSelectedFile({
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl: '',
      })
    }
  }

  const handleUploadSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) {
      setFileError('Please enter a document title.')
      return
    }
    if (!selectedFile) {
      setFileError('Please select a file (PDF, JPG, PNG up to 10MB).')
      return
    }

    uploadVaultDocument(user, {
      title,
      category,
      referenceNumber,
      issuingAuthority,
      targetVerifierRole,
      notes,
      fileName: selectedFile.name,
      fileType: selectedFile.type,
      fileSize: selectedFile.size,
      fileDataUrl: selectedFile.dataUrl,
    })

    setTitle('')
    setReferenceNumber('')
    setIssuingAuthority('')
    setNotes('')
    setSelectedFile(null)
    setShowUploadForm(false)
    setActiveTab('my_vault')
    setNotice('Document uploaded to Unified Vault and queued for verification.')
    reloadVault()
  }

  const handleVerifyAction = (docId, nextStatus) => {
    updateVaultVerification(docId, user, nextStatus, remarksInput)
    setRemarksInput('')
    setNotice(`Document ${docId} marked as "${nextStatus}".`)
    reloadVault()
  }

  const handleDelete = (docId) => {
    deleteVaultDocument(docId, user)
    if (previewDoc?.id === docId) setPreviewDoc(null)
    setNotice('Document removed from Unified Vault.')
    reloadVault()
  }

  const cardClass = isDark
    ? 'bg-[#0f172a] border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900'
  const inputClass = isDark
    ? 'bg-[#0b1120] border-slate-700 text-white placeholder-slate-500 focus:border-blue-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-600'

  if (previewDoc) {
    return (
      <div className="sv-page-enter space-y-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPreviewDoc(null)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold ${
              isDark
                ? 'bg-[#0f172a] border-slate-800 hover:border-slate-700 text-slate-200'
                : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Unified Vault
          </button>
        </div>

        <div className={`w-full rounded-2xl border overflow-hidden ${cardClass}`}>
          <div className={`px-6 py-4 border-b flex flex-wrap items-center justify-between gap-3 ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50/80'}`}>
            <div>
              <h3 className="text-base font-bold">{previewDoc.title}</h3>
              <p className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {previewDoc.id} · Submitted by {previewDoc.ownerName} ({previewDoc.ownerRoleName})
              </p>
            </div>
            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadge(previewDoc.verificationStatus, isDark)}`}>
              {previewDoc.verificationStatus}
            </span>
          </div>

          <div className="p-6 space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Category</span>
                <div className="font-semibold mt-0.5">{previewDoc.category}</div>
              </div>
              <div className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Reference Number</span>
                <div className="font-mono mt-0.5">{previewDoc.referenceNumber || '—'}</div>
              </div>
              <div className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Issuing Authority</span>
                <div className="font-medium mt-0.5">{previewDoc.issuingAuthority || '—'}</div>
              </div>
              <div className={`p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Submitted By</span>
                <div className="font-medium mt-0.5">{previewDoc.ownerName}</div>
              </div>
            </div>

            {previewDoc.notes && (
              <div>
                <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Uploader Notes:</span>
                <p className={`mt-1 p-3 rounded-xl border ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                  {previewDoc.notes}
                </p>
              </div>
            )}

            <div className={`rounded-xl border p-4 ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold">{previewDoc.fileName}</span>
                {previewDoc.fileDataUrl && (
                  <a
                    href={previewDoc.fileDataUrl}
                    download={previewDoc.fileName}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold"
                  >
                    Download File
                  </a>
                )}
              </div>
              {previewDoc.fileDataUrl && previewDoc.fileType?.startsWith('image/') && (
                <img
                  src={previewDoc.fileDataUrl}
                  alt={previewDoc.title}
                  className="max-h-80 rounded-lg mx-auto object-contain"
                />
              )}
              {previewDoc.fileDataUrl && previewDoc.fileType === 'application/pdf' && (
                <iframe
                  src={previewDoc.fileDataUrl}
                  title={previewDoc.title}
                  className="w-full h-80 rounded-lg border-0 bg-white"
                />
              )}
              {!previewDoc.fileDataUrl && (
                <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  File metadata stored ({(previewDoc.fileSize / 1024).toFixed(1)} KB). Inline preview is available for files up to 1.5 MB.
                </p>
              )}
            </div>

            {(previewDoc.ownerId !== user?.id || user?.role === 'admin') && (
              <div className={`rounded-xl border p-4 space-y-3 ${isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'}`}>
                <div className="font-bold">Verification Decision & Remarks</div>
                <input
                  type="text"
                  value={remarksInput}
                  onChange={(e) => setRemarksInput(e.target.value)}
                  placeholder="Enter official verification remarks or rejection reason..."
                  className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleVerifyAction(previewDoc.id, 'Verified')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verify
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVerifyAction(previewDoc.id, 'Under Review')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Under Review
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVerifyAction(previewDoc.id, 'Needs Resubmission')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Request Resubmission
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVerifyAction(previewDoc.id, 'Rejected')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            )}

            {Array.isArray(previewDoc.history) && previewDoc.history.length > 0 && (
              <div>
                <div className="font-bold mb-2">Verification Audit Trail</div>
                <div className="space-y-1.5">
                  {previewDoc.history.map((h, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-xl border text-[11px] flex items-center justify-between gap-2 ${
                        isDark ? 'border-slate-800 bg-[#0b1120]' : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <div>
                        <span className="font-semibold">{h.action}</span> by {h.by} ({h.role})
                        {h.remarks ? ` — ${h.remarks}` : ''}
                      </div>
                      <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>
                        {new Date(h.at).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className={`rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardClass}`}>
        <div className="flex items-start gap-3.5">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              isDark ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'bg-blue-50 text-blue-600 border border-blue-200'
            }`}
          >
            <FolderLock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">Unified Verification & Document Vault</h2>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {isAdmin
                ? 'Review and verify official documents submitted across the SkillVistaar platform.'
                : 'Upload official documents and verify submissions across the SkillVistaar platform.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canVerifyAccounts && (
            <button
              type="button"
              onClick={reloadVault}
              disabled={syncing}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold disabled:opacity-60 ${
                isDark
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              {syncing ? (
                <LoadingRing size="sm" className={isDark ? 'border-slate-200' : 'border-slate-700'} />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              Refresh
            </button>
          )}
          {!isAdmin && (
            <button
              type="button"
              onClick={() => setShowUploadForm((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors shrink-0"
            >
              <UploadCloud className="w-4 h-4" />
              {showUploadForm ? 'Close Upload Form' : 'Upload Document'}
            </button>
          )}
        </div>
      </div>

      {/* Interactive KPI Filter Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon
          const active = activeKpiId === kpi.id
          return (
            <button
              key={kpi.id}
              type="button"
              onClick={() => {
                setActiveKpiId(kpi.id)
                kpi.onSelect()
              }}
              className={`text-left rounded-2xl border p-4 transition-all ${cardClass} ${
                active ? 'ring-2 ring-blue-500/70 border-blue-500' : 'hover:border-blue-500/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-semibold leading-tight ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {kpi.label}
                </span>
                <Icon className={`w-4 h-4 shrink-0 ${kpi.color}`} />
              </div>
              <div className="mt-2 text-2xl font-bold tracking-tight">{kpi.value}</div>
            </button>
          )
        })}
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
            isDark
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="underline font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {/* Upload Form */}
      {!isAdmin && showUploadForm && (
        <form onSubmit={handleUploadSubmit} className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Upload Official Document to Vault</h3>
            <button
              type="button"
              onClick={() => setShowUploadForm(false)}
              className={`p-1 rounded-lg ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Document Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., B.Tech Degree / AICTE Order"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
              >
                {VAULT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Verify By (Target Authority)</label>
              <select
                value={targetVerifierRole}
                onChange={(e) => setTargetVerifierRole(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
              >
                {VERIFIER_TARGETS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Reference / Certificate No.</label>
              <input
                type="text"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="Optional ID / Order No."
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Issuing Authority</label>
              <input
                type="text"
                value={issuingAuthority}
                onChange={(e) => setIssuingAuthority(e.target.value)}
                placeholder="e.g., CBSE, NCVET, UGC, MCA"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Select File (PDF, JPG, PNG ≤ 10MB) *</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className={`w-full px-3 py-2 rounded-xl border text-xs file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white ${inputClass}`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Additional Notes (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any context for the verifier..."
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
            />
          </div>

          {fileError && <p className="text-xs text-rose-500 font-medium">{fileError}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowUploadForm(false)}
              className={`px-4 py-2 rounded-xl border text-xs font-semibold ${
                isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
            >
              Submit to Unified Vault
            </button>
          </div>
        </form>
      )}

      {/* Search & Status Filter (for document views) */}
      {activeTab !== 'accounts' && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, category, ref no, or user..."
              className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none ${inputClass}`}
          >
            <option value="all">All Statuses</option>
            {VAULT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Account Verifications Tab OR Document List */}
      {activeTab === 'accounts' && canVerifyAccounts ? (
        <AccountVerificationSection
          verifierUser={user}
          theme={theme}
          embedded
          externalStatusFilter={accountStatusFilter}
        />
      ) : (
      <div className={`rounded-2xl border overflow-hidden ${cardClass}`}>
        {filteredList.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <FileCheck2 className={`w-8 h-8 mx-auto mb-2 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
            <p className="text-sm font-semibold">
              {activeTab === 'my_vault' ? 'No documents uploaded yet' : 'No external documents in verification queue'}
            </p>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {activeTab === 'my_vault'
                ? 'Click "Upload Document" above to store and verify your official records.'
                : 'Documents uploaded by other platform users for verification will appear here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-[11px] uppercase tracking-wider ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <th className="py-3 px-4 font-semibold">Document</th>
                  <th className="py-3 px-4 font-semibold">Submitted By</th>
                  <th className="py-3 px-4 font-semibold">Category & Ref</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y text-xs ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
                {filteredList.map((doc) => (
                  <tr key={doc.id} className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold">{doc.title}</div>
                      <div className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {doc.fileName} {doc.fileSize ? `· ${(doc.fileSize / 1024).toFixed(1)} KB` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium">{doc.ownerName}</div>
                      <div className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {doc.ownerRoleName} {doc.ownerUsername ? `· ${doc.ownerUsername}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div>{doc.category}</div>
                      <div className={`text-[11px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {doc.referenceNumber || doc.id}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${getStatusBadge(doc.verificationStatus, isDark)}`}>
                        {doc.verificationStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewDoc(doc)
                          setRemarksInput(doc.verifierRemarks || '')
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold ${
                          isDark
                            ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                            : 'border-slate-200 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {activeTab === 'verify' ? 'Inspect & Verify' : 'View'}
                      </button>

                      {(doc.ownerId === user?.id || user?.role === 'admin') && (
                        <button
                          type="button"
                          onClick={() => handleDelete(doc.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold ${
                            isDark
                              ? 'border-rose-500/30 text-rose-300 hover:bg-rose-500/15'
                              : 'border-rose-200 text-rose-600 hover:bg-rose-50'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}
    </div>
  )
}
