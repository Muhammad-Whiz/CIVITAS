/**
 * Student Welfare Hub — curated external resources.
 *
 * Data-driven, static, typed. No DB involvement: this page is maintained in
 * code so every link is reviewed and honest. Descriptions state what each
 * resource actually offers — no invented partnerships. Links are provided for
 * student convenience; inclusion does not imply endorsement unless a link is
 * explicitly part of the Founder's Network.
 */

export type WelfareCategory =
  | "Founder's Network"
  | "Learning & Reference"
  | "Medical & Health"
  | "Pakistan & Humanitarian"
  | "Career & Opportunity";

export type WelfareLink = {
  /** Display name of the resource. */
  name: string;
  /** Absolute external URL. */
  url: string;
  /** 1–2 sentence honest description of what students will find there. */
  description: string;
  /** Category used for the directory filters. */
  category: WelfareCategory;
  /** Registrable domain, e.g. "who.int" — used for the favicon service. */
  domain: string;
  /** Featured links render as large cards in the Founder's Network section. */
  featured?: boolean;
};

/** Filter tabs, in display order. "All" is handled by the directory component. */
export const WELFARE_CATEGORIES: Exclude<WelfareCategory, "Founder's Network">[] = [
  "Learning & Reference",
  "Medical & Health",
  "Pakistan & Humanitarian",
  "Career & Opportunity",
];

