/**
 * Unified India Educational Institution Classification & Governance Taxonomy
 * Expandable 20-category hierarchy (A–T), separate Management & Ownership types,
 * University/Institution types, Affiliation & Record statuses, and Official Sources.
 */

export const INSTITUTION_TAXONOMY = [
  {
    code: 'A',
    category: 'General Education',
    subcategories: [
      'Arts Colleges', 'Science Colleges', 'Commerce Colleges', 'Humanities Colleges',
      'General Degree Colleges', 'Multidisciplinary Colleges', "Women's Colleges",
      "Men's Colleges", 'Co-educational Colleges', 'Evening Colleges',
      'Community Colleges', 'Rural Colleges', 'Urban Colleges',
    ],
  },
  {
    code: 'B',
    category: 'Engineering and Technology',
    subcategories: [
      'Engineering Colleges', 'Polytechnic Colleges', 'Diploma Engineering Colleges',
      'Computer Science Colleges', 'Information Technology Colleges',
      'Mechanical Engineering Colleges', 'Civil Engineering Colleges',
      'Electrical Engineering Colleges', 'Electronics Colleges',
      'Chemical Engineering Colleges', 'Mining Engineering Colleges',
      'Automobile Engineering Colleges', 'Robotics Colleges',
      'Artificial Intelligence Colleges', 'Data Science Colleges', 'Technical Institutes',
    ],
  },
  {
    code: 'C',
    category: 'Medical and Healthcare',
    subcategories: [
      'Medical Colleges', 'Dental Colleges', 'Nursing Colleges', 'Pharmacy Colleges',
      'Physiotherapy Colleges', 'Occupational Therapy Colleges', 'Paramedical Colleges',
      'Allied Health Science Colleges', 'Medical Laboratory Technology Colleges',
      'Radiology Colleges', 'Optometry Colleges', 'Public Health Colleges',
      'Hospital Administration Colleges',
    ],
  },
  {
    code: 'D',
    category: 'AYUSH',
    subcategories: [
      'Ayurveda Colleges', 'Homeopathy Colleges', 'Unani Colleges',
      'Siddha Colleges', 'Yoga Colleges', 'Naturopathy Colleges', 'Sowa-Rigpa Colleges',
    ],
  },
  {
    code: 'E',
    category: 'Agriculture and Allied Sciences',
    subcategories: [
      'Agriculture Colleges', 'Horticulture Colleges', 'Forestry Colleges',
      'Veterinary Colleges', 'Fisheries Colleges', 'Dairy Technology Colleges',
      'Food Technology Colleges', 'Agricultural Engineering Colleges',
      'Animal Husbandry Colleges', 'Agribusiness Management Colleges', 'Sericulture Colleges',
    ],
  },
  {
    code: 'F',
    category: 'Management and Business',
    subcategories: [
      'MBA Colleges', 'BBA Colleges', 'Management Institutes', 'Business Schools',
      'Hotel Management Colleges', 'Tourism Management Colleges', 'Hospitality Colleges',
      'International Business Colleges', 'Entrepreneurship Institutes',
      'Logistics and Supply Chain Management Colleges',
    ],
  },
  {
    code: 'G',
    category: 'Law and Legal Education',
    subcategories: [
      'Government Law Colleges', 'Private Law Colleges', 'National Law Universities',
      'Integrated Law Colleges', 'Legal Studies Colleges', 'Criminal Justice Colleges',
      'Corporate Law Colleges',
    ],
  },
  {
    code: 'H',
    category: 'Education and Teacher Training',
    subcategories: [
      'B.Ed. Colleges', 'M.Ed. Colleges', 'D.El.Ed. Colleges',
      'Elementary Teacher Training Institutes', 'Special Education Colleges',
      'Physical Education Colleges', 'Teacher Training Colleges',
      'Educational Research Institutes',
    ],
  },
  {
    code: 'I',
    category: 'Architecture and Planning',
    subcategories: [
      'Architecture Colleges', 'Interior Architecture Colleges', 'Urban Planning Colleges',
      'Regional Planning Colleges', 'Town Planning Colleges', 'Landscape Architecture Colleges',
    ],
  },
  {
    code: 'J',
    category: 'Design and Creative Education',
    subcategories: [
      'Fashion Design Colleges', 'Interior Design Colleges', 'Graphic Design Colleges',
      'Product Design Colleges', 'Industrial Design Colleges', 'Animation Colleges',
      'Multimedia Colleges', 'Textile Design Colleges', 'Jewellery Design Colleges',
      'Communication Design Colleges',
    ],
  },
  {
    code: 'K',
    category: 'Arts and Performing Arts',
    subcategories: [
      'Fine Arts Colleges', 'Music Colleges', 'Dance Colleges', 'Drama Colleges',
      'Theatre Colleges', 'Film Studies Colleges', 'Photography Colleges',
      'Applied Arts Colleges', 'Sculpture Colleges', 'Cultural Studies Institutes',
    ],
  },
  {
    code: 'L',
    category: 'Commerce and Finance',
    subcategories: [
      'Commerce Colleges', 'Accounting Colleges', 'Finance Colleges', 'Banking Colleges',
      'Economics Colleges', 'Taxation Colleges', 'Insurance Colleges',
      'Financial Management Colleges',
    ],
  },
  {
    code: 'M',
    category: 'Computer and Digital Education',
    subcategories: [
      'BCA Colleges', 'MCA Colleges', 'Computer Application Colleges',
      'Cybersecurity Colleges', 'Software Development Colleges',
      'Cloud Computing Colleges', 'Networking Colleges', 'Digital Technology Institutes',
    ],
  },
  {
    code: 'N',
    category: 'Journalism and Communication',
    subcategories: [
      'Journalism Colleges', 'Mass Communication Colleges', 'Media Studies Colleges',
      'Public Relations Colleges', 'Advertising Colleges', 'Broadcasting Colleges',
      'Digital Media Colleges',
    ],
  },
  {
    code: 'O',
    category: 'Science and Research',
    subcategories: [
      'Physics Institutes', 'Chemistry Institutes', 'Mathematics Institutes',
      'Biology Institutes', 'Biotechnology Institutes', 'Microbiology Institutes',
      'Environmental Science Institutes', 'Statistics Institutes',
      'Space Science Institutes', 'Nanotechnology Institutes', 'Research Institutes',
    ],
  },
  {
    code: 'P',
    category: 'Social Sciences and Humanities',
    subcategories: [
      'Psychology Colleges', 'Sociology Colleges', 'Political Science Colleges',
      'History Colleges', 'Geography Colleges', 'Anthropology Colleges',
      'Social Work Colleges', 'International Relations Colleges',
      'Public Administration Colleges', 'Development Studies Colleges',
    ],
  },
  {
    code: 'Q',
    category: 'Defence and Aviation',
    subcategories: [
      'Defence Studies Institutions', 'Military Education Institutions',
      'Aviation Colleges', 'Aeronautical Engineering Colleges',
      'Pilot Training Institutions', 'Maritime Studies Colleges',
      'Nautical Science Colleges', 'Merchant Navy Training Institutes',
    ],
  },
  {
    code: 'R',
    category: 'Sports and Physical Education',
    subcategories: [
      'Physical Education Colleges', 'Sports Science Colleges',
      'Sports Management Colleges', 'Sports Coaching Institutes',
      'Sports Research Institutes', 'Yoga Education Colleges',
    ],
  },
  {
    code: 'S',
    category: 'Languages and Traditional Studies',
    subcategories: [
      'Sanskrit Colleges', 'Hindi Colleges', 'English Colleges',
      'Foreign Language Colleges', 'Regional Language Colleges',
      'Islamic Studies Colleges', 'Buddhist Studies Colleges',
      'Pali and Prakrit Colleges', 'Classical Studies Colleges',
      'Traditional Knowledge Institutes',
    ],
  },
  {
    code: 'T',
    category: 'Vocational and Skill Education',
    subcategories: [
      'Vocational Colleges', 'Skill Development Institutes',
      'Industrial Training Institutes (ITI)', 'Advanced Vocational Training Institutes',
      'Community Skill Colleges', 'Apprenticeship Training Institutions',
      'Sector Skill Training Institutes', 'Technical Skill Institutes',
    ],
  },
]

