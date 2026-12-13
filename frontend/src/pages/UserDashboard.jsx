import { useState, useEffect } from 'react'
import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  CheckSquare,
  FileCheck2,
  FileText,
  History,
  Landmark,
  School,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react'
import { USER_TYPES } from '../data/userTypes'
import DashboardShell from '../components/DashboardShell'
import UserPortfolioSection from '../components/UserPortfolioSection'
import UnifiedVaultSection from '../components/UnifiedVaultSection'
import ActivityHistorySection from '../components/ActivityHistorySection'
import PendingVerificationPage from '../components/PendingVerificationPage'
import AccountVerificationSection from '../components/AccountVerificationSection'
import ApprovedSection from '../components/ApprovedSection'
import PublicAccountsSection from '../components/PublicAccountsSection'
import { isAccountVerified } from '../utils/verificationRules'
import { syncUsersFromBackend, verifyActiveSessionStillExistsAsync } from '../utils/authStore'
import CandidateDashboard from './dashboards/CandidateDashboard'
import TrainerDashboard from './dashboards/TrainerDashboard'
import EmployerDashboard from './dashboards/EmployerDashboard'
import InstituteDashboard from './dashboards/InstituteDashboard'
import GovernmentDashboard from './dashboards/GovernmentDashboard'

const DASHBOARD_BY_ROLE = {
  candidate: CandidateDashboard,
  trainer: TrainerDashboard,
  employer: EmployerDashboard,
  institute: InstituteDashboard,
  government: GovernmentDashboard,
}

const NAV_BY_ROLE = {
  candidate: [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'public_search', label: 'Public Search', icon: Search },
    { id: 'portfolio', label: 'My Portfolio', icon: FileText },
    { id: 'vault', label: 'Unified Vault', icon: ShieldCheck },
    { id: 'activity', label: 'Action History', icon: History },
  ],
  trainer: [
    { id: 'overview', label: 'Faculty Overview', icon: Activity },
    { id: 'public_search', label: 'Public Search', icon: Search },
    { id: 'batches', label: 'Batches & Courses', icon: BookOpen },
    { id: 'assessments', label: 'ToT & Assessments', icon: CheckSquare },
    { id: 'portfolio', label: 'My Portfolio', icon: FileText },
    { id: 'vault', label: 'Unified Vault', icon: ShieldCheck },
    { id: 'activity', label: 'Action History', icon: History },
    { id: 'profile', label: 'My Profile (Edit)', icon: UserCheck },
  ],
  employer: [
    { id: 'overview', label: 'Enterprise Overview', icon: Activity },
    { id: 'public_search', label: 'Public Search', icon: Search },
    { id: 'jobs', label: 'Job Postings & Hiring', icon: Briefcase },
    { id: 'compliance', label: 'Statutory Documents', icon: FileCheck2 },
    { id: 'portfolio', label: 'My Portfolio', icon: FileText },
    { id: 'vault', label: 'Unified Vault', icon: ShieldCheck },
    { id: 'approved', label: 'Approved', icon: CheckCircle2 },
    { id: 'activity', label: 'Action History', icon: History },
    { id: 'profile', label: 'Company Profile (Edit)', icon: UserCheck },
  ],
  institute: [
    { id: 'overview', label: 'Campus Overview', icon: Activity },
    { id: 'public_search', label: 'Public Search', icon: Search },
    { id: 'programs', label: 'Programs & Batches', icon: School },
    { id: 'accreditation', label: 'Affiliation & Orders', icon: FileCheck2 },
    { id: 'portfolio', label: 'My Portfolio', icon: FileText },
    { id: 'vault', label: 'Unified Vault', icon: ShieldCheck },
    { id: 'approved', label: 'Approved', icon: CheckCircle2 },
    { id: 'activity', label: 'Action History', icon: History },
    { id: 'profile', label: 'Campus Profile (Edit)', icon: UserCheck },
  ],
  government: [
    { id: 'overview', label: 'Jurisdiction Overview', icon: Landmark },
    { id: 'public_search', label: 'Public Search', icon: Search },
    { id: 'verifications', label: 'Account Verifications', icon: UserCheck },
    { id: 'schemes', label: 'Schemes & Oversight', icon: Award },
    { id: 'approvals', label: 'Institution Requests', icon: Users },
    { id: 'portfolio', label: 'My Portfolio', icon: FileText },
    { id: 'vault', label: 'Unified Vault', icon: ShieldCheck },
    { id: 'approved', label: 'Approved', icon: CheckCircle2 },
    { id: 'activity', label: 'Action History', icon: History },
    { id: 'profile', label: 'Officer Profile (Edit)', icon: UserCheck },
  ],
}

