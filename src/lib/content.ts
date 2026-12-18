/**
 * Pine Hills INAHS - Central real content
 * All data extracted from https://pinehills.edu.pk (official site)
 */

export const COLLEGE = {
  name: "Pine Hills",
  fullName: "Pine Hills Institute of Nursing & Allied Health Sciences",
  short: "Pine Hills INAHS",
  city: "Abbottabad",
  founded: 2021,
  affiliation: "Khyber Medical University (KMU)",
  tagline: "Transforming Healthcare Education",
  phone: "0992-390409",
  phoneIntl: "+92 340 599 9665",
  phoneHref: "+923405999665",
  email: "pinehillsahs@gmail.com",
  address: "Pine Hills Kalapul, Murree Rd, Abbottabad, 22010",
  hours: "Monday – Saturday, 08:00 AM – 03:00 PM · Sunday off",
  socials: {
    facebook: "https://www.facebook.com/pinehills.edu.pk",
    linkedin: "https://www.linkedin.com/",
    instagram: "https://www.instagram.com/",
  },
} as const;

export const STATS = [
  { value: 8, suffix: "+", label: "Programs Offered" },
  { value: 2, suffix: "", label: "Departments" },
  { value: 3, suffix: "", label: "Partner Hospitals" },
  { value: 40, suffix: "+", label: "Years of Leadership" },
] as const;

export const LEADERS = [
  {
    role: "Founder",
    name: "Mr. Mushtaq Ahmed Ghani",
    experience: "40+ years in education",
    photo: "/real-assets/leader-mushtaq-ghani.jpg",
    message:
      "Throughout my 40 years in this noble profession, I have learned that true education goes beyond classrooms. It nurtures character, compassion, and commitment. The establishment of this college is a reflection of my lifelong dream to create an institution that not only imparts knowledge but also instills professional ethics, discipline, and a deep sense of responsibility toward humanity.",
    initials: "MG",
  },
  {
    role: "Chief Executive Officer",
    name: "Mrs. Farzana Mushtaq",
    experience: "36 years in education",
    photo: "/real-assets/leader-farzana-mushtaq.jpg",
    message:
      "My vision has always been to create a platform where knowledge, skill, and compassion come together to prepare future leaders in healthcare. Our goal is to ensure that our students not only achieve academic success but also embody the values of empathy, integrity, and service.",
    initials: "FM",
  },
  {
    role: "Executive Director",
    name: "Mr. Harmain Ghani",
    experience: "Healthcare education leadership",
    photo: "/real-assets/leader-harmain-ghani-v4.jpg",
    message:
      "Our vision is to provide an education that blends knowledge, skill, and compassion to prepare healthcare professionals who can serve humanity with dedication and integrity. We believe that every student has the ability to make a meaningful difference in the lives of others.",
    initials: "HG",
  },
] as const;

/* --------- Recognition & Affiliations (static mirror of CMS data; site section) --------- */

export const RECOGNITION = [
  {
    shortName: "KMU",
    name: "Khyber Medical University",
    category: "Degree-Affiliating University",
    relationshipType: "Affiliated with",
    description: "Degree-awarding university for all BS Nursing, Post RN BSN and BS allied health programmes.",
    logo: "/real-assets/kmu-logo-3d.png",
  },
  {
    shortName: "PN&MC",
    name: "Pakistan Nursing & Midwifery Council",
    category: "Regulatory Recognition",
    relationshipType: "Recognized by",
    description: "National regulator for nursing education, curriculum and licensure.",
  },
  {
    shortName: "HERA",
    name: "Healthcare Regulation Authority KP",
    category: "Regulatory Recognition",
    relationshipType: "Recognized by",
    description: "Provincial regulator for health-science education establishments.",
  },
  {
    shortName: "AHPC",
    name: "Allied Health Professional Council",
    category: "Regulatory Recognition",
    relationshipType: "Recognized by",
    description: "Professional council for allied health practice and registration.",
  },
  {
    shortName: "HEC",
    name: "Higher Education Commission",
    category: "Regulatory Recognition",
    relationshipType: "Recognized by",
    description: "Apex regulator of higher education in Pakistan.",
  },
] as const;

