import { LEVELS } from "@/lib/school-content";
import { SchoolLevelDetail } from "@/components/school/level-detail";

export const metadata = {
  title: "Middle School (VI–VIII)",
  description:
    "Pine Hills Middle School - a rigorous, nurturing three-year foundation for Grades 6 through 8 in Abbottabad. Strong fundamentals in languages, mathematics, science, and character formation.",
};

export default function MiddleSchoolPage() {
  const level = LEVELS.find((l) => l.slug === "middle")!;
  return <SchoolLevelDetail level={level} />;
}
