/**
 * SkillVistaar Platform-Wide Master Data & Taxonomy System
 * Organized, categorized lists mapped to:
 * Candidate, Employer, Institute, Trainer (Teachers), and Government.
 */

import {
  COLLEGES_DIRECTORY,
  GROUPED_COLLEGES,
} from './collegesDirectory'
import {
  INSTITUTION_CATEGORIES_LIST as COLLEGE_CATEGORIES,
  INSTITUTION_OWNERSHIP_TYPES as COLLEGE_OWNERSHIPS,
} from './institutionTaxonomy'

export {
  COLLEGE_CATEGORIES,
  COLLEGE_OWNERSHIPS,
  COLLEGES_DIRECTORY,
  GROUPED_COLLEGES,
}

export const INDUSTRY_SECTORS = [
  'Agriculture & Allied Activities',
  'Apparel, Made-Ups & Home Furnishing',
  'Automotive & EV Mobility',
  'Aviation & Aerospace',
  'Banking, Financial Services & Insurance (BFSI)',
  'Beauty & Wellness',
  'Capital Goods & Heavy Engineering',
  'Chemicals, Petrochemicals & Pharmaceuticals',
  'Construction, Real Estate & Infrastructure',
  'Domestic Workers & Care Economy',
  'Education, EdTech & Skill Training',
  'Electronics & Hardware Manufacturing',
  'Food Processing & Cold Chain',
  'Furniture & Fittings',
  'Gems & Jewellery',
  'Green Jobs, Renewable Energy & Environment',
  'Handicrafts & Carpet',
  'Healthcare & Allied Medical Services',
  'Hydrocarbon, Oil & Gas',
  'Iron, Steel & Metallurgy',
  'IT, ITeS, Software & Data',
  'Leather & Footwear',
  'Life Sciences & Biotechnology',
  'Logistics, Supply Chain & Warehousing',
  'Management, Entrepreneurship & Professional Services',
  'Media, Entertainment & Animation',
  'Mining & Quarrying',
  'Paints, Coatings & Chemicals',
  'Plumbing & Sanitary Systems',
  'Power & Utilities',
  'Public Administration & Governance',
  'Retail & E-Commerce',
  'Rubber, Chemical & Polymer',
  'Security & Private Guarding',
  'Sports, Physical Education & Fitness',
  'Telecom & Networking',
  'Textiles & Handloom',
  'Tourism, Hospitality & Culinary',
  'Water Management & Sanitation',
]

export const OCCUPATION_LIST = [
  {
    group: 'IT, Software & Digital',
    items: [
      'Software Developer / Full-Stack Engineer',
      'Frontend / UI-UX Developer',
      'Backend / API Engineer',
      'Mobile App Developer (Android / iOS)',
      'Data Analyst / Business Intelligence Analyst',
      'Data Scientist / AI-ML Engineer',
      'Cloud & DevOps Engineer',
      'Cybersecurity Analyst',
      'QA / Software Test Engineer',
      'IT Support / Helpdesk Technician',
      'Network & Systems Administrator',
      'Digital Marketing Specialist',
    ],
  },
  {
    group: 'Manufacturing, Engineering & Trades',
    items: [
      'CNC Machine Operator / Programmer',
      'Electrician (Domestic / Industrial)',
      'Fitter / Mechanical Technician',
      'Welder (Arc / MIG / TIG)',
      'Automotive Service Technician / EV Mechanic',
      'Electronics Assembly & PCB Technician',
      'HVAC / Refrigeration Technician',
      'Plumber / Pipe Fitter',
      'Solar PV Installer & Maintenance Technician',
      'Quality Control Inspector',
      'Production Supervisor / Line Manager',
      'CAD / CAM Draftsperson',
    ],
  },
  {
    group: 'Healthcare & Life Sciences',
    items: [
      'General Duty Assistant (GDA)',
      'Home Health Aide / Geriatric Caregiver',
      'Medical Laboratory Technician',
      'Pharmacy Assistant / Dispenser',
      'Emergency Medical Technician (EMT)',
      'Radiology / Imaging Technician',
      'Dental Assistant',
      'Physiotherapy Assistant',
      'Hospital Front Desk Coordinator',
    ],
  },
  {
    group: 'Education, Training & Mentorship',
    items: [
      'Vocational / Skill Trainer',
      'Technical Instructor (ITI / Polytechnic)',
      'School Teacher (Primary / Secondary / Senior Secondary)',
      'College / University Lecturer / Professor',
      'Corporate / Soft-Skills Trainer',
      'Assessor / Examiner',
      'Curriculum & Instructional Designer',
      'Career Counselor & Placement Officer',
    ],
  },
  {
    group: 'BFSI, Retail & Business Operations',
    items: [
      'Accounts Executive / Tally & GST Operator',
      'Banking / Business Correspondent',
      'Insurance Advisor / Claims Executive',
      'Retail Sales Associate / Store Supervisor',
      'E-Commerce Operations & Cataloging Executive',
      'Customer Care / BPO Executive',
      'Supply Chain & Warehouse Supervisor',
      'Office Administrator / Back-Office Executive',
      'Human Resources / Talent Acquisition Executive',
    ],
  },
  {
    group: 'Agriculture, Construction & Hospitality',
    items: [
      'Agri-Clinic / Krishi Vigyan Extension Worker',
      'Dairy Farmer / Veterinary Field Assistant',
      'Drone Operator (Agriculture / Mapping)',
      'Mason / Civil Construction Supervisor',
      'Heavy Earthmoving Equipment Operator',
      'Chef / Commis / Kitchen Steward',
      'Hotel Front Office & Housekeeping Associate',
      'Tour Guide / Travel Consultant',
    ],
  },
]