/** Google S2 favicon service — public, no key required. */
export function welfareFaviconUrl(domain: string, size: 64 | 128 = 128): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=${size}`;
}

export const WELFARE_LINKS: WelfareLink[] = [
  /* ---------------- Featured — Founder's Network ---------------- */
  {
    name: "1 Nation Pakistan",
    url: "https://1nationpakistan.org",
    description:
      "A youth-powered national movement for unity, service and opportunity in Pakistan.",
    category: "Founder's Network",
    domain: "1nationpakistan.org",
    featured: true,
  },
  {
    name: "Muhammad Whiz",
    url: "https://muhammadwhiz.vercel.app",
    description:
      "Portfolio of the platform's designer & developer — 41 shipped software projects.",
    category: "Founder's Network",
    domain: "muhammadwhiz.vercel.app",
    featured: true,
  },

  /* ---------------- Learning & Reference ---------------- */
  {
    name: "Wikipedia",
    url: "https://www.wikipedia.org",
    description:
      "The free encyclopedia in hundreds of languages. A solid first stop for orienting yourself on any topic before diving into primary sources.",
    category: "Learning & Reference",
    domain: "wikipedia.org",
  },
  {
    name: "YouTube",
    url: "https://www.youtube.com",
    description:
      "Tutorials, recorded lectures and clinical skill demonstrations. Channels run by educators and hospitals make it one of the most practical study aids students already use daily.",
    category: "Learning & Reference",
    domain: "youtube.com",
  },
  {
    name: "Khan Academy",
    url: "https://www.khanacademy.org",
    description:
      "Free courses and practice exercises across the sciences, including a dedicated health & medicine section. Short lessons that pair well with coursework revision.",
    category: "Learning & Reference",
    domain: "khanacademy.org",
  },
  {
    name: "OpenStax",
    url: "https://openstax.org",
    description:
      "Free, peer-reviewed textbooks from Rice University — including anatomy & physiology titles many nursing programmes align with. Read online or download a PDF at no cost.",
    category: "Learning & Reference",
    domain: "openstax.org",
  },
  {
    name: "Google Scholar",
    url: "https://scholar.google.com",
    description:
      "Search across scholarly literature — theses, citations and journal articles. The quickest way to check a claim against published research.",
    category: "Learning & Reference",
    domain: "scholar.google.com",
  },
  {
    name: "Coursera",
    url: "https://www.coursera.org",
    description:
      "University-taught online courses, many auditable for free. Useful for structured certificates in public health, nutrition and research methods.",
    category: "Learning & Reference",
    domain: "coursera.org",
  },
  {
    name: "edX",
    url: "https://www.edx.org",
    description:
      "Free online courses from global universities such as Harvard and MIT. Science and healthcare foundations courses suit self-paced study between terms.",
    category: "Learning & Reference",
    domain: "edx.org",
  },
  {
    name: "Anki",
    url: "https://apps.ankiweb.net",
    description:
      "Spaced-repetition flashcards — the memorisation system nursing students worldwide use for drug classes, lab values and exam prep. Free on desktop and web.",
    category: "Learning & Reference",
    domain: "apps.ankiweb.net",
  },

  /* ---------------- Medical & Health ---------------- */
  {
    name: "World Health Organization",
    url: "https://www.who.int",
    description:
      "Global health guidance, fact sheets and disease outbreak news straight from the UN's health agency. Authoritative reference for public health assignments.",
    category: "Medical & Health",
    domain: "who.int",
  },
  {
    name: "MedlinePlus",
    url: "https://medlineplus.gov",
    description:
      "Trusted consumer-health information from the US National Library of Medicine. Clear explanations of conditions, drugs, tests and procedures.",
    category: "Medical & Health",
    domain: "medlineplus.gov",
  },
  {
    name: "PubMed",
    url: "https://pubmed.ncbi.nlm.nih.gov",
    description:
      "The biomedical research database — over 35 million citations from MEDLINE and journals. Essential for evidence-based practice literature reviews.",
    category: "Medical & Health",
    domain: "pubmed.ncbi.nlm.nih.gov",
  },
  {
    name: "Mayo Clinic",
    url: "https://www.mayoclinic.org",
    description:
      "Clinical knowledge and patient-facing guides from one of the world's leading hospital systems. Well-organised symptom, condition and procedure explainers.",
    category: "Medical & Health",
    domain: "mayoclinic.org",
  },
  {
    name: "CDC",
    url: "https://www.cdc.gov",
    description:
      "The US Centers for Disease Control & Prevention — disease prevention guidance, vaccination schedules and public-health data used as reference worldwide.",
    category: "Medical & Health",
    domain: "cdc.gov",
  },
  {
    name: "Nursing Times",
    url: "https://www.nursingtimes.net",
    description:
      "Nursing practice and professional news from the UK. Practice-focused articles, clinical updates and career perspectives for working nurses.",
    category: "Medical & Health",
    domain: "nursingtimes.net",
  },

  /* ---------------- Pakistan & Humanitarian ---------------- */
  {
    name: "Pakistan Red Crescent",
    url: "https://www.prcs.org.pk",
    description:
      "The national humanitarian society — first-aid training, blood donation and volunteer programmes across Pakistan. A natural home for student volunteers.",
    category: "Pakistan & Humanitarian",
    domain: "prcs.org.pk",
  },
  {
    name: "Edhi Foundation",
    url: "https://edhi.org",
    description:
      "Pakistan's largest welfare network — ambulances, shelters, orphanages and burial services, run on public donations since 1951.",
    category: "Pakistan & Humanitarian",
    domain: "edhi.org",
  },
  {
    name: "Indus Hospital & Health Network",
    url: "https://indushospital.org.pk",
    description:
      "Provides quality healthcare completely free of charge to those who cannot afford it, with hospitals and primary-care sites across Pakistan.",
    category: "Pakistan & Humanitarian",
    domain: "indushospital.org.pk",
  },
  {
    name: "Shaukat Khanum Memorial Trust",
    url: "https://www.shaukatkhanum.org.pk",
    description:
      "Pakistan's pioneer institution for free cancer care, founded by Imran Khan in memory of his mother. Oncology nursing placements and research output of note.",
    category: "Pakistan & Humanitarian",
    domain: "shaukatkhanum.org.pk",
  },
  {
    name: "HEC Digital Library",
    url: "https://www.digitallibrary.edu.pk",
    description:
      "The Higher Education Commission's digital library — e-journals and databases accessible to students and faculty of recognised Pakistani institutions.",
    category: "Pakistan & Humanitarian",
    domain: "digitallibrary.edu.pk",
  },

  /* ---------------- Career & Opportunity ---------------- */
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com",
    description:
      "Professional networking and the largest source of nursing & allied-health job listings. A complete profile is now expected at every interview.",
    category: "Career & Opportunity",
    domain: "linkedin.com",
  },
  {
    name: "UNICEF",
    url: "https://www.unicef.org",
    description:
      "Child welfare, immunisation and health programmes worldwide — plus internships, junior professional and consultancy pathways for graduates.",
    category: "Career & Opportunity",
    domain: "unicef.org",
  },
  {
    name: "UN Volunteers",
    url: "https://www.unv.org",
    description:
      "Volunteer pathways with the United Nations — on-site and online assignments open to young professionals, including health & community-service roles.",
    category: "Career & Opportunity",
    domain: "unv.org",
  },
];

/** Featured (Founder's Network) links, in display order. */
export const WELFARE_FEATURED: WelfareLink[] = WELFARE_LINKS.filter((l) => l.featured);

/** Directory links grouped by category, preserving authored order. */
export const WELFARE_BY_CATEGORY = WELFARE_CATEGORIES.map((category) => ({
  category,
  links: WELFARE_LINKS.filter((l) => l.category === category),
}));

/** Convenience export for the page footer strip. */
export const WELFARE_CREDIT = {
  curator: "PineHills",
  maintainer: { name: "Muhammad Whiz", url: "https://muhammadwhiz.vercel.app" },
};
