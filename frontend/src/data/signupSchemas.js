import {
  ACCREDITATION_BODIES,
  EDUCATION_LEVELS,
  EMPLOYEE_SCALES,
  EMPLOYMENT_STATUS,
  EXPERIENCE_BANDS,
  INDUSTRY_SECTORS,
  INSTITUTION_MANAGEMENT_TYPES,
  INSTITUTION_TYPES,
  MINISTRIES_DEPARTMENTS,
  OCCUPATION_LIST,
  OFFICIAL_DESIGNATIONS,
  GOVERNMENT_DESIGNATIONS,
  INSTITUTE_DESIGNATIONS,
  EMPLOYER_DESIGNATIONS,
  TEACHER_DESIGNATIONS,
  QUALIFICATIONS,
  TRAINER_CATEGORIES,
  TRAINING_DELIVERY_MODES,
} from './index'

export const GENDER_OPTIONS = ['Male', 'Female', 'Non-Binary', 'Prefer not to say']

export const SOCIAL_CATEGORIES = [
  'General / Unreserved',
  'OBC (Other Backward Class)',
  'SC (Scheduled Caste)',
  'ST (Scheduled Tribe)',
  'EWS (Economically Weaker Section)',
  'PwD (Persons with Benchmark Disabilities)',
]

export const ORGANIZATION_TYPES = [
  'Private Limited Company (Pvt. Ltd.)',
  'Public Limited Company',
  'Limited Liability Partnership (LLP)',
  'One Person Company (OPC)',
  'Partnership Firm',
  'Sole Proprietorship',
  'Public Sector Undertaking (PSU)',
  'Section 8 Company / NGO / Trust',
  'Cooperative Society',
]

export const GOVERNMENT_ADMIN_TIERS = [
  'Central Government',
  'State Government',
  'District Government',
  'Local Government',
]

export const LOCAL_BODY_TYPES = [
  'Municipal Corporation (Nagar Nigam)',
  'Municipal Council (Nagar Palika)',
  'Nagar Panchayat',
  'Zila Parishad',
  'Block Samiti / Panchayat Samiti',
  'Gram Panchayat',
]