export const EDUCATION_LEVELS = [
  'Below 8th Standard',
  '8th Pass (Middle School)',
  '10th Pass (Matriculation / SSLC)',
  '12th Pass (Higher Secondary / HSC)',
  'ITI / Trade Certificate',
  'Polytechnic / Engineering Diploma',
  'Undergraduate (B.A. / B.Sc. / B.Com / B.Tech / B.Voc)',
  'Postgraduate Diploma',
  'Postgraduate (M.A. / M.Sc. / M.Com / M.Tech / MBA)',
  'M.Phil / Ph.D. / Doctorate',
  'Other / Equivalent Recognition',
]

export const QUALIFICATIONS = [
  'NSQF Level 1 – Foundation / Helper',
  'NSQF Level 2 – Basic Operational',
  'NSQF Level 3 – Semi-Skilled Operator',
  'NSQF Level 4 – Skilled Technician / Associate',
  'NSQF Level 5 – Senior Technician / Supervisor',
  'NSQF Level 6 – Master Trainer / Lead',
  'NSQF Level 7 – Program / Operations Manager',
  'NSQF Level 8+ – Specialist / Strategic Leadership',
  'NCVT / SCVT National Trade Certificate (NTC)',
  'National Apprenticeship Certificate (NAC / NAPS)',
  'PMKVY / NSDC Sector Skill Council (SSC) Certified',
  'AICTE Approved Diploma / Degree',
  'UGC Recognized University Degree',
  'Training of Trainers (ToT) Certified',
  'Training of Assessors (ToA) Certified',
  'B.Ed. / M.Ed. / Teaching Eligibility (TET / CTET / NET)',
  'Industry Vendor Certification (AWS / Microsoft / Cisco / Tally)',
]

export const MINISTRIES_DEPARTMENTS = [
  'Ministry of Skill Development and Entrepreneurship (MSDE)',
  'Directorate General of Training (DGT)',
  'National Skill Development Corporation (NSDC)',
  'National Council for Vocational Education and Training (NCVET)',
  'Ministry of Education (MoE)',
  'Department of Higher Education',
  'Department of School Education & Literacy',
  'Ministry of Labour & Employment',
  'Ministry of Micro, Small & Medium Enterprises (MSME)',
  'Ministry of Rural Development (DDU-GKY / NRLM)',
  'Ministry of Housing & Urban Affairs (DAY-NULM)',
  'Ministry of Electronics & Information Technology (MeitY)',
  'Ministry of Agriculture & Farmers Welfare',
  'Ministry of Health & Family Welfare',
  'Ministry of Textiles',
  'Ministry of Tourism',
  'State Skill Development Mission (SSDM)',
  'State Directorate of Technical Education / Vocational Training',
  'District Skill Committee (DSC) / District Administration',
]

