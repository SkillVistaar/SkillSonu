import { useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Layers,
  LogOut,
  RefreshCw,
  ShieldAlert,
  Upload,
  XCircle,
} from 'lucide-react'
import {
  refreshActiveSessionFromBackend,
  updateUserAccountProfile,
} from '../utils/authStore'
import {
  getAccountVerificationStatus,
  getAuthorizedVerifiersLabel,
} from '../utils/verificationRules'
import LoadingRing from './LoadingRing'

export default function PendingVerificationPage({
  user,
  onSessionUpdate,
  onSignOut,
  onBackHome,
}) {
  const [checking, setChecking] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [uploadingDoc, setUploadingDoc] = useState(false)
  const [confirmSignOut, setConfirmSignOut] = useState(false)

  const verificationStatus = getAccountVerificationStatus(user)
  const isRejected = verificationStatus === 'Rejected'
  const authorizedVerifiers = getAuthorizedVerifiersLabel(user)
  const p = user?.profile || {}

  const handleCheckStatus = async () => {
    setChecking(true)
    setStatusMessage('')
    try {
      const res = await refreshActiveSessionFromBackend()
      if (res?.session) {
        onSessionUpdate(res.session)
        const nextStatus = getAccountVerificationStatus(res.session)
        if (nextStatus !== 'Verified') {
          setStatusMessage(
            nextStatus === 'Rejected'
              ? 'Your account verification was rejected. Please review the remarks below.'
              : 'Your account is still awaiting verification from the authorized authority.'
          )
        }
      }
    } finally {
      setChecking(false)
    }
  }

  const handleAttachSupportingDoc = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setStatusMessage('Please choose a file of 5 MB or smaller for preview.')
      return
    }
    setUploadingDoc(true)
    const reader = new FileReader()
    reader.onload = () => {
      const updated = updateUserAccountProfile(user.id, {
        supportingVerificationFile: {
          name: file.name,
          size: file.size,
          type: file.type,
          uploadedAt: new Date().toISOString(),
          dataUrl: typeof reader.result === 'string' ? reader.result : '',
        },
      })
      if (updated) onSessionUpdate(updated)
      setUploadingDoc(false)
      setStatusMessage(`Uploaded "${file.name}" for verifier preview.`)
    }
    reader.readAsDataURL(file)
  }

  const displayName =
    p.fullName ||
    p.companyName ||
    p.instituteName ||
    p.nodalOfficerName ||
    user?.username ||
    'Account'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <header className="h-16 px-4 sm:px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="w-8 h-8 rounded-lg bg-[#0b132b] text-white flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-slate-900">SkillVistaar</div>
            <div className="text-[10px] text-slate-500 hidden sm:block">
              Unified National Skill Portal
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackHome}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            Public Portal
          </button>
          <button
            type="button"
            onClick={() => setConfirmSignOut(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="sv-page-enter w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isRejected
                  ? 'bg-rose-50 border border-rose-200 text-rose-600'
                  : 'bg-amber-50 border border-amber-200 text-amber-600'
              }`}
            >
              {isRejected ? (
                <XCircle className="w-6 h-6" />
              ) : (
                <Clock className="w-6 h-6" />
              )}
            </div>
            <div>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  isRejected
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {isRejected ? 'Verification Rejected' : 'Pending Account Verification'}
              </span>
              <h1 className="text-xl font-bold text-slate-900 mt-2">
                {isRejected
                  ? 'Account Verification Rejected'
                  : 'Your Dashboard is Locked Until Verification'}
              </h1>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {user?.roleName} accounts require official verification before dashboard access is granted.
              </p>
            </div>
          </div>

          {/* Account Summary */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 divide-y divide-slate-200 text-xs">
            <div className="px-4 py-2.5 flex justify-between gap-3">
              <span className="text-slate-500">Registered Name</span>
              <span className="font-semibold text-slate-900 text-right">{displayName}</span>
            </div>
            <div className="px-4 py-2.5 flex justify-between gap-3">
              <span className="text-slate-500">Account Type</span>
              <span className="font-semibold text-slate-900 text-right">
                {user?.roleName}
                {p.adminTier ? ` · ${p.adminTier}` : ''}
              </span>
            </div>
            <div className="px-4 py-2.5 flex justify-between gap-3">
              <span className="text-slate-500">Username & Email</span>
              <span className="font-mono text-slate-800 text-right">
                {user?.username} · {user?.email}
              </span>
            </div>
            {(p.state || p.district) && (
              <div className="px-4 py-2.5 flex justify-between gap-3">
                <span className="text-slate-500">Jurisdiction / Location</span>
                <span className="font-medium text-slate-900 text-right">
                  {[p.district, p.state].filter(Boolean).join(', ')}
                </span>
              </div>
            )}
            <div className="px-4 py-2.5 flex justify-between gap-3">
              <span className="text-slate-500 shrink-0">Authorized Verifier(s)</span>
              <span className="font-semibold text-blue-700 text-right">
                {authorizedVerifiers}
              </span>
            </div>
          </div>

          {p.verificationRemarks && (
            <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
              <span className="font-semibold">Authority Remarks: </span>
              {p.verificationRemarks}
            </div>
          )}

          {statusMessage && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCheckStatus}
                disabled={checking}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0b132b] hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-60"
              >
                {checking ? (
                  <LoadingRing size="sm" className="border-white" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                Check Verification Status
              </button>

              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploadingDoc ? 'Uploading...' : 'Attach / Re-upload Document'}
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleAttachSupportingDoc}
                  className="hidden"
                />
              </label>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Unlocks automatically once approved
            </div>
          </div>
        </div>
      </main>

      {/* Sign Out Confirmation Modal */}
      {confirmSignOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs sv-backdrop-enter">
          <div className="sv-modal-enter w-full max-w-sm rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center shrink-0">
                <LogOut className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold">Confirm Sign Out</h3>
                <p className="text-xs text-slate-500">{user?.email || user?.username}</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to sign out of your SkillVistaar session?
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmSignOut(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmSignOut(false)
                  onSignOut()
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
