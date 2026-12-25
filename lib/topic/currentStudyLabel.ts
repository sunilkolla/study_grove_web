import type { SubjectPin } from "@/lib/topic/subjectPin";

export type CurrentStudyLabelInput = {
  subjectLabel: string;
  pin?: SubjectPin;
  subtopicCode?: string;
  subtopicName?: string;
  mainTopicTitle?: string;
};

export function formatCurrentStudySummary({
  subjectLabel,
  pin,
  subtopicCode,
  subtopicName,
  mainTopicTitle,
}: CurrentStudyLabelInput): string {
  if (pin?.kind === "mainTopic" && mainTopicTitle) {
    return `${subjectLabel} · ${mainTopicTitle} · all subtopics`;
  }
  if (subtopicCode && subtopicName) {
    return `${subjectLabel} · ${subtopicCode} ${subtopicName}`;
  }
  return `${subjectLabel} · Pin a topic or subtopic`;
}

export function currentStudyHasPin(input: CurrentStudyLabelInput): boolean {
  return (
    (input.pin?.kind === "mainTopic" && Boolean(input.mainTopicTitle)) ||
    Boolean(input.subtopicCode && input.subtopicName)
  );
}