export const CLINICAL_PARTNERS = [
  { shortName: "AMC", name: "Ayub Medical Complex", relationshipType: "Clinical training relationship", detail: "Tertiary-care teaching hospital" },
  { shortName: "DHQ", name: "DHQ Hospital Abbottabad", relationshipType: "Clinical training relationship", detail: "District Headquarters Hospital" },
  { shortName: "IDC", name: "Islamic Dental College Hospital", relationshipType: "Clinical training relationship", detail: "Dental teaching hospital" },
] as const;

export const HOSPITALS = CLINICAL_PARTNERS;

/* ---------------- Programs ---------------- */

export type Program = {
  slug: string;
  name: string;
  duration: string;
  level: "Bachelor" | "Diploma" | "Post-Basic";
  department: "Nursing" | "Allied Health Sciences";
  eligibility: string;
  ageLimit?: string;
  note?: string;
  feeTotal: string;
  feeNote: string;
  feeBreakdown?: [string, string, string][];
  description: string;
  image: string;
};

export const PROGRAMS: Program[] = [
  {
    slug: "bs-nursing",
    name: "BS Nursing (Generic)",
    duration: "4 Years · 8 Semesters",
    level: "Bachelor",
    department: "Nursing",
    eligibility: "F.Sc (Pre-Medical) with at least 50% marks",
    ageLimit: "17 – 35 years",
    feeTotal: "Rs 1,204,000",
    feeNote: "Grand total · 8 semesters",
    feeBreakdown: [
      ["Admission Fee", "80,000", "80,000"],
      ["Tuition Fee (8 semesters)", "105,000 - 135,000/sem", "960,000"],
      ["KMU Registration Fee", "5,000", "5,000"],
      ["PNC Registration Fee", "1,000", "1,000"],
      ["Affiliation Retention Fee", "7,500 (sem 1,3,5,7)", "30,000"],
      ["Mid Term Exam Fee", "3,000/sem", "24,000"],
      ["Clinical Training Fee", "10,000 (sem 2-7)", "60,000"],
      ["Miscellaneous", "4,000 - 6,000/sem", "34,000"],
      ["Convocation Charges", "10,000 (sem 8)", "10,000"],
      ["Semester Exam Fee", "At actual KMU notified rate", "-"],
    ],
    description:
      "The flagship four-year generic degree that builds compassionate, clinically fluent nurses ready for leadership in modern healthcare.",
    image: "/real-assets/programs/bs-nursing.jpg",
  },
  {
    slug: "post-rn-bsn",
    name: "Post RN BSN",
    duration: "2 Years · 4 Semesters",
    level: "Post-Basic",
    department: "Nursing",
    eligibility: "Diploma in General Nursing, 1 year experience, valid PNC registration",
    feeTotal: "Rs 319,000",
    feeNote: "Grand total · 4 semesters",
    feeBreakdown: [
      ["Admission Fee", "50,000", "50,000"],
      ["Tuition Fee (4 semesters)", "60,000/sem", "240,000"],
      ["KMU Registration Fee", "5,000", "5,000"],
      ["PNC Registration Fee", "1,000", "1,000"],
      ["Affiliation Retention Fee", "7,500 (sem 2,4)", "15,000"],
      ["Mid Term Exam Fee", "2,000/sem", "8,000"],
      ["Semester Fee", "At actual KMU notified rate", "-"],
    ],
    description:
      "A bridge program for registered nurses to elevate practice, leadership, and evidence-based care to the baccalaureate standard.",
    image: "/real-assets/programs/post-rn-bsn.jpg",
  },
  {
    slug: "bs-radiology",
    name: "BS Radiology Technology",
    duration: "4 Years · 8 Semesters",
    level: "Bachelor",
    department: "Allied Health Sciences",
    eligibility: "F.Sc (Pre-Medical) with minimum 50% marks",
    ageLimit: "17 – 35 years",
    feeTotal: "Rs 565,000",
    feeNote: "Grand total · 8 semesters",
    feeBreakdown: [
      ["Admission Fee", "30,000", "30,000"],
      ["Tuition Fee (8 semesters)", "50,000/sem", "400,000"],
      ["Registration Fee (one time)", "5,000", "5,000"],
      ["Affiliation Retention Fee", "7,500 (sem 1,3,5,7)", "30,000"],
      ["Mid-Term Exam Fee", "3,000/sem", "24,000"],
      ["Clinical Training Fee", "4,000 (sem 5-7)", "12,000"],
      ["Miscellaneous", "4,000 - 6,000/sem", "34,000"],
      ["Convocation Charges", "10,000 (sem 8)", "10,000"],
      ["Security (refundable)", "20,000", "20,000"],
      ["Semester Exam Fee", "At actual KMU notified rate", "-"],
    ],
    description:
      "Master modern diagnostic imaging: X-ray, CT, MRI, and ultrasound. Inside working hospital radiology departments.",
    image: "/real-assets/programs/bs-radiology.jpg",
  },
  {
    slug: "bs-anesthesia",
    name: "BS Anesthesia Technology",
    duration: "4 Years · 8 Semesters",
    level: "Bachelor",
    department: "Allied Health Sciences",
    eligibility: "F.Sc (Pre-Medical) with minimum 50% marks",
    ageLimit: "17 – 35 years",
    feeTotal: "Rs 565,000",
    feeNote: "Grand total · 8 semesters",
    feeBreakdown: [
      ["Admission Fee", "30,000", "30,000"],
      ["Tuition Fee (8 semesters)", "50,000/sem", "400,000"],
      ["Registration Fee (one time)", "5,000", "5,000"],
      ["Affiliation Retention Fee", "7,500 (sem 1,3,5,7)", "30,000"],
      ["Mid-Term Exam Fee", "3,000/sem", "24,000"],
      ["Clinical Training Fee", "4,000 (sem 5-7)", "12,000"],
      ["Miscellaneous", "4,000 - 6,000/sem", "34,000"],
      ["Convocation Charges", "10,000 (sem 8)", "10,000"],
      ["Security (refundable)", "20,000", "20,000"],
      ["Semester Exam Fee", "At actual KMU notified rate", "-"],
    ],
    description:
      "Train on live operating-room equipment alongside anesthesiologists in the high-stakes world of surgical care.",
    image: "/real-assets/programs/bs-anesthesia.jpg",
  },
  {
    slug: "bs-surgical",
    name: "BS Surgical Technology",
    duration: "4 Years · 8 Semesters",
    level: "Bachelor",
    department: "Allied Health Sciences",
    eligibility: "F.Sc (Pre-Medical) with minimum 50% marks",
    ageLimit: "17 – 35 years",
    feeTotal: "Rs 565,000",
    feeNote: "Grand total · 8 semesters",
    feeBreakdown: [
      ["Admission Fee", "30,000", "30,000"],
      ["Tuition Fee (8 semesters)", "50,000/sem", "400,000"],
      ["Registration Fee (one time)", "5,000", "5,000"],
      ["Affiliation Retention Fee", "7,500 (sem 1,3,5,7)", "30,000"],
      ["Mid-Term Exam Fee", "3,000/sem", "24,000"],
      ["Clinical Training Fee", "4,000 (sem 5-7)", "12,000"],
      ["Miscellaneous", "4,000 - 6,000/sem", "34,000"],
      ["Convocation Charges", "10,000 (sem 8)", "10,000"],
      ["Security (refundable)", "20,000", "20,000"],
      ["Semester Exam Fee", "At actual KMU notified rate", "-"],
    ],
    description:
      "Become the indispensable expert of the operating theatre: instrumentation, sterility, and surgical assistance.",
    image: "/real-assets/programs/bs-surgical.jpg",
  },
];