export const GOVERNMENT_DESIGNATIONS = [
  {
    group: 'Central Ministry & National Bodies',
    items: [
      'Cabinet Secretary',
      'Secretary to Government of India',
      'Special Secretary',
      'Additional Secretary',
      'Joint Secretary',
      'Director (Ministry / Department)',
      'Deputy Secretary',
      'Under Secretary',
      'Section Officer',
      'Economic Adviser / Statistical Adviser',
      'Mission Director (MSDE / NSDC / NCVET / DGT)',
      'Chief Vigilance Officer (CVO)',
      'Chief Executive Officer (NITI / National Authority)',
    ],
  },
  {
    group: 'State Government & Directorates',
    items: [
      'Chief Secretary',
      'Principal Secretary',
      'State Secretary / Commissioner',
      'Commissioner / Director of Skill Development',
      'Director of Technical Education',
      'Director of Higher Education',
      'Director of School Education',
      'Mission Director (SSDM)',
      'State Nodal Officer',
      'Additional Director',
      'Joint Director',
      'Deputy Director',
      'Assistant Director',
      'Regional / Zonal Director',
      'State Project Officer / Coordinator',
    ],
  },
  {
    group: 'District & Local Government',
    items: [
      'District Magistrate (DM) / District Collector / Deputy Commissioner',
      'Additional District Magistrate (ADM)',
      'Chief Development Officer (CDO) / Zila Parishad CEO',
      'Sub-Divisional Magistrate (SDM) / SDO',
      'District Skill Officer (DSO) / District Coordinator',
      'District Education Officer (DEO)',
      'District Employment Officer',
      'District Industries Center (DIC) General Manager',
      'Block Development Officer (BDO)',
      'Tehsildar / Taluka Executive Officer',
      'Municipal Commissioner',
      'Executive Officer (Nagar Palika / Nagar Panchayat)',
      'Panchayat Secretary / Gram Vikas Adhikari',
      'Skill Development Officer / Inspector',
      'Scheme Monitoring & Evaluation Officer',
      'Nodal Officer / Authorized Signatory',
    ],
  },
]

export const INSTITUTE_DESIGNATIONS = [
  {
    group: 'University & Statutory Leadership',
    items: [
      'Chancellor',
      'Pro-Chancellor',
      'Vice-Chancellor',
      'Pro-Vice-Chancellor',
      'Registrar',
      'Deputy Registrar / Assistant Registrar',
      'Controller of Examinations (CoE)',
      'Finance Officer',
      'Dean of Academics',
      'Dean of Student Welfare / Research',
    ],
  },
  {
    group: 'College, Polytechnic & School Administration',
    items: [
      'Chairman / Managing Trustee / Society President',
      'Director / Executive Director',
      'Principal',
      'Vice-Principal',
      'Headmaster / Headmistress',
      'Head of Department (HoD)',
      'Academic Coordinator / Dean',
      'Admission & Counseling Officer',
      'Administrative Officer / Bursar',
    ],
  },
  {
    group: 'Skill, ITI & Placement Leadership',
    items: [
      'Center Head / Training Center Manager',
      'Training & Placement Officer (TPO)',
      'Placement Coordinator',
      'Workshop Superintendent',
      'Chief Instructor / Senior Master Trainer',
      'Accreditation & Compliance Nodal Officer',
      'MIS / Skill India Portal Coordinator',
      'Authorized Registrar / Signatory',
    ],
  },
]

export const EMPLOYER_DESIGNATIONS = [
  {
    group: 'Executive & Board Leadership',
    items: [
      'Founder / Co-Founder',
      'Chairman / Managing Director (MD)',
      'Chief Executive Officer (CEO)',
      'Chief Operating Officer (COO)',
      'Chief Financial Officer (CFO)',
      'Chief Technology Officer (CTO)',
      'Chief Information Officer (CIO)',
      'Chief Human Resources Officer (CHRO)',
      'Executive Director',
      'President / Senior Vice President',
      'Vice President (VP)',
      'General Manager (GM)',
    ],
  },
  {
    group: 'Human Resources & Talent Acquisition',
    items: [
      'VP / Head of Human Resources',
      'HR Director',
      'Senior HR Manager',
      'HR Manager / HRBP',
      'Talent Acquisition Lead / Head',
      'Senior Technical Recruiter / Recruiter',
      'Campus Recruitment Lead',
      'Learning & Development (L&D) Head / Manager',
      'Apprenticeship & NAPS / NATS Coordinator',
      'Payroll & Compliance Manager',
      'Nodal HR Representative',
    ],
  },
  {
    group: 'Operations, Legal & CSR',
    items: [
      'Plant / Factory / Unit Head',
      'Operations Manager / Head',
      'Head of Engineering / R&D',
      'Company Secretary (CS) / Legal Head',
      'Statutory Compliance Officer',
      'CSR Head / Program Director',
      'Branch / Regional Manager',
      'Authorized Signatory',
    ],
  },
]

