/**
 * Pine Hills School & College - Central static content
 * Served at school.pinehills.edu.pk (Grade 6 to FSc Pre-Medical)
 *
 * All copy is original and authored for the school site; placeholders for
 * leadership names follow the same institutional tone as the parent INAHS site.
 */

export const SCHOOL = {
  name: "Pine Hills School & College",
  short: "Pine Hills",
  monogram: "PH",
  city: "Abbottabad",
  region: "Khyber Pakhtunkhwa",
  country: "Pakistan",
  founded: 1998,
  establishedNote: "Twenty-five years of academic excellence",
  tagline: "Excellence in education from grade 6 to FSc.",
  subTagline:
    "A community dedicated to scholarship, character, and the pursuit of knowledge - preparing young minds from Middle School through Pre-Medical FSc for university and a life of purpose.",
  levels: "Grade 6 to FSc Pre-Medical",
  phone: "+92 992 390409",
  phoneAlt: "+92 340 599 9665",
  phoneHref: "+92992390409",
  email: "school@pinehills.edu.pk",
  admissionsEmail: "admissions.school@pinehills.edu.pk",
  address: "Pine Hills Kalapul, Murree Road, Abbottabad, 22010",
  addressShort: "Murree Road, Abbottabad",
  hours: "Monday – Saturday · 08:00 AM – 02:30 PM",
  postal: "22010",
  affiliation: "BISE Abbottabad · FBISE Islamabad",
  principal: "Dr. Ayesha Rahman",
  principalNote: "Ph.D. Education · 22 years in academic leadership",
  chairman: "Mr. Mushtaq Ahmed Ghani",
  socials: {
    facebook: "https://www.facebook.com/pinehills.edu.pk",
    instagram: "https://www.instagram.com/pinehills.edu.pk",
    linkedin: "https://www.linkedin.com/school/pinehills",
    youtube: "https://www.youtube.com/@pinehillsschool",
  },
} as const;

/* ============================== LEVELS / PROGRAMS ============================== */

export type SchoolLevel = {
  slug: "middle" | "secondary" | "higher-secondary";
  name: string;
  shortName: string;
  grades: string;
  years: string;
  duration: string;
  ageRange: string;
  badge: string;
  desc: string;
  longDesc: string;
  curriculum: string[];
  subjects: string[];
  outcomes: string[];
  image: string;
  accent: string;
};