export const DEPARTMENTS = [
  {
    slug: "nursing",
    name: "Nursing",
    tagline: "Empowering compassionate caregivers",
    description:
      "Empowering compassionate caregivers to serve humanity with skill and dedication, from first-semester fundamentals to specialist practice.",
    programs: PROGRAMS.filter((p) => p.department === "Nursing"),
    image: "/real-assets/programs/b-pharmacy.jpg",
  },
  {
    slug: "allied-health",
    name: "Allied Health Sciences",
    tagline: "Building future healthcare experts",
    description:
      "Building future healthcare experts through innovation, knowledge, and hands-on practice in radiology, anesthesia, surgery, and pharmacy.",
    programs: PROGRAMS.filter((p) => p.department === "Allied Health Sciences"),
    image: "/real-assets/campus-lab.jpg",
  },
] as const;

/* ---------------- Leadership ---------------- */
/* NOTE: LEADERS (with real photo fields) is defined once near the top of this
   file (Task 3-4 foundation). A duplicate definition broke compilation. */

export const BOARD = [
  { name: "Mr. Mushtaq Ahmed Ghani (Chief Executive)", designation: "Chairman" },
  { name: "Chairman, HERA KP", designation: "Member" },
  { name: "Registrar, Khyber Medical University", designation: "Member" },
  { name: "Dr. Kiran Ghani (Managing Director)", designation: "Member" },
  { name: "Dr. Wassef (Neurosurgeon, Jinnah Hospital Abbottabad)", designation: "Member" },
  { name: "Dr. Shaheena Jamil (CEO, Frontier Hospital Abbottabad)", designation: "Member" },
  { name: "Dr. Faisal Khanzada (DHO, Mansehra)", designation: "Member" },
] as const;

