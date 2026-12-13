import { useState } from 'react'
import { CheckCircle2, History, Home, Search, ShieldCheck, UserCheck, Users } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import AdminHomeSection from '../components/AdminHomeSection'
import AdminUsersSection from '../components/AdminUsersSection'
import AccountVerificationSection from '../components/AccountVerificationSection'
import ApprovedSection from '../components/ApprovedSection'
import UnifiedVaultSection from '../components/UnifiedVaultSection'
import ActivityHistorySection from '../components/ActivityHistorySection'
import PublicAccountsSection from '../components/PublicAccountsSection'

const ADMIN_NAV = [
  { id: 'overview', label: 'Home', icon: Home },
  { id: 'users', label: 'All Platform Users', icon: Users },
  { id: 'public_search', label: 'Public Search', icon: Search },
  { id: 'verifications', label: 'Account Verifications', icon: UserCheck },
  { id: 'vault', label: 'Unified Vault', icon: ShieldCheck },
  { id: 'approved', label: 'Approved', icon: CheckCircle2 },
  { id: 'activity', label: 'Action History', icon: History },
]

const ADMIN_NAV_KEY = 'sv_admin_active_nav'

export default function AdminDashboard({ adminUser, onSignOut, onBackPortal }) {
  const [activeNav, setActiveNavState] = useState(() => {
    try {
      const saved = sessionStorage.getItem(ADMIN_NAV_KEY)
      if (saved && ADMIN_NAV.some((item) => item.id === saved)) {
        return saved
      }
    } catch {
      // Ignore storage errors
    }
    return 'overview'
  })

  const setActiveNav = (navId) => {
    setActiveNavState(navId)
    try {
      sessionStorage.setItem(ADMIN_NAV_KEY, navId)
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <DashboardShell
      theme="dark"
      brandTitle="SkillVistaar"
      brandSubtitle="Central Command Center"
      roleBadge="ROOT ACCESS"
      user={adminUser}
      navItems={ADMIN_NAV}
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      onBackHome={onBackPortal}
      onSignOut={onSignOut}
    >
      {activeNav === 'overview' ? (
        <AdminHomeSection adminUser={adminUser} onNavigate={setActiveNav} />
      ) : activeNav === 'users' ? (
        <AdminUsersSection />
      ) : activeNav === 'public_search' ? (
        <PublicAccountsSection user={adminUser} theme="dark" />
      ) : activeNav === 'verifications' ? (
        <AccountVerificationSection verifierUser={adminUser} theme="dark" />
      ) : activeNav === 'vault' ? (
        <UnifiedVaultSection user={adminUser} theme="dark" />
      ) : activeNav === 'approved' ? (
        <ApprovedSection user={adminUser} theme="dark" />
      ) : activeNav === 'activity' ? (
        <ActivityHistorySection user={adminUser} theme="dark" onNavigate={setActiveNav} />
      ) : (
        <AdminHomeSection adminUser={adminUser} onNavigate={setActiveNav} />
      )}
    </DashboardShell>
  )
}
