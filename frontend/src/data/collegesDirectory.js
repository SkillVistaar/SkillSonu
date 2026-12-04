/**
 * Unified Colleges & Institutions Directory for SkillVistaar
 * Covers Government, Government-Aided, PPP, Autonomous, Deemed, and Private
 * institutions across all major academic, technical, medical, and skill streams.
 */

export const COLLEGE_CATEGORIES = [
  'Engineering & Technology',
  'Medical & Allied Health',
  'Management & Business',
  'Multidisciplinary University & Arts/Science',
  'Polytechnic, ITI & Skill / Vocational',
  'Law & Policy',
  'Agriculture & Veterinary',
  'Architecture, Design & Media',
  'Teacher Education',
]

export const COLLEGE_OWNERSHIPS = [
  'Central Government',
  'State Government',
  'Government-Aided / Autonomous',
  'Public-Private Partnership (PPP)',
  'Private / Deemed',
]

export const COLLEGES_DIRECTORY = [
  // === Engineering & Technology (Central Govt, State Govt, PPP, Private) ===
  { id: 'iit-bombay', name: 'Indian Institute of Technology (IIT) Bombay', shortName: 'IIT Bombay', type: 'Engineering & Technology', ownership: 'Central Government', state: 'Maharashtra', city: 'Mumbai', accreditation: 'Institute of National Importance' },
  { id: 'iit-delhi', name: 'Indian Institute of Technology (IIT) Delhi', shortName: 'IIT Delhi', type: 'Engineering & Technology', ownership: 'Central Government', state: 'Delhi', city: 'New Delhi', accreditation: 'Institute of National Importance' },
  { id: 'iit-madras', name: 'Indian Institute of Technology (IIT) Madras', shortName: 'IIT Madras', type: 'Engineering & Technology', ownership: 'Central Government', state: 'Tamil Nadu', city: 'Chennai', accreditation: 'Institute of National Importance' },
  { id: 'iit-kanpur', name: 'Indian Institute of Technology (IIT) Kanpur', shortName: 'IIT Kanpur', type: 'Engineering & Technology', ownership: 'Central Government', state: 'Uttar Pradesh', city: 'Kanpur', accreditation: 'Institute of National Importance' },
  { id: 'iit-kharagpur', name: 'Indian Institute of Technology (IIT) Kharagpur', shortName: 'IIT Kharagpur', type: 'Engineering & Technology', ownership: 'Central Government', state: 'West Bengal', city: 'Kharagpur', accreditation: 'Institute of National Importance' },
  { id: 'iit-roorkee', name: 'Indian Institute of Technology (IIT) Roorkee', shortName: 'IIT Roorkee', type: 'Engineering & Technology', ownership: 'Central Government', state: 'Uttarakhand', city: 'Roorkee', accreditation: 'Institute of National Importance' },
  { id: 'iit-guwahati', name: 'Indian Institute of Technology (IIT) Guwahati', shortName: 'IIT Guwahati', type: 'Engineering & Technology', ownership: 'Central Government', state: 'Assam', city: 'Guwahati', accreditation: 'Institute of National Importance' },
  { id: 'nit-trichy', name: 'National Institute of Technology (NIT) Tiruchirappalli', shortName: 'NIT Trichy', type: 'Engineering & Technology', ownership: 'Central Government', state: 'Tamil Nadu', city: 'Tiruchirappalli', accreditation: 'Institute of National Importance' },
  { id: 'nit-surathkal', name: 'National Institute of Technology Karnataka (NITK) Surathkal', shortName: 'NIT Surathkal', type: 'Engineering & Technology', ownership: 'Central Government', state: 'Karnataka', city: 'Mangaluru', accreditation: 'Institute of National Importance' },
  { id: 'nit-warangal', name: 'National Institute of Technology (NIT) Warangal', shortName: 'NIT Warangal', type: 'Engineering & Technology', ownership: 'Central Government', state: 'Telangana', city: 'Warangal', accreditation: 'Institute of National Importance' },
  { id: 'iiit-hyderabad', name: 'International Institute of Information Technology (IIIT) Hyderabad', shortName: 'IIIT Hyderabad', type: 'Engineering & Technology', ownership: 'Public-Private Partnership (PPP)', state: 'Telangana', city: 'Hyderabad', accreditation: 'NAAC A++ / UGC' },
  { id: 'iiit-bangalore', name: 'International Institute of Information Technology (IIIT) Bangalore', shortName: 'IIIT Bangalore', type: 'Engineering & Technology', ownership: 'Public-Private Partnership (PPP)', state: 'Karnataka', city: 'Bengaluru', accreditation: 'NAAC A+ / UGC' },
  { id: 'dtu-delhi', name: 'Delhi Technological University (DTU)', shortName: 'DTU', type: 'Engineering & Technology', ownership: 'State Government', state: 'Delhi', city: 'New Delhi', accreditation: 'NAAC A+ / UGC' },
  { id: 'jadavpur-univ', name: 'Jadavpur University', shortName: 'JU Kolkata', type: 'Engineering & Technology', ownership: 'State Government', state: 'West Bengal', city: 'Kolkata', accreditation: 'NAAC A+ / UGC' },
  { id: 'coep-pune', name: 'COEP Technological University, Pune', shortName: 'COEP Pune', type: 'Engineering & Technology', ownership: 'State Government', state: 'Maharashtra', city: 'Pune', accreditation: 'AICTE / UGC' },
  { id: 'anna-univ', name: 'Anna University (CEG Guindy)', shortName: 'Anna University', type: 'Engineering & Technology', ownership: 'State Government', state: 'Tamil Nadu', city: 'Chennai', accreditation: 'NAAC A++ / UGC' },
  { id: 'bits-pilani', name: 'Birla Institute of Technology and Science (BITS) Pilani', shortName: 'BITS Pilani', type: 'Engineering & Technology', ownership: 'Private / Deemed', state: 'Rajasthan', city: 'Pilani', accreditation: 'NAAC A / Institute of Eminence' },
  { id: 'vit-vellore', name: 'Vellore Institute of Technology (VIT)', shortName: 'VIT Vellore', type: 'Engineering & Technology', ownership: 'Private / Deemed', state: 'Tamil Nadu', city: 'Vellore', accreditation: 'NAAC A++ / UGC' },
  { id: 'srm-chennai', name: 'SRM Institute of Science and Technology', shortName: 'SRMIST', type: 'Engineering & Technology', ownership: 'Private / Deemed', state: 'Tamil Nadu', city: 'Chennai', accreditation: 'NAAC A++ / UGC' },
  { id: 'manipal-mit', name: 'Manipal Institute of Technology (MAHE)', shortName: 'MIT Manipal', type: 'Engineering & Technology', ownership: 'Private / Deemed', state: 'Karnataka', city: 'Manipal', accreditation: 'NAAC A++ / UGC' },
  { id: 'thapar-patiala', name: 'Thapar Institute of Engineering & Technology', shortName: 'TIET Patiala', type: 'Engineering & Technology', ownership: 'Private / Deemed', state: 'Punjab', city: 'Patiala', accreditation: 'NAAC A+ / UGC' },
  { id: 'rvce-bengaluru', name: 'R.V. College of Engineering, Bengaluru', shortName: 'RVCE', type: 'Engineering & Technology', ownership: 'Government-Aided / Autonomous', state: 'Karnataka', city: 'Bengaluru', accreditation: 'AICTE / NBA / NAAC A+' },

  // === Medical & Allied Health ===
  { id: 'aiims-delhi', name: 'All India Institute of Medical Sciences (AIIMS) New Delhi', shortName: 'AIIMS Delhi', type: 'Medical & Allied Health', ownership: 'Central Government', state: 'Delhi', city: 'New Delhi', accreditation: 'Institute of National Importance' },
  { id: 'pgimer-chandigarh', name: 'Postgraduate Institute of Medical Education and Research (PGIMER)', shortName: 'PGIMER', type: 'Medical & Allied Health', ownership: 'Central Government', state: 'Chandigarh', city: 'Chandigarh', accreditation: 'Institute of National Importance' },
  { id: 'jipmer-puducherry', name: 'Jawaharlal Institute of Postgraduate Medical Education and Research (JIPMER)', shortName: 'JIPMER', type: 'Medical & Allied Health', ownership: 'Central Government', state: 'Puducherry', city: 'Puducherry', accreditation: 'Institute of National Importance' },
  { id: 'kgmu-lucknow', name: "King George's Medical University (KGMU)", shortName: 'KGMU Lucknow', type: 'Medical & Allied Health', ownership: 'State Government', state: 'Uttar Pradesh', city: 'Lucknow', accreditation: 'NMC / NAAC A+' },
  { id: 'madras-medical', name: 'Madras Medical College (MMC)', shortName: 'MMC Chennai', type: 'Medical & Allied Health', ownership: 'State Government', state: 'Tamil Nadu', city: 'Chennai', accreditation: 'NMC / UGC' },
  { id: 'cmc-vellore', name: 'Christian Medical College (CMC) Vellore', shortName: 'CMC Vellore', type: 'Medical & Allied Health', ownership: 'Government-Aided / Autonomous', state: 'Tamil Nadu', city: 'Vellore', accreditation: 'NMC / NAAC' },
  { id: 'kmc-manipal', name: 'Kasturba Medical College (KMC) Manipal', shortName: 'KMC Manipal', type: 'Medical & Allied Health', ownership: 'Private / Deemed', state: 'Karnataka', city: 'Manipal', accreditation: 'NMC / NAAC A++' },
  { id: 'amrita-kochi', name: 'Amrita School of Medicine, Kochi', shortName: 'Amrita Medical', type: 'Medical & Allied Health', ownership: 'Private / Deemed', state: 'Kerala', city: 'Kochi', accreditation: 'NMC / NAAC A++' },

  // === Management & Business ===
  { id: 'iim-ahmedabad', name: 'Indian Institute of Management (IIM) Ahmedabad', shortName: 'IIM Ahmedabad', type: 'Management & Business', ownership: 'Central Government', state: 'Gujarat', city: 'Ahmedabad', accreditation: 'Institute of National Importance' },
  { id: 'iim-bangalore', name: 'Indian Institute of Management (IIM) Bangalore', shortName: 'IIM Bangalore', type: 'Management & Business', ownership: 'Central Government', state: 'Karnataka', city: 'Bengaluru', accreditation: 'Institute of National Importance' },
  { id: 'iim-calcutta', name: 'Indian Institute of Management (IIM) Calcutta', shortName: 'IIM Calcutta', type: 'Management & Business', ownership: 'Central Government', state: 'West Bengal', city: 'Kolkata', accreditation: 'Institute of National Importance' },
  { id: 'fms-delhi', name: 'Faculty of Management Studies (FMS), University of Delhi', shortName: 'FMS Delhi', type: 'Management & Business', ownership: 'Central Government', state: 'Delhi', city: 'New Delhi', accreditation: 'UGC / NAAC A+' },
  { id: 'xlri-jamshedpur', name: 'XLRI – Xavier School of Management', shortName: 'XLRI Jamshedpur', type: 'Management & Business', ownership: 'Private / Deemed', state: 'Jharkhand', city: 'Jamshedpur', accreditation: 'AICTE / AACSB' },
  { id: 'isb-hyderabad', name: 'Indian School of Business (ISB)', shortName: 'ISB Hyderabad', type: 'Management & Business', ownership: 'Private / Deemed', state: 'Telangana', city: 'Hyderabad', accreditation: 'AACSB / EQUIS / AMBA' },
  { id: 'spjimr-mumbai', name: 'S.P. Jain Institute of Management and Research (SPJIMR)', shortName: 'SPJIMR', type: 'Management & Business', ownership: 'Private / Deemed', state: 'Maharashtra', city: 'Mumbai', accreditation: 'AICTE / AACSB' },

  // === Multidisciplinary Universities & Arts/Science Colleges ===
  { id: 'du-delhi', name: 'University of Delhi (DU)', shortName: 'Delhi University', type: 'Multidisciplinary University & Arts/Science', ownership: 'Central Government', state: 'Delhi', city: 'New Delhi', accreditation: 'NAAC A+ / Institute of Eminence' },
  { id: 'jnu-delhi', name: 'Jawaharlal Nehru University (JNU)', shortName: 'JNU', type: 'Multidisciplinary University & Arts/Science', ownership: 'Central Government', state: 'Delhi', city: 'New Delhi', accreditation: 'NAAC A++ / UGC' },
  { id: 'bhu-varanasi', name: 'Banaras Hindu University (BHU)', shortName: 'BHU', type: 'Multidisciplinary University & Arts/Science', ownership: 'Central Government', state: 'Uttar Pradesh', city: 'Varanasi', accreditation: 'NAAC A / Institute of Eminence' },
  { id: 'amu-aligarh', name: 'Aligarh Muslim University (AMU)', shortName: 'AMU', type: 'Multidisciplinary University & Arts/Science', ownership: 'Central Government', state: 'Uttar Pradesh', city: 'Aligarh', accreditation: 'NAAC A+ / UGC' },
  { id: 'uoh-hyderabad', name: 'University of Hyderabad (UoH)', shortName: 'UoH', type: 'Multidisciplinary University & Arts/Science', ownership: 'Central Government', state: 'Telangana', city: 'Hyderabad', accreditation: 'NAAC A / Institute of Eminence' },
  { id: 'calcutta-univ', name: 'University of Calcutta', shortName: 'Calcutta University', type: 'Multidisciplinary University & Arts/Science', ownership: 'State Government', state: 'West Bengal', city: 'Kolkata', accreditation: 'NAAC A / UGC' },
  { id: 'sppu-pune', name: 'Savitribai Phule Pune University (SPPU)', shortName: 'SPPU Pune', type: 'Multidisciplinary University & Arts/Science', ownership: 'State Government', state: 'Maharashtra', city: 'Pune', accreditation: 'NAAC A+ / UGC' },
  { id: 'st-stephens', name: "St. Stephen's College, Delhi", shortName: "St. Stephen's", type: 'Multidisciplinary University & Arts/Science', ownership: 'Government-Aided / Autonomous', state: 'Delhi', city: 'New Delhi', accreditation: 'NAAC A++ / UGC' },
  { id: 'st-xaviers-mumbai', name: "St. Xavier's College (Autonomous), Mumbai", shortName: "St. Xavier's Mumbai", type: 'Multidisciplinary University & Arts/Science', ownership: 'Government-Aided / Autonomous', state: 'Maharashtra', city: 'Mumbai', accreditation: 'NAAC A+ / UGC' },
  { id: 'loyola-chennai', name: 'Loyola College (Autonomous), Chennai', shortName: 'Loyola Chennai', type: 'Multidisciplinary University & Arts/Science', ownership: 'Government-Aided / Autonomous', state: 'Tamil Nadu', city: 'Chennai', accreditation: 'NAAC A++ / UGC' },
  { id: 'christ-bengaluru', name: 'Christ (Deemed to be University), Bengaluru', shortName: 'Christ University', type: 'Multidisciplinary University & Arts/Science', ownership: 'Private / Deemed', state: 'Karnataka', city: 'Bengaluru', accreditation: 'NAAC A+ / UGC' },
  { id: 'ashoka-sonipat', name: 'Ashoka University, Sonipat', shortName: 'Ashoka University', type: 'Multidisciplinary University & Arts/Science', ownership: 'Private / Deemed', state: 'Haryana', city: 'Sonipat', accreditation: 'UGC' },
  { id: 'amity-noida', name: 'Amity University, Noida', shortName: 'Amity Noida', type: 'Multidisciplinary University & Arts/Science', ownership: 'Private / Deemed', state: 'Uttar Pradesh', city: 'Noida', accreditation: 'NAAC A+ / UGC' },
  { id: 'lpu-jalandhar', name: 'Lovely Professional University (LPU)', shortName: 'LPU', type: 'Multidisciplinary University & Arts/Science', ownership: 'Private / Deemed', state: 'Punjab', city: 'Phagwara', accreditation: 'NAAC A++ / UGC' },

  // === Polytechnic, ITI & Skill / Vocational ===
  { id: 'nsti-mumbai', name: 'National Skill Training Institute (NSTI) Mumbai', shortName: 'NSTI Mumbai', type: 'Polytechnic, ITI & Skill / Vocational', ownership: 'Central Government', state: 'Maharashtra', city: 'Mumbai', accreditation: 'DGT / NCVT' },
  { id: 'nsti-kanpur', name: 'National Skill Training Institute (NSTI) Kanpur', shortName: 'NSTI Kanpur', type: 'Polytechnic, ITI & Skill / Vocational', ownership: 'Central Government', state: 'Uttar Pradesh', city: 'Kanpur', accreditation: 'DGT / NCVT' },
  { id: 'govt-iti-pusa', name: 'Government ITI Pusa, New Delhi', shortName: 'Govt ITI Pusa', type: 'Polytechnic, ITI & Skill / Vocational', ownership: 'State Government', state: 'Delhi', city: 'New Delhi', accreditation: 'DGT / NCVT' },
  { id: 'govt-poly-mumbai', name: 'Government Polytechnic Mumbai', shortName: 'GP Mumbai', type: 'Polytechnic, ITI & Skill / Vocational', ownership: 'State Government', state: 'Maharashtra', city: 'Mumbai', accreditation: 'AICTE / DTE' },
  { id: 'svsu-haryana', name: 'Shri Vishwakarma Skill University (SVSU), Haryana', shortName: 'SVSU Haryana', type: 'Polytechnic, ITI & Skill / Vocational', ownership: 'State Government', state: 'Haryana', city: 'Palwal', accreditation: 'UGC / NCVET' },
  { id: 'dseu-delhi', name: 'Delhi Skill and Entrepreneurship University (DSEU)', shortName: 'DSEU', type: 'Polytechnic, ITI & Skill / Vocational', ownership: 'State Government', state: 'Delhi', city: 'New Delhi', accreditation: 'UGC / AICTE' },
  { id: 'symphony-skills-pune', name: 'Symbiosis Skills and Professional University (SSPU)', shortName: 'SSPU Pune', type: 'Polytechnic, ITI & Skill / Vocational', ownership: 'Private / Deemed', state: 'Maharashtra', city: 'Pune', accreditation: 'UGC / NSDC' },
  { id: 'centurion-odisha', name: 'Centurion University of Technology and Management (Skill University)', shortName: 'CUTM Odisha', type: 'Polytechnic, ITI & Skill / Vocational', ownership: 'Private / Deemed', state: 'Odisha', city: 'Bhubaneswar', accreditation: 'NAAC A+ / NSDC' },
  { id: 'pmkk-patna', name: 'Pradhan Mantri Kaushal Kendra (PMKK) Patna', shortName: 'PMKK Patna', type: 'Polytechnic, ITI & Skill / Vocational', ownership: 'Public-Private Partnership (PPP)', state: 'Bihar', city: 'Patna', accreditation: 'NSDC / SSC' },

  // === Law & Policy ===
  { id: 'nlsiu-bengaluru', name: 'National Law School of India University (NLSIU)', shortName: 'NLSIU', type: 'Law & Policy', ownership: 'State Government', state: 'Karnataka', city: 'Bengaluru', accreditation: 'BCI / NAAC A' },
  { id: 'nlud-delhi', name: 'National Law University (NLU) Delhi', shortName: 'NLU Delhi', type: 'Law & Policy', ownership: 'State Government', state: 'Delhi', city: 'New Delhi', accreditation: 'BCI / NAAC A' },
  { id: 'sls-pune', name: 'Symbiosis Law School (SLS), Pune', shortName: 'SLS Pune', type: 'Law & Policy', ownership: 'Private / Deemed', state: 'Maharashtra', city: 'Pune', accreditation: 'BCI / NAAC A++' },

  // === Agriculture & Veterinary ===
  { id: 'iari-delhi', name: 'ICAR – Indian Agricultural Research Institute (IARI)', shortName: 'ICAR-IARI', type: 'Agriculture & Veterinary', ownership: 'Central Government', state: 'Delhi', city: 'New Delhi', accreditation: 'ICAR / UGC' },
  { id: 'pau-ludhiana', name: 'Punjab Agricultural University (PAU)', shortName: 'PAU Ludhiana', type: 'Agriculture & Veterinary', ownership: 'State Government', state: 'Punjab', city: 'Ludhiana', accreditation: 'ICAR / UGC' },
  { id: 'gbpuat-pantnagar', name: 'G.B. Pant University of Agriculture and Technology', shortName: 'GBPUAT', type: 'Agriculture & Veterinary', ownership: 'State Government', state: 'Uttarakhand', city: 'Pantnagar', accreditation: 'ICAR / UGC' },

  // === Architecture, Design & Media ===
  { id: 'spa-delhi', name: 'School of Planning and Architecture (SPA) New Delhi', shortName: 'SPA Delhi', type: 'Architecture, Design & Media', ownership: 'Central Government', state: 'Delhi', city: 'New Delhi', accreditation: 'Institute of National Importance' },
  { id: 'nid-ahmedabad', name: 'National Institute of Design (NID) Ahmedabad', shortName: 'NID Ahmedabad', type: 'Architecture, Design & Media', ownership: 'Central Government', state: 'Gujarat', city: 'Ahmedabad', accreditation: 'Institute of National Importance' },
  { id: 'nift-delhi', name: 'National Institute of Fashion Technology (NIFT) New Delhi', shortName: 'NIFT Delhi', type: 'Architecture, Design & Media', ownership: 'Central Government', state: 'Delhi', city: 'New Delhi', accreditation: 'Statutory Institute' },

  // === Teacher Education ===
  { id: 'rie-ncert-ajmer', name: 'Regional Institute of Education (NCERT), Ajmer', shortName: 'RIE Ajmer', type: 'Teacher Education', ownership: 'Central Government', state: 'Rajasthan', city: 'Ajmer', accreditation: 'NCTE / NCERT' },
  { id: 'cie-du', name: 'Central Institute of Education (CIE), University of Delhi', shortName: 'CIE Delhi', type: 'Teacher Education', ownership: 'Central Government', state: 'Delhi', city: 'New Delhi', accreditation: 'NCTE / UGC' },
  { id: 'tiss-mumbai', name: 'Tata Institute of Social Sciences (TISS), Mumbai', shortName: 'TISS Mumbai', type: 'Teacher Education', ownership: 'Government-Aided / Autonomous', state: 'Maharashtra', city: 'Mumbai', accreditation: 'NAAC A+ / UGC' },
]