export const MISSION =
  "To empower the next generation of healthcare professionals with quality education, hands-on training, and holistic development, enabling them to meet the dynamic challenges of the medical and healthcare industry.";

export const VISION =
  "To be recognized as a center of excellence in nursing and allied health sciences across Pakistan, producing graduates who are not only competent but also compassionate in serving humanity.";

/* ---------------- Why Pine Hills ---------------- */

export const WHY = [
  {
    title: "KMU Affiliated & Recognized",
    body: "Officially affiliated with Khyber Medical University, ensuring credibility, recognition, and career opportunities for our graduates.",
    icon: "award",
  },
  {
    title: "Experienced Faculty",
    body: "A team of qualified, dedicated professors and instructors providing personalized attention and mentorship to every student.",
    icon: "teachers",
  },
  {
    title: "Hands-on Clinical Training",
    body: "Strong hospital affiliations with Ayub Medical Complex, DHQ, and IDC give students real exposure in live healthcare settings.",
    icon: "stethoscope",
  },
  {
    title: "Modern Campus & Facilities",
    body: "State-of-the-art skill labs, digital classrooms, e-library resources, and hostels create an ideal learning environment.",
    icon: "building",
  },
  {
    title: "Proven Student Success",
    body: "Our graduates consistently achieve top results across KPK. Proof of the quality of education we deliver.",
    icon: "star",
  },
] as const;

/* ---------------- Admissions ---------------- */

export const APPLY_STEPS = [
  {
    step: "01",
    title: "Obtain Prospectus & Form",
    body: "Visit our admission office or download the form from the website. The prospectus contains detailed program information, fee structure, and guidelines.",
  },
  {
    step: "02",
    title: "Fill Out Application",
    body: "Complete the admission form with accurate personal and educational details. Attach all required attested documents.",
  },
  {
    step: "03",
    title: "Submit Application",
    body: "Submit your application with the admission processing fee (non-refundable) at the admission office before the deadline.",
  },
  {
    step: "04",
    title: "Entry Test / Interview",
    body: "Applicants for certain programs may be required to appear in an entry test or interview.",
  },
  {
    step: "05",
    title: "Merit List & Confirmation",
    body: "Shortlisted candidates are notified through the merit list. Final admission is confirmed after fee submission.",
  },
] as const;

