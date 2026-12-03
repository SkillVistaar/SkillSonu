import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { USER_TYPES } from '../data/userTypes'

export default function LandingPage({ onNavigateSignup }) {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="px-6 pt-16 pb-20 sm:pt-24 sm:pb-28 max-w-5xl mx-auto text-center">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 mb-6">
          Unified National Skill Portal
        </span>

        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-surface-900 leading-tight">
          SkillVistaar for{' '}
          <span className="text-blue-600">every type of user</span>
        </h1>

        <p className="mt-5 text-base sm:text-lg text-surface-600 max-w-2xl mx-auto leading-relaxed">
          Whether you are joining as a candidate, employer, institute, trainer,
          or government agency, start with a tailored onboarding flow.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => onNavigateSignup('candidate')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0b132b] hover:bg-[#152042] text-white text-sm font-medium shadow-sm transition-colors"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <a
            href="#roles"
            className="inline-flex items-center px-5 py-2.5 rounded-lg bg-white hover:bg-surface-100 text-surface-700 text-sm font-medium border border-surface-200 transition-colors"
          >
            Explore User Types
          </a>
        </div>
      </section>

      {/* User Types Grid */}
      <section id="roles" className="px-6 py-16 bg-white border-y border-surface-200">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-surface-900">
              Choose how you use the platform
            </h2>
            <p className="mt-2 text-sm sm:text-base text-surface-600">
              Select a role below to create an account tailored to your workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {USER_TYPES.map((role) => {
              const Icon = role.icon
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => onNavigateSignup(role.id)}
                  className="group text-left p-6 rounded-xl border border-surface-200 bg-surface-50/50 hover:bg-white hover:border-brand-300 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center mb-4 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-medium text-brand-600 uppercase tracking-wider">
                      {role.tagline}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-surface-900">
                      {role.name}
                    </h3>
                    <p className="mt-2 text-sm text-surface-600 leading-relaxed">
                      {role.description}
                    </p>
                  </div>

                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 group-hover:gap-2 transition-all">
                    <span>Sign up as {role.name}</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Simple Highlights */}
      <section className="px-6 py-16 max-w-5xl mx-auto w-full">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              title: 'Role-Based Onboarding',
              desc: 'Each user type gets a tailored signup flow and relevant workspace fields.',
            },
            {
              title: 'Unified Access',
              desc: 'One clean entry point for individuals, teams, creators, and partners.',
            },
            {
              title: 'Ready to Scale',
              desc: 'Modular structure so you can connect your backend API whenever ready.',
            },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-surface-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-surface-600">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

