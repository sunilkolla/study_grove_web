/**
 * Schedule-facing curriculum helpers.
 * Full topic trees live in gcseSyllabus.ts (Physics Topics 1–4 + other subjects).
 */

import {
  GCSE_SYLLABUS_BY_SUBJECT,
  getMainTopicForSubtopic,
  getSubtopicById,
  SYLLABUS_SUBJECTS,
  type SyllabusMainTopic,
  type SyllabusSubjectCode,
  type SyllabusSubtopic,
} from "@/data/gcseSyllabus";

export {
  GCSE_SYLLABUS_BY_SUBJECT,
  getMainTopicForSubtopic,
  getSubtopicById,
  SYLLABUS_SUBJECTS,
  type SyllabusMainTopic,
  type SyllabusSubjectCode,
  type SyllabusSubtopic,
};

export type MasteryDisplayStatus =
  | "Mastered"
  | "In progress"
  | "Needs review"
  | "Not started";

export function masteryDisplayStatus(percent: number): MasteryDisplayStatus {
  if (percent >= 80) return "Mastered";
  if (percent >= 50) return "In progress";
  if (percent > 0) return "Needs review";
  return "Not started";
}

export function masteryStatusClass(status: MasteryDisplayStatus): string {
  switch (status) {
    case "Mastered":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300";
    case "In progress":
      return "bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300";
    case "Needs review":
      return "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300";
    default:
      return "bg-slate-100 text-slate-600 dark:bg-[#273853] dark:text-[#a0b9d9]";
  }
}

export function listMainTopics(
  subject: SyllabusSubjectCode,
): SyllabusMainTopic[] {
  return GCSE_SYLLABUS_BY_SUBJECT[subject] ?? [];
}

export function countMasteredSubtopics(subject: SyllabusSubjectCode): {
  mastered: number;
  total: number;
} {
  const topics = listMainTopics(subject);
  const all = topics.flatMap((t) => t.subtopics);
  const mastered = all.filter((s) => s.masteryPercent >= 80).length;
  return { mastered, total: all.length };
}

export function formatSubtopicLabel(st: SyllabusSubtopic): string {
  return `${st.code} · ${st.name}`;
}

export const SCHEDULE_PICKER_SUBJECTS: SyllabusSubjectCode[] = [
  "PHYSICS",
  "BIOLOGY",
  "CHEMISTRY",
  "MATHS",
  "COMPUTER_SCIENCE",
];