export const REQUIRED_DOCS = [
  "CNIC / Form-B",
  "Matric & Intermediate Certificates",
  "Domicile Certificate",
  "Passport Size Photographs",
  "Any other relevant documents (as per program requirement)",
] as const;

export const ADMISSION_SCHEDULE = [
  {
    intake: "Spring Intake",
    rows: [
      ["Admission Opening", "January"],
      ["Last Date to Apply", "End of February"],
      ["Classes Start", "March"],
    ],
  },
  {
    intake: "Fall Intake",
    rows: [
      ["Admission Opening", "July"],
      ["Last Date to Apply", "End of August"],
      ["Classes Start", "September"],
    ],
  },
] as const;

/* Fee tables - real notified figures */
export const FEE_TABLES = [
  {
    program: "BS Nursing (Generic)",
    semesters: 8,
    rows: [
      ["Admission Fee", "80,000", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "80,000"],
      ["Tuition Fee", "90,000", "90,000", "100,000", "100,000", "110,000", "110,000", "120,000", "120,000", "840,000"],
      ["KMU Registration (one time)", "4,500", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "4,500"],
      ["PNC Registration (one time)", "1,000", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "1,000"],
      ["Affiliation Retention (KMU notified)", "7,500", "N/A", "7,500", "N/A", "7,500", "N/A", "7,500", "N/A", "30,000"],
      ["Mid-Term Exam Fee", "3,000", "3,000", "3,000", "3,000", "3,000", "3,000", "3,000", "3,000", "24,000"],
      ["Semester Exam Fee", "At actual KMU notified rate", "", "", "", "", "", "", "", "N/A"],
      ["Clinical Training Fee", "10,000", "10,000", "10,000", "10,000", "10,000", "10,000", "N/A", "N/A", "60,000"],
      ["Miscellaneous", "6,000", "4,000", "4,000", "4,000", "4,000", "4,000", "4,000", "4,000", "34,000"],
      ["Convocation Charges", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "10,000", "10,000"],
    ],
    total: ["192,000", "107,000", "124,500", "117,000", "134,500", "127,000", "144,500", "137,000", "1,083,500"],
  },
  {
    program: "BS Anesthesia · BS Radiology · BS Surgical",
    semesters: 8,
    rows: [
      ["Admission Fee", "30,000", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "25,000"],
      ["Tuition Fee", "50,000", "50,000", "50,000", "50,000", "50,000", "50,000", "50,000", "50,000", "400,000"],
      ["Registration Fee (one time)", "4,500", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "4,500"],
      ["Affiliation Retention (KMU notified)", "7,500", "N/A", "7,500", "N/A", "7,500", "N/A", "7,500", "N/A", "30,000"],
      ["Mid-Term Exam Fee", "3,000", "3,000", "3,000", "3,000", "3,000", "3,000", "3,000", "3,000", "24,000"],
      ["Semester Exam Fee", "At actual KMU notified rate", "", "", "", "", "", "", "", "N/A"],
      ["Clinical Training Fee", "4,000", "4,000", "4,000", "N/A", "N/A", "N/A", "N/A", "N/A", "12,000"],
      ["Miscellaneous", "6,000", "4,000", "4,000", "4,000", "4,000", "4,000", "4,000", "4,000", "34,000"],
      ["Convocation Charges", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "10,000", "10,000"],
      ["Security (refundable)", "20,000", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "20,000"],
    ],
    total: ["121,000", "57,000", "64,500", "57,000", "68,500", "61,000", "68,500", "67,000", "564,500"],
  },
  {
    program: "Post RN-BSN",
    semesters: 4,
    rows: [
      ["Admission Fee", "50,000", "N/A", "N/A", "N/A", "50,000"],
      ["Tuition Fee", "60,000", "60,000", "60,000", "60,000", "200,000"],
      ["KMU Registration (one time)", "4,500", "N/A", "N/A", "N/A", "4,500"],
      ["PNC Registration (one time)", "1,000", "N/A", "N/A", "N/A", "1,000"],
      ["Mid-Term Exam Fee", "2,000", "2,000", "2,000", "2,000", "8,000"],
      ["Semester Exam Fee", "At actual KMU notified rate", "", "", "", "N/A"],
      ["Affiliation Retention (KMU notified)", "N/A", "7,500", "N/A", "7,500", "15,000"],
    ],
    total: ["117,500", "69,500", "62,000", "69,500", "318,500"],
  },
] as const;