export const INSTITUTION_CATEGORIES_LIST = INSTITUTION_TAXONOMY.map((t) => t.category)

export const INSTITUTION_MANAGEMENT_TYPES = [
  'Central Government',
  'State Government',
  'District Government',
  'Local Government',
  'Public Sector Undertaking (PSU)',
  'Government University Managed',
  'Government Autonomous',
  'Government Aided',
  'Private Unaided',
  'Private Trust Managed',
  'Private Society Managed',
  'Private Company Managed',
  'Private Minority Managed',
  'Public-Private Partnership (PPP)',
  'Cooperative Managed',
  'NGO Managed',
  'Other Management Types',
]

export const INSTITUTION_OWNERSHIP_TYPES = [
  'Central Government Owned',
  'State Government Owned',
  'Local Body / Municipal Owned',
  'Public Sector / Statutory Body',
  'Private Trust / Society',
  'Private Company (Section 8 / Corporate)',
  'Minority Educational Trust',
  'Joint Venture / PPP',
  'Cooperative',
]

export const UNIVERSITY_INSTITUTION_TYPES = [
  'Central Universities',
  'State Universities',
  'Private Universities',
  'Deemed-to-be Universities',
  'Open Universities',
  'Agricultural Universities',
  'Technical Universities',
  'Medical Universities',
  'Health Science Universities',
  'Law Universities',
  'Research Universities',
  'International Institutions',
  'Autonomous Colleges',
  'Affiliated Colleges',
  'Constituent Colleges',
  'University Departments',
  'University Off-Campus Centres',
  'Postgraduate Centres',
  'Standalone Institutions',
  'Recognised Institutions',
]

