import { LEVELS } from "@/lib/school-content";
import { SchoolLevelDetail } from "@/components/school/level-detail";

export const metadata = {
  title: "Secondary School (IX–X)",
  description:
    "Pine Hills Secondary School - a focused two-year path to the FBISE / BISE Abbottabad Matriculation certificate. Biology & Computer Science groups available.",
};

export default function SecondaryPage() {
  const level = LEVELS.find((l) => l.slug === "secondary")!;
  return <SchoolLevelDetail level={level} />;
}