export const TEACHER_DESIGNATIONS = [
  {
    group: 'University & Higher Education Faculty',
    items: [
      'Professor',
      'Associate Professor',
      'Assistant Professor',
      'Senior Lecturer / Selection Grade Lecturer',
      'Lecturer',
      'Professor & Head of Department (HoD)',
      'Dean / Academic Chair',
      'Visiting / Adjunct Professor',
      'Emeritus Professor',
      'Guest Faculty / Resource Person',
      'Post-Doctoral / Research Fellow',
      'Teaching Assistant / Demonstrator',
    ],
  },
  {
    group: 'School & Junior College Educators',
    items: [
      'Principal / Headmaster / Headmistress',
      'Vice-Principal',
      'PGT (Post Graduate Teacher)',
      'TGT (Trained Graduate Teacher)',
      'PRT (Primary Teacher)',
      'NTT / Pre-Primary / Montessori Educator',
      'Special Educator (Inclusive Education)',
      'Physical Education Teacher (PTI) / Sports Coach',
      'Lab Instructor / Science Demonstrator',
      'Librarian / Academic Counsellor',
    ],
  },
  {
    group: 'Skill, ITI & Vocational Trainers',
    items: [
      'Master Trainer (ToT Certified)',
      'Certified Sector Skill Trainer',
      'Senior Vocational Instructor',
      'ITI Craft Instructor / Trade Instructor',
      'Workshop Instructor / Foreman',
      'Apprenticeship / OJT Mentor',
      'Skill Assessor / Practical Examiner',
      'Industry Subject Matter Expert (SME)',
      'Soft Skills & Employability Trainer',
      'Digital Literacy / IT & Coding Trainer',
    ],
  },
]

export const OFFICIAL_DESIGNATIONS = [
  ...GOVERNMENT_DESIGNATIONS,
  ...INSTITUTE_DESIGNATIONS,
  ...EMPLOYER_DESIGNATIONS,
  ...TEACHER_DESIGNATIONS,
]

export const EMPLOYEE_SCALES = [
  'Micro (1 – 10 employees)',
  'Small (11 – 50 employees)',
  'Medium (51 – 250 employees)',
  'Mid-Large (251 – 1,000 employees)',
  'Large Enterprise (1,001 – 5,000 employees)',
  'Mega Enterprise (5,000+ employees)',
]

export const INSTITUTION_TYPES = [
  'Government ITI (Industrial Training Institute)',
  'Private ITI',
  'Polytechnic / Engineering Diploma College',
  'Pradhan Mantri Kaushal Kendra (PMKK)',
  'NSDC / SSDM Accredited Training Center',
  'University / Deemed University',
  'Degree / Autonomous College',
  'Vocational / Community College',
  'School (Secondary / Senior Secondary with Vocational Stream)',
  'Krishi Vigyan Kendra (KVK)',
  'Corporate / Captive Skill Academy',
  'EdTech / Online Training Provider',
]

export const MANAGEMENT_OWNERSHIP = [
  'Central Government',
  'State Government',
  'Government-Aided / Autonomous Body',
  'Public-Private Partnership (PPP)',
  'Private Unaided / Corporate',
  'Trust / Society / Section 8 NGO',
  'Co-operative Society',
  'Sole Proprietorship / Partnership Firm',
]

export const TRAINING_DELIVERY_MODES = [
  'Offline / Classroom & Lab Intensive',
  'Live Online / Virtual Instructor-Led',
  'Self-Paced E-Learning (LMS)',
  'Hybrid / Blended (Classroom + Online)',
  'On-the-Job Training (OJT)',
  'Apprenticeship / Dual System of Training (DST)',
  'Workshop / Bootcamp Intensive',
  'Mobile Training Unit (Rural Outreach)',
]

export const ACCREDITATION_BODIES = [
  'NCVET / DGT (NCVT)',
  'State Council for Vocational Training (SCVT)',
  'National Skill Development Corporation (NSDC)',
  'Sector Skill Council (SSC)',
  'AICTE (All India Council for Technical Education)',
  'UGC (University Grants Commission)',
  'NAAC / NBA',
  'State Board / CBSE / NIOS',
  'ISO 9001 / 21001 Certified',
]