export const LEVELS: SchoolLevel[] = [
  {
    slug: "middle",
    name: "Middle School (VI–VIII)",
    shortName: "Middle School",
    grades: "Grades 6 – 8",
    years: "Three-year foundation",
    duration: "3 years",
    ageRange: "Ages 11 – 14",
    badge: "Foundation Years",
    desc: "A rigorous, nurturing three-year foundation built on strong fundamentals in languages, mathematics, science, and character formation.",
    longDesc:
      "Middle School is where scholarly habits take root. Small classes, dedicated form tutors, and a sequenced curriculum help every child build the literacy, numeracy, and study skills that the secondary years demand. Beyond the classroom, drama, declamation, and club life shape confidence and curiosity.",
    curriculum: [
      "English Language & Literature",
      "Urdu (First & Second Language)",
      "Mathematics - foundational & pre-algebra",
      "General Science - Physics, Chemistry & Biology",
      "Islamic Studies & Pakistan Studies",
      "Computer Science & Digital Literacy",
      "Social Studies & Civics",
    ],
    subjects: [
      "English",
      "Urdu",
      "Mathematics",
      "Science",
      "Islamiat",
      "Pakistan Studies",
      "Computer Science",
      "Social Studies",
    ],
    outcomes: [
      "Fluent academic reading and writing in English & Urdu",
      "Confident mental arithmetic and pre-algebraic reasoning",
      "A working understanding of the scientific method",
      "Strong habits of revision, note-taking, and time management",
    ],
    image: "/real-assets/school/students-studying.jpg",
    accent: "#B8941F",
  },
  {
    slug: "secondary",
    name: "Secondary School (IX–X)",
    shortName: "Secondary",
    grades: "Grades 9 – 10",
    years: "Matriculation",
    duration: "2 years",
    ageRange: "Ages 14 – 16",
    badge: "Matriculation",
    desc: "A focused two-year path to the FBISE / BISE Abbottabad Secondary School Certificate - Biology & Computer Science groups available.",
    longDesc:
      "The Secondary years concentrate the curriculum toward the Federal and Provincial Boards. Students choose between the Biology group (the natural path into FSc Pre-Medical) and the Computer Science group, with rigorous coaching in Mathematics, English, Urdu, Islamiat, and Pakistan Studies. Continuous assessment, board-style mock examinations, and individual mentoring produce consistently strong results.",
    curriculum: [
      "English (Compulsory & Optional)",
      "Urdu (Compulsory)",
      "Mathematics - general & algebra",
      "Biology OR Computer Science (group choice)",
      "Physics & Chemistry (Science group)",
      "Islamic Studies (IX) & Pakistan Studies (X)",
    ],
    subjects: [
      "English",
      "Urdu",
      "Mathematics",
      "Physics",
      "Chemistry",
      "Biology / Computer Science",
      "Islamiat",
      "Pakistan Studies",
    ],
    outcomes: [
      "Strong SSC results in FBISE / BISE Abbottabad examinations",
      "Clarity on group selection for Higher Secondary",
      "Laboratory competence across the sciences",
      "Examination temperament built through structured mocks",
    ],
    image: "/real-assets/school/science-lab.jpg",
    accent: "#B8941F",
  },
  {
    slug: "higher-secondary",
    name: "Higher Secondary / FSc Pre-Medical (XI–XII)",
    shortName: "FSc Pre-Medical",
    grades: "Grades 11 – 12",
    years: "Pre-Medical FSc",
    duration: "2 years",
    ageRange: "Ages 16 – 18",
    badge: "Pre-Medical FSc",
    desc: "An immersive two-year Pre-Medical FSc programme preparing students for medical college entrance - MDCAT, KMU-CAT, and beyond.",
    longDesc:
      "The Higher Secondary years are designed for a single purpose: to prepare students for medical and life-sciences education at the university level. The Pre-Medical FSc curriculum - Biology, Chemistry, Physics, English, Urdu, and Islamic Studies - is taught by subject specialists and reinforced with weekly tests, integrated MDCAT coaching, and supervised laboratory practice. Pine Hills FSc graduates routinely progress to medical colleges across Pakistan.",
    curriculum: [
      "Biology - Botany, Zoology & Human Physiology",
      "Chemistry - Organic, Inorganic & Physical",
      "Physics - Mechanics, Electricity & Modern Physics",
      "English (Compulsory)",
      "Urdu (Compulsory)",
      "Islamic Studies (XI) & Pakistan Studies (XII)",
      "Integrated MDCAT coaching throughout",
    ],
    subjects: [
      "Biology",
      "Chemistry",
      "Physics",
      "English",
      "Urdu",
      "Islamiat / Pakistan Studies",
    ],
    outcomes: [
      "MDCAT- and KMU-CAT-ready graduates",
      "Strong FSc Part I & Part II board results",
      "Supervised laboratory and dissection practice",
      "A guided medical-college application portfolio",
    ],
    image: "/real-assets/school/library.jpg",
    accent: "#B8941F",
  },
];

/* ============================== WHY CHOOSE US ============================== */

export const WHY = [
  {
    icon: "faculty",
    title: "Experienced Faculty",
    body:
      "Subject specialists with an average of 15+ years in the classroom - many with postgraduate degrees and board-examination marking experience.",
  },
  {
    icon: "labs",
    title: "Modern Laboratories",
    body:
      "Purpose-built Physics, Chemistry, Biology, and Computer Science laboratories, stocked to the specifications of the FSc Pre-Medical syllabus.",
  },
  {
    icon: "results",
    title: "Proven Results",
    body:
      "A consistent record of A and A+ grades in FBISE / BISE Abbottabad examinations and a steady stream of MDCAT qualifiers each year.",
  },
  {
    icon: "character",
    title: "Character Building",
    body:
      "Morning assemblies, mentorship, house competitions, and community service shape honesty, discipline, and a sense of responsibility.",
  },
  {
    icon: "prep",
    title: "College Preparation",
    body:
      "Integrated MDCAT coaching, university-application mentoring, and a dedicated careers office guiding students toward medical and life-science colleges.",
  },
] as const;

/* ============================== STATS / TRUST STRIP ============================== */

export const SCHOOL_STATS = [
  { value: 1200, suffix: "+", label: "Students Enrolled" },
  { value: 85, suffix: "+", label: "Faculty & Staff" },
  { value: 94, suffix: "%", label: "Board Pass Rate" },
  { value: 25, suffix: "+", label: "Years of Excellence" },
] as const;

/* ============================== FEE STRUCTURE ============================== */

