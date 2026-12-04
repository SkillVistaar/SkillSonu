/**
 * Unified India School Master Taxonomy, Management, Education Levels,
 * Boards Master, Official Sources, and Recognition Eligibility Rules.
 */

export const SCHOOL_TAXONOMY = [
  {
    code: 'A',
    category: 'Pre-Primary Schools',
    subcategories: [
      'Nursery Schools', 'Pre-Nursery Schools', 'Kindergarten Schools',
      'Lower Kindergarten (LKG)', 'Upper Kindergarten (UKG)', 'Montessori Schools',
      'Early Childhood Education Centres', 'Balvatika Schools', 'Pre-Primary Sections',
    ],
  },
  {
    code: 'B',
    category: 'Primary Schools',
    subcategories: [
      'Primary Schools (Class 1–5)', 'Lower Primary Schools', 'Government Primary Schools',
      'Private Primary Schools', 'Rural Primary Schools', 'Urban Primary Schools',
      'Co-Educational Primary Schools', "Boys' Primary Schools", "Girls' Primary Schools",
      'Minority Primary Schools',
    ],
  },
  {
    code: 'C',
    category: 'Upper Primary / Middle Schools',
    subcategories: [
      'Upper Primary Schools', 'Middle Schools (Class 6–8)', 'Government Middle Schools',
      'Private Middle Schools', 'Rural Middle Schools', 'Urban Middle Schools',
      'Composite Primary and Middle Schools',
    ],
  },
  {
    code: 'D',
    category: 'Secondary Schools',
    subcategories: [
      'Secondary Schools (Class 9–10)', 'Government Secondary Schools', 'Private Secondary Schools',
      'State Board Secondary Schools', 'CBSE Secondary Schools', 'ICSE Secondary Schools',
      'Rural Secondary Schools', 'Urban Secondary Schools', 'Composite Secondary Schools',
    ],
  },
  {
    code: 'E',
    category: 'Higher Secondary / Senior Secondary Schools',
    subcategories: [
      'Higher Secondary Schools (Class 11–12)', 'Senior Secondary Schools',
      'Intermediate Colleges / Schools', 'Government Senior Secondary Schools',
      'Private Senior Secondary Schools', 'Science Stream Schools', 'Commerce Stream Schools',
      'Arts / Humanities Stream Schools', 'Vocational Stream Schools',
      'Integrated Secondary and Senior Secondary Schools',
    ],
  },
  {
    code: 'F',
    category: 'Government Schools',
    subcategories: [
      'Central Government Schools', 'State Government Schools', 'District Government Schools',
      'Local Body Schools', 'Municipal Corporation Schools', 'Municipal Council Schools',
      'Panchayat Schools', 'Zila Parishad Schools', 'Government Model Schools',
      'Government Residential Schools', 'Government Tribal Schools',
      "Government Girls' Schools", "Government Boys' Schools", 'Government Co-Educational Schools',
    ],
  },
  {
    code: 'G',
    category: 'Central Government School Systems',
    subcategories: [
      'Kendriya Vidyalaya Sangathan (KVS)', 'Jawahar Navodaya Vidyalaya (JNV)',
      'Sainik Schools', 'Eklavya Model Residential Schools (EMRS)',
      'Central Tibetan Schools Administration', 'Other Eligible Central Government School Systems',
    ],
  },
  {
    code: 'H',
    category: 'Private Schools',
    subcategories: [
      'Private Unaided Schools', 'Private Aided Schools', 'Private Trust-Managed Schools',
      'Society-Managed Schools', 'Company-Managed Schools', 'Minority-Managed Schools',
      'International Schools', 'Independent Schools', 'Private Residential Schools',
      'Private Day Schools', 'Private Boarding Schools', 'Private Co-Educational Schools',
      "Private Boys' Schools", "Private Girls' Schools",
    ],
  },
  {
    code: 'I',
    category: 'Board-Specific Schools',
    subcategories: [
      'CBSE Schools', 'CISCE / ICSE Schools', 'ISC Schools', 'State Board Schools',
      'NIOS Study Centres and Accredited Institutions', 'IB Schools',
      'Cambridge International Schools', 'Other Recognised International Curriculum Schools',
    ],
  },
  {
    code: 'J',
    category: 'Residential and Boarding Schools',
    subcategories: [
      'Government Residential Schools', 'Private Residential Schools', 'Full Boarding Schools',
      'Day Boarding Schools', 'Tribal Residential Schools', "Girls' Residential Schools",
      "Boys' Residential Schools", 'Co-Educational Residential Schools', 'Ashram Schools',
      'Jawahar Navodaya Vidyalayas', 'Sainik Schools', 'Military Schools',
    ],
  },
  {
    code: 'K',
    category: 'Special Education Schools',
    subcategories: [
      'Schools for Students with Visual Impairment', 'Schools for Students with Hearing Impairment',
      'Schools for Students with Intellectual Disabilities', 'Schools for Students with Physical Disabilities',
      'Schools for Students with Multiple Disabilities', 'Inclusive Education Schools',
      'Special Needs Education Schools',
    ],
  },
  {
    code: 'L',
    category: 'Vocational and Skill-Based Schools',
    subcategories: [
      'Vocational Schools', 'Skill-Based Secondary Schools', 'Technical Secondary Schools',
      'Industrial Skill Schools', 'Agriculture-Based Schools', 'Computer Education Schools',
      'Vocational Higher Secondary Schools', 'NSQF-Aligned Schools',
    ],
  },
  {
    code: 'M',
    category: 'Specialised Schools',
    subcategories: [
      'Sports Schools', 'Military Schools', 'Defence Schools', 'Aviation-Focused Schools',
      'Agriculture Schools', 'Science-Focused Schools', 'Mathematics-Focused Schools',
      'Arts Schools', 'Music Schools', 'Dance Schools', 'Language Schools', 'Sanskrit Schools',
      'Religious Studies Schools', 'Tribal Education Schools', 'Gurukul Schools',
      'Vedic Schools', 'Alternative Education Schools',
    ],
  },
  {
    code: 'N',
    category: 'Open and Distance Schooling',
    subcategories: [
      'Open Schools', 'State Open School Institutions', 'NIOS Accredited Institutions',
      'Recognised Distance Education Study Centres', 'Alternative Learning Schools',
    ],
  },
]

