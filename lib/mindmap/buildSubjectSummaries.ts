import {
  GCSE_SYLLABUS_BY_SUBJECT,
  SYLLABUS_SUBJECTS,
  type SyllabusMainTopic,
  type SyllabusSubjectCode,
  type SyllabusSubtopic,
} from "@/data/gcseSyllabus";

export type MindMapSubtopicRef = {
  topic: SyllabusMainTopic;
  subtopic: SyllabusSubtopic;
};

export type SubjectSummary = {
  id: SyllabusSubjectCode;
  label: string;
  topics: SyllabusMainTopic[];
  allSubs: MindMapSubtopicRef[];
  avgMastery: number;
  focusCount: number;
  growingCount: number;
  weakest: MindMapSubtopicRef | null;
};

function bandCounts(allSubs: MindMapSubtopicRef[]) {
  const focusCount = allSubs.filter((item) => item.subtopic.masteryPercent < 60).length;
  const growingCount = allSubs.filter(
    (item) =>
      item.subtopic.masteryPercent >= 60 && item.subtopic.masteryPercent < 70,
  ).length;
  return { focusCount, growingCount };
}

export function buildSubjectSummaries(): SubjectSummary[] {
  return SYLLABUS_SUBJECTS.map((subj) => {
    const topics = GCSE_SYLLABUS_BY_SUBJECT[subj.code];
    const allSubs: MindMapSubtopicRef[] = topics.flatMap((topic) =>
      topic.subtopics.map((subtopic) => ({ topic, subtopic })),
    );
    const avgMastery =
      allSubs.length > 0
        ? Math.round(
            allSubs.reduce((sum, item) => sum + item.subtopic.masteryPercent, 0) /
              allSubs.length,
          )
        : 0;
    const { focusCount, growingCount } = bandCounts(allSubs);
    const sortedWeakest = [...allSubs].sort(
      (a, b) => a.subtopic.masteryPercent - b.subtopic.masteryPercent,
    );
    return {
      id: subj.code,
      label: subj.label,
      topics,
      allSubs,
      avgMastery,
      focusCount,
      growingCount,
      weakest: sortedWeakest[0] ?? null,
    };
  });
}

export type TotalBandStats = {
  total: number;
  focus: number;
  growing: number;
  steady: number;
};

export function computeTotalBandStats(summaries: SubjectSummary[]): TotalBandStats {
  const allSubs = summaries.flatMap((s) => s.allSubs);
  const focus = allSubs.filter((item) => item.subtopic.masteryPercent < 60).length;
  const growing = allSubs.filter(
    (item) =>
      item.subtopic.masteryPercent >= 60 && item.subtopic.masteryPercent < 70,
  ).length;
  const steady = allSubs.filter((item) => item.subtopic.masteryPercent >= 70).length;
  return { total: allSubs.length, focus, growing, steady };
}