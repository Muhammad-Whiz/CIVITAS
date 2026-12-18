"use client";

/**
 * DashboardTabs - the six digital-campus modules on the dashboard,
 * backed by the same serialised payload as /api/portal/me and the
 * dedicated sub-pages. Also renders the four stat cards client-side
 * (icons can't cross the server → client boundary as props).
 */
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, CalendarCheck2, GraduationCap, Receipt } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AnnouncementsSection,
  CalendarSection,
  CoursesSection,
  DocumentsSection,
  FeesSection,
  OverviewSection,
  StatCard,
} from "@/components/portal/sections";
import { formatPKR } from "@/lib/portal-format";
import type { StudentDashboardData } from "@/lib/portal-data";

/**
 * Stat cards - rendered inside the client boundary so Lucide icons stay local.
 */
export function DashboardStats({ data }: { data: StudentDashboardData }) {
  const { student } = data;
  const unpaidCount = data.fees.filter((f) => f.status !== "PAID").length;

  return (
    <section aria-label="Academic snapshot" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Current Semester"
        value={`Semester ${student.semester}`}
        sub={`Section ${student.section} · ${student.programName}`}
        icon={GraduationCap}
        tone="gold"
        delay={0}
      />
      <StatCard
        label="Fee Status"
        value={
          data.feeOutstanding === 0 ? (
            <span className="text-emerald-700 dark:text-emerald-400">Cleared</span>
          ) : (
            formatPKR(data.feeOutstanding)
          )
        }
        sub={
          data.feeOutstanding === 0
            ? "All issued challans are fully settled"
            : `${formatPKR(data.feeOutstanding)} outstanding across ${unpaidCount} ${unpaidCount === 1 ? "challan" : "challans"}`
        }
        icon={Receipt}
        tone={data.feeOutstanding === 0 ? "success" : "default"}
        delay={0.05}
      />
      <StatCard
        label="Enrolled Courses"
        value={data.enrollments.length}
        sub={
          data.enrollments.length === 0
            ? "Curriculum is published by your department"
            : "Registered for the current semester"
        }
        icon={BookOpen}
        delay={0.1}
      />
      <StatCard
        label="Attendance"
        value="Semester-end sync"
        sub="Attendance records sync from the examination department at semester end"
        icon={CalendarCheck2}
        delay={0.15}
      />
    </section>
  );
}

const TABS = [
  { value: "overview", label: "Overview" },
  { value: "courses", label: "Courses" },
  { value: "documents", label: "Documents" },
  { value: "fees", label: "Fees" },
  { value: "announcements", label: "Announcements" },
  { value: "calendar", label: "Calendar" },
] as const;

export function DashboardTabs({ data }: { data: StudentDashboardData }) {
  const reduce = useReducedMotion();

  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-2xl border border-border bg-muted/60 p-1.5 sm:w-fit" aria-label="Digital campus modules">
        {TABS.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className="min-h-9 rounded-lg px-3 text-[12.5px] font-medium sm:text-[13px]">
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <motion.div
        key="tab-body"
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mt-5"
      >
        <TabsContent value="overview" className="mt-0">
          <OverviewSection data={data} />
        </TabsContent>
        <TabsContent value="courses" className="mt-0">
          <CoursesSection enrollments={data.enrollments} programSlug={data.student.programSlug} semester={data.student.semester} />
        </TabsContent>
        <TabsContent value="documents" className="mt-0">
          <DocumentsSection documents={data.documents} />
        </TabsContent>
        <TabsContent value="fees" className="mt-0">
          <FeesSection fees={data.fees} outstanding={data.feeOutstanding} />
        </TabsContent>
        <TabsContent value="announcements" className="mt-0">
          <AnnouncementsSection announcements={data.announcements} />
        </TabsContent>
        <TabsContent value="calendar" className="mt-0">
          <CalendarSection fees={data.fees} />
        </TabsContent>
      </motion.div>
    </Tabs>
  );
}
