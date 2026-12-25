import type { SyllabusMainTopic, SyllabusSubjectCode, SyllabusSubtopic } from "@/data/gcseSyllabus";

export type MindMapViewSubject = "all" | SyllabusSubjectCode;

export type SelectedMindMapNode = {
  subject: SyllabusSubjectCode;
  topic: SyllabusMainTopic;
  subtopic: SyllabusSubtopic | null;
};