export const FEE_SIMPLE = [
  {
    program: "B-Pharmacy · Category B (2 Years Diploma)",
    rows: [
      ["Admission Fee", "Rs 20,000"],
      ["1st Year Tuition Fee", "Rs 60,000"],
      ["2nd Year Tuition Fee", "Rs 60,000"],
      ["Examination Fee", "At actual Pharmacy Council notified fee"],
    ],
  },
  {
    program: "Certified Nursing Assistant (CNA)",
    rows: [
      ["Admission Fee", "Rs 20,000"],
      ["Monthly Tuition Fee", "Rs 6,000"],
      ["Examination Fee", "At actual Nursing Board notified fee"],
      ["Registration Fee", "At actual Nursing Board / PNC notified fee"],
    ],
  },
  {
    program: "Lady Health Visitor (LHV)",
    rows: [
      ["Admission Fee", "Rs 20,000"],
      ["Monthly Tuition Fee", "Rs 6,000"],
      ["Examination Fee", "At actual Nursing Board notified fee"],
      ["Registration Fee", "At actual Nursing Board / PNC notified fee"],
    ],
  },
] as const;

/* ---------------- Campus Life ---------------- */

export const CAMPUS = [
  {
    title: "Hostel Facilities",
    body: "A safe, comfortable, and supportive second home for students who live away from home.",
    points: [
      "Separate hostels for boys and girls",
      "24/7 security and supervision",
      "Clean and hygienic dining facilities",
      "Wi-Fi access and study areas",
      "Common rooms for recreation",
    ],
    image: "/real-assets/campus-1.webp",
  },
  {
    title: "Library & e-Library",
    body: "The hub of knowledge on campus, built for deep focus.",
    points: [
      "Wide collection of textbooks & research material",
      "Digital resources and e-journals",
      "Spacious, quiet reading halls",
      "Extended hours during exam seasons",
    ],
    image: "/real-assets/nursing-college.jpg",
  },
  {
    title: "Labs & Practical Training",
    body: "Hands-on learning through modern labs and skill facilities.",
    points: [
      "Fully equipped science, computer & medical labs",
      "Practical sessions reinforcing theory",
      "Guidance from expert lab instructors",
      "Emphasis on safety and best practice",
    ],
    image: "/real-assets/campus-library.jpg",
  },
  {
    title: "Campus Environment",
    body: "Green, peaceful surroundings designed for healthy student life.",
    points: [
      "Sports and extracurricular activities",
      "Counseling and academic guidance",
      "Events, seminars, and workshops",
      "Professional dress code culture",
    ],
    image: "/real-assets/campus-wide.jpg",
  },
] as const;

/* ---------------- News ---------------- */