export const FEE_STRUCTURE = [
  {
    level: "Middle School (VI–VIII)",
    admission: "PKR 12,000",
    tuition: "PKR 4,500 / month",
    security: "PKR 3,000",
    lab: "Included",
    note: "Sibling concession: 10% on tuition",
  },
  {
    level: "Secondary (IX–X)",
    admission: "PKR 15,000",
    tuition: "PKR 5,500 / month",
    security: "PKR 4,000",
    lab: "PKR 2,000 / year",
    note: "Board examination fees charged separately",
  },
  {
    level: "FSc Pre-Medical (XI–XII)",
    admission: "PKR 18,000",
    tuition: "PKR 7,000 / month",
    security: "PKR 5,000",
    lab: "PKR 4,000 / year",
    note: "Includes MDCAT preparation materials",
  },
] as const;

/* ============================== ADMISSION STEPS ============================== */

export const ADMISSION_STEPS = [
  {
    step: "01",
    title: "Enquiry & Campus Visit",
    body:
      "Begin with a campus visit or an online enquiry. Meet the Head of Section, tour the laboratories, and discuss placement for the appropriate level.",
  },
  {
    step: "02",
    title: "Submission of Application",
    body:
      "Complete the online application and submit the student's last report card, character certificate, and two recent photographs along with the B-Form.",
  },
  {
    step: "03",
    title: "Entrance Assessment",
    body:
      "Sit a written assessment in English, Mathematics, and Science (Urdu additional for local applicants) followed by a brief interview with the section head.",
  },
  {
    step: "04",
    title: "Offer & Enrolment",
    body:
      "Successful candidates receive an offer letter within seven working days. Pay the admission fee to confirm the seat and complete orientation.",
  },
] as const;

export const ELIGIBILITY = [
  {
    level: "Middle School (VI–VIII)",
    age: "11 – 14 years",
    prior: "Primary School completion (Class V pass)",
    assessment: "Written test in English, Mathematics, and General Science",
  },
  {
    level: "Secondary (IX–X)",
    age: "14 – 16 years",
    prior: "Class VIII pass with minimum 60% marks",
    assessment: "Admission test in English, Mathematics, and Science",
  },
  {
    level: "FSc Pre-Medical (XI–XII)",
    age: "16 – 18 years",
    prior: "SSC / Matric with Science, minimum 70% marks",
    assessment: "Subject test in Biology, Chemistry, and Physics",
  },
] as const;

/* ============================== NEWS / ANNOUNCEMENTS ============================== */

export const SCHOOL_NEWS = [
  {
    tag: "Admissions",
    date: "Open now",
    title: "Admissions Open for the 2026 Academic Year",
    excerpt:
      "Applications are invited for Grade 6 through FSc Pre-Medical. Entrance assessments begin in February. Limited seats per section.",
    href: "/admissions",
  },
  {
    tag: "Results",
    date: "September 2025",
    title: "FSc Pre-Medical 2025 - 94% A & A+ Grades",
    excerpt:
      "Our FSc Pre-Medical cohort secured 94% A and A+ grades in the FBISE examinations, with 18 students qualifying for MDCAT on first attempt.",
    href: "/academics/higher-secondary",
  },
  {
    tag: "Campus",
    date: "August 2025",
    title: "Inauguration of the New Biology Laboratory",
    excerpt:
      "A purpose-built Biology laboratory - including modern microscopes, prepared slides, and a dedicated dissection station - opened this term.",
    href: "/about",
  },
  {
    tag: "Events",
    date: "May 2025",
    title: "Annual Declamation & Science Fair 2025",
    excerpt:
      "Houses competed in Urdu and English declamation alongside working science exhibits across Physics, Chemistry, and Biology.",
    href: "/about",
  },
] as const;

/* ============================== FAQ ============================== */

