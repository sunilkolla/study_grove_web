import type { SubjectCode } from "@/types";
import type { MeditativeSubjectId } from "@/types/meditative";

const TO_CODE: Record<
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

export function meditativeSubjectToCode(
  subject: MeditativeSubjectId,
): SubjectCode | undefined {
  if (subject === "all") return undefined;
  return TO_CODE[subject];
}