export const NEWS = [
  {
    slug: "capping-ceremony-nightingale-pledge",
    title: "Capping & Nightingale Pledge Ceremony",
    date: "2025-09-02",
    category: "Campus Life",
    excerpt:
      "White caps, lit lamps and trembling hands raised in oath. Our junior nurses took the Nightingale Pledge before faculty, families and clinical partners, formally beginning their life of service.",
    image: "/real-assets/campus-inhas.jpg",
    url: "https://www.facebook.com/pinehills.edu.pk",
  },
  {
    slug: "clinical-orientation-ayub-teaching-hospital",
    title: "Clinical Orientation at Ayub Teaching Hospital",
    date: "2025-09-02",
    category: "Clinical Education",
    excerpt:
      "New allied health cohorts walked the corridors of Ayub Teaching Hospital MTI: radiology, operating theatres, emergency and wards. They were guided by clinical preceptors ahead of their first rotations.",
    image: "/real-assets/event-1.webp",
    url: "https://www.facebook.com/pinehills.edu.pk",
  },
  {
    slug: "the-role-of-modern-technology-in-healthcare-education",
    title: "The Role of Modern Technology in Healthcare Education",
    date: "2025-08-18",
    category: "Education",
    excerpt:
      "Healthcare education has changed dramatically over the last two decades. Simulation labs, digital classrooms, and e-learning are redefining how nurses and allied health professionals are trained at Pine Hills.",
    image: "/real-assets/campus-sports.jpg",
    url: "https://pinehills.edu.pk/the-role-of-modern-technology-in-healthcare-education/",
  },
  {
    slug: "growing-scope-of-nursing",
    title: "The Growing Scope of Nursing in Pakistan and Beyond",
    date: "2025-07-30",
    category: "Nursing",
    excerpt:
      "Healthcare is the backbone of every nation, and within it, nursing stands as one of the most respected and in-demand professions, at home and across the globe.",
    image: "/real-assets/campus-3.webp",
    url: "https://pinehills.edu.pk/the-growing-scope-of-nursing-in-pakistan-and-beyond/",
  },
] as const;

/* ---------------- Navigation (spec §06 - final structure) ---------------- */

export const NAV = [
  {
    label: "Institution",
    href: "/about",
    children: [
      { label: "About Pine Hills", href: "/about", desc: "Mission, vision & values" },
      { label: "Leadership", href: "/about#leadership", desc: "Meet the visionaries" },
      { label: "Governance", href: "/about#governance", desc: "Board of Governors" },
      { label: "Recognition & Affiliations", href: "/recognition", desc: "KMU · PN&MC · HERA · AHPC · HEC" },
      { label: "Quality Enhancement Cell", href: "/qec", desc: "QEC vision, mission & staff" },
      { label: "Careers", href: "/careers", desc: "Join our faculty" },
      { label: "Our History", href: "/about#history", desc: "Founded 2021, Abbottabad" },
    ],
  },
  {
    label: "Academics",
    href: "/academics",
    children: [
      { label: "All Programmes", href: "/academics", desc: "Eight programmes, two faculties" },
      { label: "Nursing", href: "/academics/nursing", desc: "BS Nursing · Post RN BSN · CNA · LHV" },
      { label: "Allied Health", href: "/academics/allied-health", desc: "Radiology · Anesthesia · Surgical · Pharmacy" },
      { label: "Clinical Education", href: "/academics#clinical", desc: "Ayub Medical Complex · DHQ · IDC" },
      { label: "Faculty", href: "/academics/faculty", desc: "Teaching philosophy & profiles" },
    ],
  },
  {
    label: "Experience",
    href: "/campus-life",
    children: [
      { label: "Campus Life", href: "/campus-life", desc: "Life at Pine Hills" },
      { label: "Labs & Skill Centres", href: "/campus-life#labs", desc: "Science · computer · medical labs" },
      { label: "Library & e-Library", href: "/campus-life#library", desc: "Reading halls · e-journals" },
      { label: "Hostels", href: "/campus-life#hostels", desc: "Separate boys & girls hostels" },
    ],
  },
  {
    label: "Discover",
    href: "/news",
    children: [
      { label: "News & Events", href: "/news", desc: "Ceremonies, visits & announcements" },
      { label: "Journal", href: "/news#journal", desc: "Insights from our faculty" },
    ],
  },
  {
    label: "Welfare",
    href: "/welfare",
    children: [
      { label: "Student Welfare Hub", href: "/welfare", desc: "Curated resources students actually use" },
    ],
  },
  {
    label: "Admissions",
    href: "/admissions",
    children: [
      { label: "Admissions Overview", href: "/admissions", desc: "How to apply in five steps" },
      { label: "Admission Criteria", href: "/admissions#criteria", desc: "Eligibility for every programme" },
      { label: "Admission Schedule", href: "/admissions#schedule", desc: "Spring & Fall intakes" },
      { label: "Fee Structure", href: "/admissions/fee-structure", desc: "Transparent, notified fees" },
      { label: "Apply Online", href: "/apply", desc: "Submit your application" },
    ],
  },
] as const;