export default function UserDashboard({ user, onSessionUpdate, onSignOut, onBackHome }) {
  const roleMeta = USER_TYPES.find((r) => r.id === user?.role) || USER_TYPES[0]
  const rawNavItems = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.candidate
  const navItems =
    user?.role === 'government' && user?.profile?.adminTier === 'Local Government'
      ? rawNavItems.filter((item) => item.id !== 'verifications')
      : rawNavItems
  const navStorageKey = `sv_user_active_nav_${user?.id || user?.role || 'user'}`

  const [activeNav, setActiveNavState] = useState(() => {
    try {
      const saved = sessionStorage.getItem(navStorageKey)
      if (saved && navItems.some((item) => item.id === saved)) {
        return saved
      }
    } catch {
      // Ignore storage errors
    }
    return navItems[0]?.id || 'overview'
  })

  const setActiveNav = (navId) => {
    setActiveNavState(navId)
    try {
      sessionStorage.setItem(navStorageKey, navId)
    } catch {
      // Ignore storage errors
    }
  }

  useEffect(() => {
    setActiveNavState((prev) => {
      if (navItems.some((item) => item.id === prev)) return prev
      return navItems[0]?.id || 'overview'
    })
  }, [user?.role])

  useEffect(() => {
    let cancelled = false
    const checkSession = async () => {
      const res = await verifyActiveSessionStillExistsAsync()
      if (cancelled) return
      if (!res.valid) {
        onSignOut()
      } else if (res.session) {
        if (onSessionUpdate) onSessionUpdate(res.session)
        if (res.session.role === 'government' && isAccountVerified(res.session)) {
          syncUsersFromBackend()
        }
      }
    }
    checkSession()
    window.addEventListener('focus', checkSession)
    return () => {
      cancelled = true
      window.removeEventListener('focus', checkSession)
    }
  }, [user?.id, onSignOut, onSessionUpdate])

  if (!isAccountVerified(user)) {
    return (
      <PendingVerificationPage
        user={user}
        onSessionUpdate={onSessionUpdate}
        onSignOut={onSignOut}
        onBackHome={onBackHome}
      />
    )
  }

  const RoleDashboard = DASHBOARD_BY_ROLE[user?.role] || CandidateDashboard

  return (
    <DashboardShell
      theme="light"
      brandTitle="SkillVistaar"
      brandSubtitle="Unified National Skill Portal"
      roleBadge={roleMeta.name}
      user={user}
      navItems={navItems}
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      onBackHome={onBackHome}
      onSignOut={onSignOut}
    >
      {activeNav === 'public_search' ? (
        <PublicAccountsSection
          user={user}
          theme="light"
          onSessionUpdate={onSessionUpdate}
        />
      ) : activeNav === 'portfolio' ? (
        <UserPortfolioSection user={user} onSessionUpdate={onSessionUpdate} />
      ) : activeNav === 'vault' ? (
        <UnifiedVaultSection user={user} theme="light" />
      ) : activeNav === 'approved' ? (
        <ApprovedSection user={user} theme="light" />
      ) : activeNav === 'verifications' ? (
        <AccountVerificationSection verifierUser={user} theme="light" />
      ) : activeNav === 'activity' ? (
        <ActivityHistorySection user={user} theme="light" onNavigate={setActiveNav} />
      ) : (
        <RoleDashboard
          user={user}
          activeTab={activeNav}
          onSessionUpdate={onSessionUpdate}
        />
      )}
    </DashboardShell>
  )
}