export const SCHOOL_CATEGORIES_LIST = SCHOOL_TAXONOMY.map((t) => t.category)

export const SCHOOL_MANAGEMENT_TYPES = [
  'Central Government',
  'State Government',
  'District Government',
  'Local Government',
  'Municipal Corporation',
  'Municipal Council',
  'Panchayat',
  'Zila Parishad',
  'Government Society Managed',
  'Government Department Managed',
  'Government-Aided',
  'Private Unaided',
  'Private Trust Managed',
  'Private Society Managed',
  'Private Company Managed',
  'Minority Managed',
  'NGO Managed',
  'Cooperative Managed',
  'Public-Private Partnership',
  'Other Management Types',
]

export const SCHOOL_OWNERSHIP_TYPES = [
  'Central Government Owned',
  'State Government Owned',
  'District / Local Body Owned',
  'Municipal / Panchayat Owned',
  'Government Autonomous Society',
  'Private Educational Trust',
  'Private Registered Society',
  'Private Section 8 / Company',
  'Minority Trust / Society',
  'NGO / Cooperative',
]

export const SCHOOL_EDUCATION_LEVELS = [
  { id: 'pre-primary', label: 'Pre-Primary', defaultClasses: 'Nursery – UKG / Balvatika' },
  { id: 'primary', label: 'Primary', defaultClasses: 'Class 1 – 5' },
  { id: 'upper-primary', label: 'Upper Primary', defaultClasses: 'Class 6 – 8' },
  { id: 'middle', label: 'Middle', defaultClasses: 'Class 6 – 8' },
  { id: 'secondary', label: 'Secondary', defaultClasses: 'Class 9 – 10' },
  { id: 'higher-secondary', label: 'Higher Secondary', defaultClasses: 'Class 11 – 12' },
  { id: 'senior-secondary', label: 'Senior Secondary', defaultClasses: 'Class 11 – 12' },
  { id: 'composite', label: 'Composite School', defaultClasses: 'Nursery / Class 1 – 12' },
]

export const EDUCATION_BOARDS_MASTER = [
  { id: 'CBSE', name: 'CBSE – Central Board of Secondary Education', scope: 'National' },
  { id: 'CISCE', name: 'CISCE – Council for the Indian School Certificate Examinations (ICSE / ISC)', scope: 'National' },
  { id: 'NIOS', name: 'NIOS – National Institute of Open Schooling', scope: 'National (Open)' },
  { id: 'BSEB', name: 'Bihar School Examination Board (BSEB)', scope: 'State (Bihar)' },
  { id: 'UPMSP', name: 'Uttar Pradesh Madhyamik Shiksha Parishad (UPMSP)', scope: 'State (Uttar Pradesh)' },
  { id: 'MSBSHSE', name: 'Maharashtra State Board of Secondary & Higher Secondary Education', scope: 'State (Maharashtra)' },
  { id: 'WBBSE', name: 'West Bengal Board of Secondary Education / WBCHSE', scope: 'State (West Bengal)' },
  { id: 'JAC', name: 'Jharkhand Academic Council (JAC)', scope: 'State (Jharkhand)' },
  { id: 'RBSE', name: 'Board of Secondary Education, Rajasthan (RBSE)', scope: 'State (Rajasthan)' },
  { id: 'MPBSE', name: 'Madhya Pradesh Board of Secondary Education (MPBSE)', scope: 'State (Madhya Pradesh)' },
  { id: 'BSE-ODISHA', name: 'Board of Secondary Education, Odisha / CHSE', scope: 'State (Odisha)' },
  { id: 'TNBSE', name: 'Tamil Nadu State Board of School Examinations', scope: 'State (Tamil Nadu)' },
  { id: 'KBPE', name: 'Kerala Board of Public Examinations (KBPE / DHSE)', scope: 'State (Kerala)' },
  { id: 'KSEAB', name: 'Karnataka School Examination and Assessment Board (KSEAB)', scope: 'State (Karnataka)' },
  { id: 'BSEAP', name: 'Andhra Pradesh Board of Secondary / Intermediate Education', scope: 'State (Andhra Pradesh)' },
  { id: 'TSBSE', name: 'Telangana State Board of Secondary / Intermediate Education', scope: 'State (Telangana)' },
  { id: 'SEBA', name: 'Board of Secondary Education, Assam (SEBA / AHSEC)', scope: 'State (Assam)' },
  { id: 'PSEB', name: 'Punjab School Education Board (PSEB)', scope: 'State (Punjab)' },
  { id: 'HBSE', name: 'Board of School Education Haryana (HBSE)', scope: 'State (Haryana)' },
  { id: 'HPBOSE', name: 'Himachal Pradesh Board of School Education (HPBOSE)', scope: 'State (Himachal Pradesh)' },
  { id: 'UBSE', name: 'Uttarakhand Board of School Education (UBSE)', scope: 'State (Uttarakhand)' },
  { id: 'CGBSE', name: 'Chhattisgarh Board of Secondary Education (CGBSE)', scope: 'State (Chhattisgarh)' },
  { id: 'GSEB', name: 'Gujarat Secondary and Higher Secondary Education Board (GSEB)', scope: 'State (Gujarat)' },
  { id: 'JKBOSE', name: 'Jammu & Kashmir Board of School Education (JKBOSE)', scope: 'UT (Jammu & Kashmir)' },
  { id: 'IB', name: 'International Baccalaureate (IB)', scope: 'International' },
  { id: 'CAMBRIDGE', name: 'Cambridge Assessment International Education', scope: 'International' },
  { id: 'OTHER-STATE', name: 'Other State / UT School Education Board', scope: 'State / UT' },
]

