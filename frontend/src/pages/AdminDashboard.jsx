import { useState } from 'react'
import { CheckCircle2, History, Home, ShieldCheck, UserCheck, Users } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import AdminHomeSection from '../components/AdminHomeSection'
import AdminUsersSection from '../components/AdminUsersSection'
import AccountVerificationSection from '../components/AccountVerificationSection'
import ApprovedSection from '../components/ApprovedSection'
import UnifiedVaultSection from '../components/UnifiedVaultSection'
import ActivityHistorySection from '../components/ActivityHistorySection'

const ADMIN_NAV = [
  { id: 'overview', label: 'Home', icon: Home },
  { id: 'users', label: 'All Platform Users', icon: Users },
  { id: 'verifications', label: 'Account Verifications', icon: UserCheck },
  { id: 'vault', label: 'Unified Vault', icon: ShieldCheck },
  { id: 'approved', label: 'Approved', icon: CheckCircle2 },
  { id: 'activity', label: 'Action History', icon: History },
]

export default function AdminDashboard({ adminUser, onSignOut, onBackPortal }) {
  const [activeNav, setActiveNav] = useState('overview')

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