export const TRAINER_CATEGORIES = [
  'Vocational / Skill Trainer (SSC Certified)',
  'ITI / Polytechnic Trade Instructor',
  'School / Higher Secondary Teacher',
  'College / University Faculty',
  'Industry Practitioner / Guest Mentor',
  'Certified Assessor / Examiner',
  'Soft Skills & Employability Trainer',
]

export const EXPERIENCE_BANDS = [
  'Fresher (0 – 1 year)',
  'Junior (1 – 3 years)',
  'Mid-Level (3 – 7 years)',
  'Senior (7 – 12 years)',
  'Expert / Lead (12+ years)',
]

export const EMPLOYMENT_STATUS = [
  'Student / Currently Studying',
  'Unemployed / Actively Seeking Work',
  'Employed (Full-Time)',
  'Employed (Part-Time / Contractual)',
  'Apprentice / Trainee',
  'Self-Employed / Freelancer / Entrepreneur',
]

export const GOVERNMENT_LEVELS = [
  'Central / Union Ministry',
  'State / UT Government',
  'Divisional / Regional Office',
  'District Administration',
  'Block / Taluka / Urban Local Body',
]

export const SCHEME_TYPES = [
  'PMKVY (Pradhan Mantri Kaushal Vikas Yojana)',
  'NAPS (National Apprenticeship Promotion Scheme)',
  'DDU-GKY (Deen Dayal Upadhyaya Grameen Kaushalya Yojana)',
  'DAY-NULM (National Urban Livelihoods Mission)',
  'Craftsmen Training Scheme (CTS / ITI)',
  'State Skill Development Mission (SSDM) Scheme',
  'CSR / Industry-Sponsored Skill Program',
]

export const LANGUAGES = [
  'English',
  'Hindi',
  'Bengali',
  'Marathi',
  'Telugu',
  'Tamil',
  'Gujarati',
  'Urdu',
  'Kannada',
  'Odia',
  'Malayalam',
  'Punjabi',
  'Assamese',
]

/**
 * Role-organized directory so any page/module can fetch only the lists relevant to a user type.
 */
export const USER_ROLE_MASTER_DATA = {
  candidate: {
    educationLevels: EDUCATION_LEVELS,
    qualifications: QUALIFICATIONS,
    occupations: OCCUPATION_LIST,
    industrySectors: INDUSTRY_SECTORS,
    employmentStatus: EMPLOYMENT_STATUS,
    experienceBands: EXPERIENCE_BANDS,
    trainingDeliveryModes: TRAINING_DELIVERY_MODES,
    languages: LANGUAGES,
    colleges: GROUPED_COLLEGES,
  },
  employer: {
    industrySectors: INDUSTRY_SECTORS,
    employeeScales: EMPLOYEE_SCALES,
    managementOwnership: MANAGEMENT_OWNERSHIP,
    occupations: OCCUPATION_LIST,
    officialDesignations: OFFICIAL_DESIGNATIONS,
    trainingDeliveryModes: TRAINING_DELIVERY_MODES,
  },
  institute: {
    institutionTypes: INSTITUTION_TYPES,
    managementOwnership: MANAGEMENT_OWNERSHIP,
    accreditationBodies: ACCREDITATION_BODIES,
    trainingDeliveryModes: TRAINING_DELIVERY_MODES,
    industrySectors: INDUSTRY_SECTORS,
    officialDesignations: OFFICIAL_DESIGNATIONS,
    ministriesDepartments: MINISTRIES_DEPARTMENTS,
  },
  trainer: {
    trainerCategories: TRAINER_CATEGORIES,
    educationLevels: EDUCATION_LEVELS,
    qualifications: QUALIFICATIONS,
    occupations: OCCUPATION_LIST,
    industrySectors: INDUSTRY_SECTORS,
    trainingDeliveryModes: TRAINING_DELIVERY_MODES,
    experienceBands: EXPERIENCE_BANDS,
    languages: LANGUAGES,
  },
  government: {
    ministriesDepartments: MINISTRIES_DEPARTMENTS,
    governmentLevels: GOVERNMENT_LEVELS,
    officialDesignations: OFFICIAL_DESIGNATIONS,
    schemeTypes: SCHEME_TYPES,
    industrySectors: INDUSTRY_SECTORS,
  },
}

export function getMasterListsForRole(roleId) {
  return USER_ROLE_MASTER_DATA[roleId] || {}
}