/**
 * Grouped colleges by category for <optgroup> dropdowns across the platform.
 */
export const GROUPED_COLLEGES = COLLEGE_CATEGORIES.map((category) => ({
  group: category,
  items: COLLEGES_DIRECTORY.filter((c) => c.type === category).map(
    (c) => `${c.name} (${c.ownership})`
  ),
})).concat([
  {
    group: 'Other',
    items: ['Other / Not Listed Institution'],
  },
])

export function getCollegesByType(type) {
  if (!type) return COLLEGES_DIRECTORY
  return COLLEGES_DIRECTORY.filter((c) => c.type === type)
}

export function getCollegesByOwnership(ownership) {
  if (!ownership) return COLLEGES_DIRECTORY
  return COLLEGES_DIRECTORY.filter((c) => c.ownership === ownership)
}

export function getCollegesByState(state) {
  if (!state) return COLLEGES_DIRECTORY
  return COLLEGES_DIRECTORY.filter((c) => c.state === state)
}

export function searchColleges(query = '', { type = '', ownership = '', state = '' } = {}) {
  const q = query.trim().toLowerCase()
  return COLLEGES_DIRECTORY.filter((c) => {
    if (type && c.type !== type) return false
    if (ownership && c.ownership !== ownership) return false
    if (state && c.state !== state) return false
    if (!q) return true
    return (
      c.name.toLowerCase().includes(q) ||
      c.shortName.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.state.toLowerCase().includes(q)
    )
  })
}
