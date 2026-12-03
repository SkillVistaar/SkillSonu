import { User, Factory, School, Presentation, Landmark } from 'lucide-react'

export const USER_TYPES = [
  {
    id: 'candidate',
    name: 'Candidate',
    tagline: 'Job seekers & learners',
    description: 'Build your skill profile, discover opportunities, and get certified.',
    icon: User,
    fields: [
      { name: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Enter your full name', required: true },
      { name: 'dob', label: 'Date of Birth', type: 'date', placeholder: 'Select your date of birth', required: true },
      { name: 'territory', label: 'Home Territory', type: 'territory', required: true },
      { name: 'email', label: 'Email Address', type: 'email', placeholder: 'candidate@example.com', required: true },
      { name: 'password', label: 'Password', type: 'password', placeholder: 'Minimum 8 characters', required: true },
    ],
  },
  {
    id: 'employer',
    name: 'Employer',
    tagline: 'Companies & recruiters',
    description: 'Post openings, verify candidate skills, and hire talent.',
    icon: Factory,
    fields: [
      { name: 'companyName', label: 'Company Name', type: 'text', placeholder: 'Acme Industries Ltd.', required: true },
      { name: 'foundedDate', label: 'Incorporation Date', type: 'date', placeholder: 'Select incorporation date', required: true },
      { name: 'email', label: 'Work Email Address', type: 'email', placeholder: 'hr@company.com', required: true },
      { name: 'password', label: 'Password', type: 'password', placeholder: 'Minimum 8 characters', required: true },
    ],
  },
  {
    id: 'institute',
    name: 'Institute',
    tagline: 'Training & academic centers',
    description: 'Manage batches, accreditations, and student placements.',
    icon: School,
    fields: [
      { name: 'instituteName', label: 'Institute Name', type: 'text', placeholder: 'National Skill Institute', required: true },
      { name: 'establishedDate', label: 'Established Date', type: 'date', placeholder: 'Select established date', required: true },
      { name: 'territory', label: 'Center Territory', type: 'territory', required: true },
      { name: 'email', label: 'Official Email Address', type: 'email', placeholder: 'admin@institute.edu', required: true },
      { name: 'password', label: 'Password', type: 'password', placeholder: 'Minimum 8 characters', required: true },
    ],
  },
  {
    id: 'trainer',
    name: 'Trainer',
    tagline: 'Mentors & assessors',
    description: 'Deliver courses, assess learners, and track cohort progress.',
    icon: Presentation,
    fields: [
      { name: 'fullName', label: 'Trainer Full Name', type: 'text', placeholder: 'Enter your full name', required: true },
      { name: 'dob', label: 'Date of Birth', type: 'date', placeholder: 'Select your date of birth', required: true },
      { name: 'territory', label: 'Training Territory', type: 'territory', required: true },
      { name: 'email', label: 'Email Address', type: 'email', placeholder: 'trainer@example.com', required: true },
      { name: 'password', label: 'Password', type: 'password', placeholder: 'Minimum 8 characters', required: true },
    ],
  },
  {
    id: 'government',
    name: 'Government',
    tagline: 'Departments & agencies',
    description: 'Oversee skill programs, compliance, and regional analytics.',
    icon: Landmark,
    fields: [
      { name: 'departmentName', label: 'Department / Agency Name', type: 'text', placeholder: 'Ministry / State Skill Mission', required: true },
      { name: 'effectiveDate', label: 'Order / Effective Date', type: 'date', placeholder: 'Select effective date', required: true },
      { name: 'territory', label: 'Jurisdiction Territory', type: 'territory', required: true },
      { name: 'email', label: 'Official Gov Email', type: 'email', placeholder: 'officer@gov.in', required: true },
      { name: 'password', label: 'Password', type: 'password', placeholder: 'Minimum 8 characters', required: true },
    ],
  },
]
