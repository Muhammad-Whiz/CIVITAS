import { LEVELS } from "@/lib/school-content";
import { SchoolLevelDetail } from "@/components/school/level-detail";

export const metadata = {
  title: "FSc Pre-Medical (XI–XII)",
  description:
    "Pine Hills FSc Pre-Medical - an immersive two-year programme preparing students for medical college entrance (MDCAT, KMU-CAT) and beyond.",
};

export default function HigherSecondaryPage() {
  const level = LEVELS.find((l) => l.slug === "higher-secondary")!;
  return <SchoolLevelDetail level={level} />;
}