export const ROLE_SIGNUP_SCHEMAS = {
  candidate: [
    {
      id: 'credentials',
      title: 'Account & Security Credentials',
      subtitle: 'Create your unique Candidate identity and strong password.',
      fields: [
        { name: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Enter your full name', required: true },
        { name: 'username', label: 'Unique Username', type: 'username', placeholder: 'your_handle', required: true },
        { name: 'password', label: 'Strong Password', type: 'password', placeholder: 'Min 8 chars, upper, lower, number & symbol', required: true },
      ],
    },
    {
      id: 'personal',
      title: 'Personal Details',
      subtitle: 'Basic identity and demographic information.',
      fields: [
        { name: 'dob', label: 'Date of Birth', type: 'date', placeholder: 'Select date of birth', required: true },
        { name: 'gender', label: 'Gender', type: 'select', options: GENDER_OPTIONS, placeholder: 'Select gender', required: true },
        { name: 'socialCategory', label: 'Social Category (Reservation Category)', type: 'select', options: SOCIAL_CATEGORIES, placeholder: 'Select social category', required: true },
        { name: 'fatherOrGuardianName', label: "Father's / Guardian's Name", type: 'text', placeholder: "Enter father's or guardian's full name", required: true },
        { name: 'motherName', label: "Mother's Name", type: 'text', placeholder: "Enter mother's full name", required: true },
      ],
    },
    {
      id: 'location',
      title: 'Residential Location & Address',
      subtitle: 'Complete residential territory, city/village, PIN code, and street address.',
      fields: [
        { name: 'state', label: 'State / UT', type: 'state', required: true },
        { name: 'district', label: 'District', type: 'district', stateField: 'state', required: true },
        { name: 'block', label: 'Local Block / Tehsil / Taluka', type: 'block', stateField: 'state', districtField: 'district', required: false },
        { name: 'city', label: 'City / Town / Village', type: 'text', placeholder: 'Enter city, town, or village', required: true },
        { name: 'pincode', label: 'Pincode', type: 'text', placeholder: '6-digit PIN code', required: true, pattern: /^\d{6}$/, patternMessage: 'Enter a valid 6-digit Pincode.' },
        { name: 'streetAddress', label: 'Full Residential Street / House / Locality Address', type: 'textarea', placeholder: 'House/Flat No., Street, Ward/Panchayat, Landmark', required: true },
      ],
    },
    {
      id: 'qualifications',
      title: 'Current Standing & Qualifications',
      subtitle: 'Your education, NSQF certifications, and career standing.',
      fields: [
        { name: 'education', label: 'Highest Education Level', type: 'select', options: EDUCATION_LEVELS, placeholder: 'Select education level', required: true },
        { name: 'qualification', label: 'Qualification / NSQF Certification', type: 'select', options: QUALIFICATIONS, placeholder: 'Select qualification', required: true },
        { name: 'occupation', label: 'Target / Current Occupation', type: 'select', options: OCCUPATION_LIST, placeholder: 'Select occupation', required: true },
        { name: 'employmentStatus', label: 'Current Standing / Employment Status', type: 'select', options: EMPLOYMENT_STATUS, placeholder: 'Select current standing', required: true },
        { name: 'sector', label: 'Preferred Industry Sector', type: 'select', options: INDUSTRY_SECTORS, placeholder: 'Select sector', required: false },
      ],
    },
  ],

  trainer: [
    {
      id: 'credentials',
      title: 'Account & Security Credentials',
      subtitle: 'Create your unique Teacher / Trainer identity and strong password.',
      fields: [
        { name: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Enter your full name', required: true },
        { name: 'username', label: 'Unique Username', type: 'username', placeholder: 'your_handle', required: true },
        { name: 'password', label: 'Strong Password', type: 'password', placeholder: 'Min 8 chars, upper, lower, number & symbol', required: true },
      ],
    },
    {
      id: 'academic',
      title: 'Academic Credentials & Faculty Standing',
      subtitle: 'Your teaching qualifications, domain specialization, and experience.',
      fields: [
        { name: 'trainerCategory', label: 'Faculty / Trainer Category', type: 'select', options: TRAINER_CATEGORIES, placeholder: 'Select category', required: true },
        { name: 'education', label: 'Highest Education Level', type: 'select', options: EDUCATION_LEVELS, placeholder: 'Select education level', required: true },
        { name: 'qualification', label: 'Teaching / ToT / ToA Qualification', type: 'select', options: QUALIFICATIONS, placeholder: 'Select qualification', required: true },
        { name: 'occupation', label: 'Teaching Subject / Trade Occupation', type: 'select', options: OCCUPATION_LIST, placeholder: 'Select specialization', required: true },
        { name: 'experience', label: 'Teaching / Industry Experience', type: 'select', options: EXPERIENCE_BANDS, placeholder: 'Select experience', required: true },
        { name: 'deliveryMode', label: 'Preferred Training Delivery Mode', type: 'select', options: TRAINING_DELIVERY_MODES, placeholder: 'Select delivery mode', required: false },
      ],
    },
    {
      id: 'location',
      title: 'Residential Location & Address',
      subtitle: 'Your residential state, district, block, city/village, and full address.',
      fields: [
        { name: 'state', label: 'State / UT', type: 'state', required: true },
        { name: 'district', label: 'District', type: 'district', stateField: 'state', required: true },
        { name: 'block', label: 'Local Block / Tehsil / Taluka', type: 'block', stateField: 'state', districtField: 'district', required: false },
        { name: 'city', label: 'City / Town / Village', type: 'text', placeholder: 'Enter city, town, or village', required: true },
        { name: 'pincode', label: 'Pincode', type: 'text', placeholder: '6-digit PIN code', required: true, pattern: /^\d{6}$/, patternMessage: 'Enter a valid 6-digit Pincode.' },
        { name: 'streetAddress', label: 'Full Residential Street / Locality Address', type: 'textarea', placeholder: 'House/Flat No., Street, Ward/Panchayat, Landmark', required: true },
      ],
    },
    {
      id: 'designation',
      title: 'Current Designation',
      subtitle: 'Your current institutional role and affiliation.',
      fields: [
        { name: 'currentDesignation', label: 'Current Designation', type: 'select', options: TEACHER_DESIGNATIONS, placeholder: 'Type or select current designation', required: true },
        { name: 'affiliatedInstitution', label: 'Current School / Institute Name (if applicable)', type: 'text', placeholder: 'Enter school or institute name', required: false },
      ],
    },
  ],

  employer: [
    {
      id: 'credentials',
      title: 'Security & Enterprise Credentials',
      subtitle: 'Set your organization username and strong password.',
      fields: [
        { name: 'username', label: 'Organization Username', type: 'username', placeholder: 'company_handle', required: true },
        { name: 'password', label: 'Password', type: 'password', placeholder: 'Min 8 chars, upper, lower, number & symbol', required: true },
        { name: 'confirmPassword', label: 'Confirm Password', type: 'confirm_password', placeholder: 'Re-enter your password', required: true },
      ],
    },
    {
      id: 'identity',
      title: 'Enterprise Identity & Statutory Registration',
      subtitle: 'Legal entity and statutory tax/corporate registration details.',
      fields: [
        { name: 'companyName', label: 'Company / Legal Entity Name', type: 'text', placeholder: 'Acme Industries Pvt. Ltd.', required: true },
        { name: 'organizationType', label: 'Organization Type', type: 'select', options: ORGANIZATION_TYPES, placeholder: 'Select organization type', required: true },
        { name: 'cin', label: 'Corporate Identification Number (CIN)', type: 'text', placeholder: 'e.g. U72900DL2020PTC123456', required: false },
        { name: 'gstin', label: 'Goods & Services Tax ID (GSTIN)', type: 'text', placeholder: 'e.g. 07AAACB1234F1Z5', required: false },
        { name: 'companyPan', label: 'Company PAN', type: 'text', placeholder: 'e.g. AAACB1234F', required: true },
        { name: 'sector', label: 'Industry Sector', type: 'select', options: INDUSTRY_SECTORS, placeholder: 'Select industry sector', required: true },
        { name: 'employeeScale', label: 'Employee Scale / Size', type: 'select', options: EMPLOYEE_SCALES, placeholder: 'Select employee scale', required: true },
        { name: 'website', label: 'Official Website', type: 'text', placeholder: 'https://www.company.com', required: false },
      ],
    },
    {
      id: 'location',
      title: 'Registered Corporate Headquarters & Location',
      subtitle: 'Official headquarters address and PIN code.',
      fields: [
        { name: 'state', label: 'State / UT', type: 'state', required: true },
        { name: 'district', label: 'District', type: 'district', stateField: 'state', required: true },
        { name: 'block', label: 'Local Block / Tehsil', type: 'block', stateField: 'state', districtField: 'district', required: false },
        { name: 'city', label: 'City', type: 'text', placeholder: 'Enter city', required: true },
        { name: 'pincode', label: 'Postal Code (PIN)', type: 'text', placeholder: '6-digit PIN code', required: true, pattern: /^\d{6}$/, patternMessage: 'Enter a valid 6-digit PIN code.' },
        { name: 'streetAddress', label: 'Full Corporate Street Address', type: 'textarea', placeholder: 'Building, Street, Industrial Area / Landmark', required: true },
      ],
    },
    {
      id: 'signatory',
      title: 'Authorized Signatory / Nodal HR Representative',
      subtitle: 'Person authorized to manage hiring and compliance on SkillVistaar.',
      fields: [
        { name: 'signatoryName', label: 'Signatory Full Name', type: 'text', placeholder: 'Enter authorized signatory full name', required: true },
        { name: 'officialDesignation', label: 'Official Designation', type: 'select', options: EMPLOYER_DESIGNATIONS, placeholder: 'Type or select official designation', required: true },
      ],
    },
    {
      id: 'documents',
      title: 'Statutory Enterprise Documents',
      subtitle: 'Upload incorporation, GST, or statutory registration certificate.',
      fields: [
        { name: 'certificateFile', label: 'Choose Certificate File', type: 'file', accept: '.pdf,.jpg,.jpeg,.png', maxSizeMB: 10, helper: 'PDF, JPG, PNG up to 10MB', required: true },
      ],
    },
  ],

  institute: [
    {
      id: 'credentials',
      title: 'Security & Campus Admin Credentials',
      subtitle: 'Set your institution username and strong password.',
      fields: [
        { name: 'username', label: 'Institution Username', type: 'username', placeholder: 'campus_handle', required: true },
        { name: 'password', label: 'Password', type: 'password', placeholder: 'Min 8 chars, upper, lower, number & symbol', required: true },
        { name: 'confirmPassword', label: 'Confirm Password', type: 'confirm_password', placeholder: 'Re-enter your password', required: true },
      ],
    },
    {
      id: 'identity',
      title: 'Institutional Identity & Accreditation',
      subtitle: 'Search the Master Registry or enter your institution & statutory accreditation details.',
      fields: [
        { name: 'institutionRecord', label: 'Link from Unified Institution Master (Optional)', type: 'institution_search', required: false },
        { name: 'instituteName', label: 'Institution Legal Name', type: 'text', placeholder: 'Official registered institution name', required: true },
        { name: 'affiliationCode', label: 'AISHE / NCVET / Affiliation Code', type: 'text', placeholder: 'e.g. C-12345 or DGT/NCVT code', required: true },
        { name: 'institutionType', label: 'Institution Type', type: 'select', options: INSTITUTION_TYPES, placeholder: 'Select institution type', required: true },
        { name: 'managementOwnership', label: 'Management / Ownership', type: 'select', options: INSTITUTION_MANAGEMENT_TYPES, placeholder: 'Select management / ownership', required: true },
        { name: 'deliveryMode', label: 'Training Delivery Mode', type: 'select', options: TRAINING_DELIVERY_MODES, placeholder: 'Select delivery mode', required: true },
        { name: 'accreditationBodies', label: 'Statutory Accreditation Bodies', type: 'select', options: ACCREDITATION_BODIES, placeholder: 'Select accreditation body', required: true },
      ],
    },
    {
      id: 'location',
      title: 'Campus Address & Territorial Location',
      subtitle: 'Physical campus location and PIN code.',
      fields: [
        { name: 'state', label: 'State / UT', type: 'state', required: true },
        { name: 'district', label: 'District', type: 'district', stateField: 'state', required: true },
        { name: 'block', label: 'Local Block / Tehsil', type: 'block', stateField: 'state', districtField: 'district', required: false },
        { name: 'city', label: 'City / Campus Town', type: 'text', placeholder: 'Enter city or campus town', required: true },
        { name: 'pincode', label: 'Pincode', type: 'text', placeholder: '6-digit PIN code', required: true, pattern: /^\d{6}$/, patternMessage: 'Enter a valid 6-digit Pincode.' },
        { name: 'streetAddress', label: 'Full Campus Street Address', type: 'textarea', placeholder: 'Campus Road, Sector / Village, Landmark', required: true },
      ],
    },
    {
      id: 'head',
      title: 'Head of Institution / Authorized Registrar',
      subtitle: 'Principal, Director, or Authorized Registrar details.',
      fields: [
        { name: 'headFullName', label: 'Principal / Director Full Name', type: 'text', placeholder: 'Enter full name', required: true },
        { name: 'officialDesignation', label: 'Official Designation', type: 'select', options: INSTITUTE_DESIGNATIONS, placeholder: 'Type or select official designation', required: true },
      ],
    },
    {
      id: 'documents',
      title: 'Statutory Affiliation / Accreditation Order',
      subtitle: 'Upload valid affiliation or accreditation order from the issuing authority.',
      fields: [
        { name: 'affiliationOrderFile', label: 'Choose Affiliation Order File', type: 'file', accept: '.pdf,.jpg,.jpeg,.png', maxSizeMB: 10, helper: 'PDF, JPG, PNG up to 10MB', required: true },
        { name: 'affiliationOrderNo', label: 'Affiliation Order / Registration No.', type: 'text', placeholder: 'e.g. DGT/AFF/2026/0142', required: true },
        { name: 'issuingAuthority', label: 'Issuing Authority (e.g. DGT / NCVET / State Council)', type: 'text', placeholder: 'e.g. DGT / NCVET / State Council', required: true },
      ],
    },
  ],

  government: [
    {
      id: 'jurisdiction',
      title: 'Administrative Jurisdiction & Territory',
      subtitle: 'Select your Administrative Tier to configure jurisdiction fields.',
      fields: [
        { name: 'adminTier', label: 'Administrative Tier', type: 'select', options: GOVERNMENT_ADMIN_TIERS, placeholder: 'Select Administrative Tier', required: true },
        {
          name: 'state',
          label: 'State / UT Jurisdiction',
          type: 'state',
          required: true,
          showIf: (v) => ['State Government', 'District Government', 'Local Government'].includes(v.adminTier),
        },
        {
          name: 'district',
          label: 'District Jurisdiction',
          type: 'district',
          stateField: 'state',
          required: true,
          showIf: (v) => ['District Government', 'Local Government'].includes(v.adminTier),
        },
        {
          name: 'localBodyType',
          label: 'Local Body Type',
          type: 'select',
          options: LOCAL_BODY_TYPES,
          placeholder: 'Select local body type',
          required: true,
          showIf: (v) => v.adminTier === 'Local Government',
        },
        {
          name: 'localAuthorityName',
          label: 'Local Authority / Municipality Name',
          type: 'text',
          placeholder: 'e.g. Lucknow Municipal Corporation',
          required: true,
          showIf: (v) => v.adminTier === 'Local Government',
        },
        {
          name: 'ministry',
          label: 'Ministry / Department / Directorate',
          type: 'select',
          options: MINISTRIES_DEPARTMENTS,
          placeholder: 'Select Ministry / Department / Directorate',
          required: true,
          showIf: (v) => Boolean(v.adminTier),
        },
        {
          name: 'officeAddress',
          label: 'Official Headquarters / Office Address',
          type: 'textarea',
          placeholder: 'Enter official headquarters or office street address',
          required: true,
          showIf: (v) => Boolean(v.adminTier),
        },
      ],
    },
    {
      id: 'nodalOfficer',
      title: 'Nodal Officer Identity & Official Designation',
      subtitle: 'Authorized government officer details and gazette/appointment order.',
      fields: [
        { name: 'nodalOfficerName', label: 'Nodal Officer Full Name', type: 'text', placeholder: 'Enter nodal officer full name', required: true },
        { name: 'officialDesignation', label: 'Official Designation', type: 'select', options: GOVERNMENT_DESIGNATIONS, placeholder: 'Type or select official designation', required: true },
        { name: 'officerId', label: 'Employee / Officer ID', type: 'text', placeholder: 'Enter official employee / service ID', required: true },
        { name: 'appointmentOrderNo', label: 'Appointment / Gazette Order No.', type: 'text', placeholder: 'e.g. GO/MSDE/2026/114', required: true },
        { name: 'appointmentOrderDate', label: 'Appointment Order Date', type: 'date', placeholder: 'Select appointment order date', required: true },
      ],
    },
    {
      id: 'credentials',
      title: 'Security & Official Credentials',
      subtitle: 'Set your official government username and strong password.',
      fields: [
        { name: 'username', label: 'Official Username', type: 'username', placeholder: 'gov_officer_handle', required: true },
        { name: 'password', label: 'Password', type: 'password', placeholder: 'Min 8 chars, upper, lower, number & symbol', required: true },
        { name: 'confirmPassword', label: 'Confirm Password', type: 'confirm_password', placeholder: 'Re-enter your password', required: true },
      ],
    },
    {
      id: 'documents',
      title: 'Official Authorization & Identity Documents',
      subtitle: 'Upload your Service Identity Card and Appointment / Authorization Order.',
      fields: [
        { name: 'serviceIdFile', label: 'Service Identity Card / Govt ID Proof (Choose ID Card File)', type: 'file', accept: '.pdf,.jpg,.jpeg,.png', maxSizeMB: 10, helper: 'PDF, JPG, PNG up to 10MB', required: true },
        { name: 'authorizationOrderFile', label: 'Appointment Order / Authorization Letter (Choose Authorization Order)', type: 'file', accept: '.pdf,.jpg,.jpeg,.png', maxSizeMB: 10, helper: 'PDF, JPG, PNG up to 10MB', required: true },
      ],
    },
  ],
}