export const QEC_CONTENT = {
  about:
    "Quality Enhancement Cell of Pine Hills Institute of Nursing & Allied Health Sciences is engaged in accomplishing the targets set to create a quality culture through advanced practices of quality enhancement, established in 2024 under the umbrella of the Quality Assurance Agency of Khyber Medical University, Peshawar and the Higher Education Commission.",
  vision:
    "To ensure high standards of education in the field of Nursing and Paramedics sciences, at undergraduate levels, through an effective, consistent and innovative setup of quality enhancement mechanism, at Pine Hills Institute of Nursing & Allied Health Sciences.",
  mission:
    "To enhance, promote and sustain the quality of educational programs to the highest standards through effective policies, based on informed decisions, continuous monitoring and controlling measures.",
  objectives: [
    "Implementing the “system of self assessment” laid down by the Higher Education Commission.",
    "Effective use of Quality Assurance processes for the assessment of the performance of the faculty, quality / relevance of the courses / programs offered.",
    "To set standards in terms of knowledge, skills and attributes a student develops on completing a specific program.",
    "Enhancing the standardization of examination system by introducing innovative, reliable and transparent mechanisms in theory as well as practical assessments, pivoted around Task Oriented Assessment of Clinical Skills (TOACS), Objective Structured Clinical Examination (OSCE) and Objective Structured Practical Examination (OSPE).",
  ],
  functions: [
    "The Quality Enhancement Cell (QEC) is headed by a Director reporting directly to the Managing Director.",
    "QEC is responsible for ensuring the quality and standards of the award of degrees are enhanced and safeguarded.",
    "QEC is responsible for the review of quality standards and the quality of teaching and learning in each subject area.",
    "QEC develops a qualifications framework setting out the attributes and abilities expected from the holder of a Bachelor's qualification.",
    "QEC develops program specifications: standard information clarifying the knowledge, understanding, skills and attributes a student develops on completing a program.",
    "QEC develops quality assurance processes and evaluation methods to affirm quality of provision and foster curriculum, subject and staff development, research and scholarly activity.",
  ],
  surveyProformas: [
    "Teacher Evaluation Form",
    "Course Evaluation Form",
    "Faculty Survey Form",
    "Faculty Resume",
    "Faculty Course Review Report",
    "Research Student Progress Report Review Form",
    "Alumni Form",
    "Employer Survey Form",
  ],
};

export const QEC_STAFF = [
  { name: "Mussarat Shaheen", role: "Director QEC" },
  { name: "Dr. Iqra Zubair", role: "QEC Officer" },
  { name: "Asim Nawaz", role: "Focal Person" },
  { name: "Shamraiz Khan", role: "Senior Member" },
  { name: "Mubashir Hassan", role: "Secretary / Member" },
  { name: "Nouman", role: "Naib Qasid" },
  { name: "Sabeel", role: "Naib Qasid" },
];

export const CAREER_SUBJECTS = ["Biology", "Maths", "Chemistry", "Islamiyat", "Urdu"];

export const CAREER_PERKS = [
  {
    title: "Shape Future Healers",
    desc: "Teach and mentor the next generation of Pakistan's healthcare workforce.",
  },
  {
    title: "A Culture of Care",
    desc: "An institution built on empathy, professionalism and ethical responsibility.",
  },
  {
    title: "Modern Facilities",
    desc: "Well-equipped laboratories, skill labs and digital classrooms.",
  },
];

export const VIDEOS = {
  hero: "/videos/hero-medical.mp4",
  nurseTeam: "/videos/nurse-team.mp4",
  nurseCare: "/videos/nurse-care.mp4",
  labStudent: "/videos/lab-student.mp4",
  hospitalWard: "/videos/hospital-ward.mp4",
} as const;