export const SCHOOL_DATA_SOURCES = [
  { id: 'udise', name: 'UDISE+ – Unified District Information System for Education Plus', url: 'https://udiseplus.gov.in/', cadence: 'Yearly', availability: 'National School Registry Portal' },
  { id: 'moe', name: 'Ministry of Education / Dept. of School Education & Literacy', url: 'https://www.education.gov.in/', cadence: 'Monthly', availability: 'Official Policy & Directories' },
  { id: 'cbse', name: 'CBSE – Official Affiliated Schools Directory', url: 'https://www.cbse.gov.in/', cadence: 'Weekly', availability: 'Affiliated Schools List' },
  { id: 'cisce', name: 'CISCE – Official School Directory', url: 'https://cisce.org/', cadence: 'Weekly', availability: 'Affiliated Schools Directory' },
  { id: 'nios', name: 'NIOS – Official Accredited Institutions Directory', url: 'https://nios.ac.in/', cadence: 'Monthly', availability: 'Study Centres Directory' },
  { id: 'kvs', name: 'Kendriya Vidyalaya Sangathan (KVS)', url: 'https://kvsangathan.nic.in/', cadence: 'Monthly', availability: 'Official Vidyalaya Directory' },
  { id: 'nvs', name: 'Navodaya Vidyalaya Samiti (NVS)', url: 'https://navodaya.gov.in/', cadence: 'Monthly', availability: 'Official JNV Directory' },
  { id: 'state_ed', name: 'State Education Departments & School Directorates', url: null, cadence: 'Daily', availability: 'Recognition & State Notifications' },
]

export const SCHOOL_SYNC_SCHEDULES = [
  { id: 'daily', frequency: 'Daily', scope: 'Official State/Central education notifications', enabled: true, lastRun: '2026-12-04T06:00:00Z', status: 'Success' },
  { id: 'weekly', frequency: 'Weekly', scope: 'Updated CBSE / CISCE / Board school directories', enabled: true, lastRun: '2026-12-01T02:00:00Z', status: 'Success' },
  { id: 'monthly', frequency: 'Monthly', scope: 'Reconcile State & Central school directories (KVS / NVS / NIOS)', enabled: true, lastRun: '2026-12-01T01:00:00Z', status: 'Success' },
  { id: 'yearly', frequency: 'Yearly', scope: 'Full UDISE+ national school dataset reconciliation', enabled: true, lastRun: '2026-01-15T00:00:00Z', status: 'Success' },
]

export const SCHOOL_EXCLUDED_KEYWORDS = [
  'coaching',
  'tuition',
  'test prep',
  'tutorials',
  'study circle',
]

export function checkSchoolRecognitionEligibility({ schoolName = '', recognitionAuthority = '', udiseCode = '' }) {
  const lowered = schoolName.toLowerCase()
  if (SCHOOL_EXCLUDED_KEYWORDS.some((kw) => lowered.includes(kw))) {
    return { eligible: false, reason: 'Excluded: coaching / tuition / ordinary training center.' }
  }
  if (!recognitionAuthority && !udiseCode) {
    return { eligible: false, reason: 'Missing Government Recognition Authority or UDISE+ Code (routed to Pending Review).' }
  }
  return { eligible: true, reason: 'Eligible recognised school record.' }
}

