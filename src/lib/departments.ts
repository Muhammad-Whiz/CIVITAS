import { DEPARTMENTS, PROGRAMS } from "@/lib/content";
import type { Program } from "@/lib/content";

export type Department = {
  slug: string;
  name: string;
  description: string;
  image: string;
  heroTitle: string;
  heroAccent: string[];
  programs: Program[];
  programsHeading: string;
  programsAccent: string[];
  careersIntro: string;
  careers: string[];
};

export function getDepartment(slug: string): Department | undefined {
  const base = DEPARTMENTS.find((d) => d.slug === slug);
  if (!base) return undefined;

  const nursing = slug === "nursing";

  return {
    slug: base.slug,
    name: base.name,
    description: base.description,
    image: base.image,
    heroTitle: nursing
      ? "Nursing: the art and science of caring."
      : "Allied Health: the experts behind every diagnosis.",
    heroAccent: nursing ? ["caring."] : ["diagnosis."],
    programs: PROGRAMS.filter((p) => p.department === base.name),
    programsHeading: nursing ? "From first semester to specialist practice." : "Four degrees that power the hospital.",
    programsAccent: nursing ? ["specialist"] : ["power"],
    careersIntro: nursing
      ? "Pine Hills nursing graduates serve in tertiary hospitals, community health programs, and international healthcare systems, with KMU-recognized credentials that travel."
      : "Allied health professionals are the technical backbone of modern medicine. Our graduates step directly into operation theatres, imaging suites, and pharmacies.",
    careers: nursing
      ? [
          "Staff Nurse: tertiary care hospitals",
          "Nursing Officer: public & private sector",
          "Community & Public Health Nurse",
          "International placements (Gulf, UK pathways)",
          "Clinical Instructor / Educator",
          "Post RN BSN & MSN progression",
        ]
      : [
          "Radiographer / Imaging Technologist",
          "Anesthesia Technologist: OT teams",
          "Surgical Technologist: operation theatres",
          "Community Pharmacist / Dispenser",
          "Lab & diagnostic departments",
          "BS→MS specializations",
        ],
  };
}
