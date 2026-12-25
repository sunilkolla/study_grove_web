import type { SyllabusSubjectCode } from "@/data/gcseSyllabus";
import type { SubjectCode } from "@/types";
import type { MeditativeSubjectId } from "@/types/meditative";

const MEDITATIVE_TO_CODE: Record<
  Exclude<MeditativeSubjectId, "all">,
  SubjectCode
> = {
  biology: "BIOLOGY",
  maths: "MATHS",
  chemistry: "CHEMISTRY",
  physics: "PHYSICS",
  english: "ENGLISH_LANGUAGE",
  geography: "GEOGRAPHY",
};

const MEDITATIVE_TO_SYLLABUS: Record<
  Exclude<MeditativeSubjectId, "all">,
  SyllabusSubjectCode
> = {
  biology: "BIOLOGY",
  maths: "MATHS",
  chemistry: "CHEMISTRY",
  physics: "PHYSICS",
  english: "ENGLISH",
  geography: "GEOGRAPHY",
};

const SYLLABUS_TO_MEDITATIVE: Partial<
  Record<SyllabusSubjectCode, Exclude<MeditativeSubjectId, "all">>
> = {
  BIOLOGY: "biology",
  MATHS: "maths",
  CHEMISTRY: "chemistry",
  PHYSICS: "physics",
  ENGLISH: "english",
  GEOGRAPHY: "geography",
};

export function meditativeSubjectToCode(
  subject: MeditativeSubjectId,
): SubjectCode | undefined {
  if (subject === "all") return undefined;
  return MEDITATIVE_TO_CODE[subject];
}

export function syllabusCodeFromMeditativeSubject(
  subject: MeditativeSubjectId,
  fallback: SyllabusSubjectCode = "BIOLOGY",
): SyllabusSubjectCode {
  if (subject === "all") return fallback;
  return MEDITATIVE_TO_SYLLABUS[subject];
}

export function meditativeSubjectIdFromSyllabusCode(
  code: SyllabusSubjectCode,
): Exclude<MeditativeSubjectId, "all"> | "all" {
  return SYLLABUS_TO_MEDITATIVE[code] ?? "all";
}