export const FAQ = [
  {
    q: "What grades does Pine Hills School & College offer?",
    a: "We offer a continuous academic journey from Grade 6 through FSc Pre-Medical (Grade 12) - three structured levels: Middle School (VI–VIII), Secondary (IX–X), and Higher Secondary Pre-Medical (XI–XII).",
  },
  {
    q: "Is the school affiliated with a recognised board?",
    a: "Yes. The Secondary and Higher Secondary levels are affiliated with the Federal Board of Intermediate and Secondary Education (FBISE) Islamabad and the Board of Intermediate and Secondary Education (BISE) Abbottabad. Students are registered with the appropriate board on enrolment.",
  },
  {
    q: "When do admissions open and what is the deadline?",
    a: "Admissions for the 2026 academic year are open now. Entrance assessments begin in February. We recommend applying early as seats per section are limited. Please see the Admissions page for the current schedule.",
  },
  {
    q: "What does the entrance assessment cover?",
    a: "The assessment depends on the level. For Middle School, it covers English, Mathematics, and General Science. For Secondary, English, Mathematics, and Science. For FSc Pre-Medical, a subject test in Biology, Chemistry, and Physics. Sample papers are shared after application submission.",
  },
  {
    q: "Does the school offer Pre-Medical MDCAT coaching?",
    a: "Yes. Integrated MDCAT coaching is built into the FSc Pre-Medical curriculum - weekly practice sessions, mock examinations, and dedicated mentoring are provided throughout the two-year programme at no additional cost.",
  },
  {
    q: "What is the medium of instruction?",
    a: "English is the primary medium of instruction across all levels. Urdu is taught as a compulsory first or second language, and Islamiat / Pakistan Studies are taught in line with the prescribed board curriculum.",
  },
  {
    q: "Does the school provide transport?",
    a: "Yes. We operate supervised transport routes covering Abbottabad city and the surrounding hill stations, including Havelian, Nathiagali, and the Murree road corridor. Routes are confirmed at the start of each academic year.",
  },
  {
    q: "Are sibling concessions available?",
    a: "Yes. A 10% concession on tuition is offered for the second and subsequent siblings enrolled at the school. Further information is available from the Accounts Office.",
  },
] as const;

/* ============================== TIMELINE (HISTORY) ============================== */

export const HISTORY = [
  {
    year: "1998",
    title: "Foundation",
    body:
      "Pine Hills School opens its doors on Murree Road, Abbottabad with three classrooms and a single cohort of Grade 6 students.",
  },
  {
    year: "2004",
    title: "Secondary Section",
    body:
      "The Secondary section (IX–X) is established with formal FBISE affiliation; the first Matric cohort sits board examinations in 2006.",
  },
  {
    year: "2011",
    title: "Higher Secondary",
    body:
      "The FSc Pre-Medical programme is introduced, with purpose-built laboratories for Biology, Chemistry, and Physics.",
  },
  {
    year: "2017",
    title: "MDCAT Coaching",
    body:
      "Integrated MDCAT coaching is embedded into the FSc curriculum; Pine Hills students begin securing medical college seats each year.",
  },
  {
    year: "2023",
    title: "Campus Expansion",
    body:
      "A new science block and library wing are added, raising the campus capacity to over twelve hundred students.",
  },
  {
    year: "2026",
    title: "Admissions Open",
    body:
      "Pine Hills continues its twenty-eighth academic year - admissions are now open across all three levels for the 2026 academic year.",
  },
] as const;

/* ============================== LEADERSHIP ============================== */

export const SCHOOL_LEADERS = [
  {
    role: "Chairman",
    name: "Mr. Mushtaq Ahmed Ghani",
    experience: "Four decades in education and public service",
    initials: "MG",
    note: "Founder of the Pine Hills institutions, Abbottabad.",
  },
  {
    role: "Principal",
    name: "Dr. Ayesha Rahman",
    experience: "Ph.D. Education · 22 years in academic leadership",
    initials: "AR",
    note: "Leads curriculum, faculty development, and student outcomes.",
  },
  {
    role: "Vice Principal - Academics",
    name: "Mr. Imran Siddiqui",
    experience: "M.Sc. Physics · 18 years teaching FSc",
    initials: "IS",
    note: "Oversees the Secondary and Higher Secondary sections.",
  },
  {
    role: "Head of Pre-Medical",
    name: "Dr. Sana Mahmood",
    experience: "MBBS, M.Phil. Physiology · MDCAT mentor",
    initials: "SM",
    note: "Directs the FSc Pre-Medical programme and MDCAT coaching.",
  },
] as const;

/* ============================== NAV ============================== */

export const SCHOOL_NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Academics", href: "/academics" },
  { label: "Admissions", href: "/admissions" },
  { label: "Contact", href: "/contact" },
] as const;

/* ============================== MISSION / VISION ============================== */

export const MISSION_VISION = {
  mission:
    "To provide a rigorous and humane education - from the early years of Middle School to the threshold of medical college - that builds scholarship, character, and the habits of mind upon which a life of purpose is built.",
  vision:
    "To be the school of choice in northern Pakistan for families who seek an institution where academic ambition and the formation of character are pursued together - where every child is known, mentored, and prepared for university and a life of service.",
  values: [
    { title: "Scholarship", body: "A serious, daily commitment to learning, evidence, and inquiry." },
    { title: "Character", body: "Honesty, courtesy, and the discipline of doing what is right, quietly." },
    { title: "Service", body: "An education that culminates in service to community and country." },
    { title: "Belonging", body: "A community where every student is known, mentored, and supported." },
  ],
} as const;