export const NATIONAL_INSTITUTION_CLASSIFICATIONS = [
  'IIT', 'NIT', 'IIIT', 'IIM', 'AIIMS', 'IISc',
  'IISER', 'NLU', 'NIFT', 'NID', 'NIPER', 'ISI', 'SPA',
]

export const INSTITUTION_RECORD_STATUSES = [
  'Listed',
  'Registration Requested',
  'Registration Pending',
  'Documents Submitted',
  'Verification Pending',
  'Verified',
  'Rejected',
  'Suspended',
  'Inactive',
  'Closed',
]

export const AFFILIATION_STATUSES = [
  'Verified',
  'Pending Verification',
  'Temporarily Affiliated',
  'Affiliation Expired',
  'Affiliation Suspended',
  'Affiliation Withdrawn',
  'Not Verified',
]

export const OFFICIAL_DATA_SOURCES = [
  { id: 'aishe', name: 'AISHE – All India Survey on Higher Education', url: 'https://aishe.gov.in/', cadence: 'Yearly', availability: 'Official Portal / Directory' },
  { id: 'ugc', name: 'UGC – University Grants Commission', url: 'https://www.ugc.gov.in/', cadence: 'Weekly', availability: 'Public University & College Lists' },
  { id: 'aicte', name: 'AICTE – All India Council for Technical Education', url: 'https://www.aicte.gov.in/', cadence: 'Weekly', availability: 'Approved Institutes Directory' },
  { id: 'nmc', name: 'NMC – National Medical Commission', url: 'https://www.nmc.org.in/', cadence: 'Monthly', availability: 'College & Seat Matrix Directory' },
  { id: 'dci', name: 'DCI – Dental Council of India', url: 'https://dciindia.gov.in/', cadence: 'Monthly', availability: 'Official Directory' },
  { id: 'pci', name: 'PCI – Pharmacy Council of India', url: 'https://www.pci.nic.in/', cadence: 'Monthly', availability: 'Approved Institutions List' },
  { id: 'inc', name: 'INC – Indian Nursing Council', url: 'https://www.indiannursingcouncil.org/', cadence: 'Monthly', availability: 'State-wise List' },
  { id: 'bci', name: 'BCI – Bar Council of India', url: 'https://www.barcouncilofindia.org/', cadence: 'Monthly', availability: 'Approved Law Colleges' },
  { id: 'ncte', name: 'NCTE – National Council for Teacher Education', url: 'https://ncte.gov.in/', cadence: 'Monthly', availability: 'Recognised Institutions' },
  { id: 'coa', name: 'CoA – Council of Architecture', url: 'https://www.coa.gov.in/', cadence: 'Monthly', availability: 'Approved Institutions' },
  { id: 'vci', name: 'VCI – Veterinary Council of India', url: 'https://vci.dadf.gov.in/', cadence: 'Yearly', availability: 'Recognised Colleges' },
  { id: 'icar', name: 'ICAR – Indian Council of Agricultural Research', url: 'https://icar.org.in/', cadence: 'Yearly', availability: 'Agricultural Universities Directory' },
  { id: 'state_he', name: 'State Higher Education Departments & Affiliating Universities', url: null, cadence: 'Daily', availability: 'Notifications & Affiliation Lists' },
]

export const SYNC_SCHEDULES = [
  { id: 'daily', frequency: 'Daily', scope: 'Official notifications & updated university directories', enabled: true, lastRun: '2026-12-04T06:00:00Z', status: 'Success' },
  { id: 'weekly', frequency: 'Weekly', scope: 'University affiliation & newly approved college lists (UGC / AICTE)', enabled: true, lastRun: '2026-12-01T02:00:00Z', status: 'Success' },
  { id: 'monthly', frequency: 'Monthly', scope: 'Comprehensive reconciliation across regulatory authorities', enabled: true, lastRun: '2026-12-01T01:00:00Z', status: 'Success' },
  { id: 'yearly', frequency: 'Yearly', scope: 'Full AISHE annual master dataset reconciliation', enabled: true, lastRun: '2026-01-15T00:00:00Z', status: 'Success' },
]

export const EXCLUDED_AFFILIATION_TYPES = [
  'Private Universities',
  'Deemed-to-be Universities',
  'Unaffiliated / Coaching / Tuition',
]

export function checkUniversityEligibility(university) {
  if (!university) {
    return { eligible: false, reason: 'No affiliating government university specified (sent to Pending Review).' }
  }
  if (!university.governmentEstablishmentStatus || !university.affiliatingAuthorityStatus) {
    return { eligible: false, reason: 'University lacks verified government affiliating authority.' }
  }
  if (EXCLUDED_AFFILIATION_TYPES.includes(university.universityType)) {
    return { eligible: false, reason: `${university.universityType} are excluded from government-affiliated college registry.` }
  }
  return { eligible: true, reason: 'Verified government affiliating authority.' }
}

