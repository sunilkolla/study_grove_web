"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { COMPANIONS } from "@/data/meditative/studyData";
import { SYLLABUS_SUBJECTS, type SyllabusSubjectCode } from "@/data/gcseSyllabus";
import { useStudyTopicSelection } from "@/hooks/useStudyTopicSelection";
import { meditativeSubjectIdFromSyllabusCode } from "@/lib/meditative/subjectBridge";
import {
  loadMeditativePrefs,
  saveMeditativePrefs,
} from "@/lib/meditative/prefs";
import {
  buildSubjectSummaries,
  computeTotalBandStats,
} from "@/lib/mindmap/buildSubjectSummaries";
import type { MasteryBand } from "@/lib/mindmap/masteryBands";
import { examBoardSidebarLabel } from "@/lib/examBoards";
import type { ExamBoard, YearGroup } from "@/types";
import type { SubjectPin } from "@/lib/topic/subjectPin";
import { MindMapHeader } from "./MindMapHeader";
import { MindMapFilterBar } from "./MindMapFilterBar";
import { MindMapAllSubjectsView } from "./MindMapAllSubjectsView";
import { MindMapSubjectBranchView } from "./MindMapSubjectBranchView";
import { MindMapSelectedNodePanel } from "./MindMapSelectedNodePanel";
import type { MindMapViewSubject, SelectedMindMapNode } from "./mindMapTypes";

const SYLLABUS_CODES = new Set(SYLLABUS_SUBJECTS.map((s) => s.code));

function parseViewSubject(param: string | null): MindMapViewSubject {
  if (param && SYLLABUS_CODES.has(param as SyllabusSubjectCode)) {
    return param as SyllabusSubjectCode;
  }
  return "all";
}

type MindMapsPageClientProps = {
  yearGroup: YearGroup;
  examBoard: ExamBoard;
};

export function MindMapsPageClient({ yearGroup, examBoard }: MindMapsPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const topic = useStudyTopicSelection();

  const subjectSummaries = useMemo(() => buildSubjectSummaries(), []);
  const totalStats = useMemo(
    () => computeTotalBandStats(subjectSummaries),
    [subjectSummaries],
  );

  const [viewSubject, setViewSubject] = useState<MindMapViewSubject>(() =>
    parseViewSubject(searchParams.get("subject")),
  );
  const [bandFilter, setBandFilter] = useState<MasteryBand>("all");
  const [selectedNode, setSelectedNode] = useState<SelectedMindMapNode | null>(null);

  const prefs = loadMeditativePrefs();
  const companion =
    COMPANIONS.find((c) => c.id === prefs.selectedCompanion) ?? COMPANIONS[0];

  const activeSubjectSummary =
    viewSubject === "all"
      ? null
      : subjectSummaries.find((s) => s.id === viewSubject) ?? null;

  useEffect(() => {
    const fromUrl = parseViewSubject(searchParams.get("subject"));
    setViewSubject(fromUrl);
    setSelectedNode(null);
  }, [searchParams]);

  useEffect(() => {
    if (!activeSubjectSummary) return;
    if (selectedNode && selectedNode.subject === activeSubjectSummary.id) return;
    if (activeSubjectSummary.weakest) {
      setSelectedNode({
        subject: activeSubjectSummary.id,
        topic: activeSubjectSummary.weakest.topic,
        subtopic: activeSubjectSummary.weakest.subtopic,
      });
    }
  }, [activeSubjectSummary, selectedNode]);

  const syncSubjectUrl = useCallback(
    (subject: MindMapViewSubject) => {
      const params = new URLSearchParams(searchParams.toString());
      if (subject === "all") params.delete("subject");
      else params.set("subject", subject);
      const qs = params.toString();
      router.replace(qs ? `/mindmaps?${qs}` : "/mindmaps", { scroll: false });
    },
    [router, searchParams],
  );

  const pinMatches = useCallback(
    (subject: SyllabusSubjectCode, topicId: string, subtopicId: string | null) => {
      const pin: SubjectPin | undefined = topic.getPinForSubject(subject);
      if (!pin) return false;
      if (subtopicId) {
        return pin.kind === "subtopic" && pin.subtopicId === subtopicId;
      }
      return pin.kind === "mainTopic" && pin.mainTopicId === topicId;
    },
    [topic],
  );

  const handlePinTopic = useCallback(
    (subject: SyllabusSubjectCode, topicId: string, subtopicId: string | null) => {
      topic.setSyllabusSubject(subject);
      if (subtopicId) topic.pinAsCurrent(subtopicId);
      else if (topicId) topic.pinMainTopicAsCurrent(topicId, subject);
    },
    [topic],
  );

  const handlePracticeNow = useCallback(
    (subject: SyllabusSubjectCode, topicId: string, subtopicId: string | null) => {
      handlePinTopic(subject, topicId, subtopicId);
      const medSubject = meditativeSubjectIdFromSyllabusCode(subject);
      if (medSubject !== "all") {
        saveMeditativePrefs({
          ...loadMeditativePrefs(),
          selectedSubject: medSubject,
        });
      }
      router.push("/focus");
    },
    [handlePinTopic, router],
  );

  const handleSelectSubject = (subject: MindMapViewSubject) => {
    setViewSubject(subject);
    setSelectedNode(null);
    syncSubjectUrl(subject);
    if (subject !== "all") topic.setSyllabusSubject(subject);
  };

  const curriculumLabel = examBoardSidebarLabel(examBoard);

  const selectedPinned =
    selectedNode && activeSubjectSummary
      ? pinMatches(
          selectedNode.subject,
          selectedNode.topic.id,
          selectedNode.subtopic?.id ?? null,
        )
      : false;

  return (
    <div className="-m-4 min-h-[calc(100vh-4rem)] bg-[#f8f5ef] p-4 transition-colors duration-200 dark:bg-[#141c2b] sm:-m-5 sm:p-5 xl:-m-6 xl:p-6">
      <main className="mx-auto w-full max-w-6xl px-1 pb-16 pt-2 sm:px-3">
        <MindMapHeader
          companionId={companion.id}
          companionName={companion.name}
          companionAuraColor={companion.auraColor}
          focusSubtopicCount={totalStats.focus}
        />

        <MindMapFilterBar
          viewSubject={viewSubject}
          bandFilter={bandFilter}
          subjectSummaries={subjectSummaries}
          totalStats={totalStats}
          onSelectSubject={handleSelectSubject}
          onSelectBand={setBandFilter}
        />

        {viewSubject === "all" && (
          <MindMapAllSubjectsView
            yearGroup={yearGroup}
            curriculumLabel={curriculumLabel}
            subjectSummaries={subjectSummaries}
            bandFilter={bandFilter}
            isPinned={pinMatches}
            onOpenSubject={(id) => handleSelectSubject(id)}
            onSelectNode={setSelectedNode}
            onPracticeNow={handlePracticeNow}
            onPinTopic={handlePinTopic}
          />
        )}

        {activeSubjectSummary && (
          <>
            <MindMapSubjectBranchView
              activeSubjectSummary={activeSubjectSummary}
              bandFilter={bandFilter}
              selectedNode={selectedNode}
              isPinned={pinMatches}
              onBackToAll={() => handleSelectSubject("all")}
              onSelectNode={setSelectedNode}
            />

            {selectedNode && (
              <div className="mt-6">
                <MindMapSelectedNodePanel
                  activeSubjectSummary={activeSubjectSummary}
                  selectedNode={selectedNode}
                  nodePinned={selectedPinned}
                  onPin={() =>
                    handlePinTopic(
                      selectedNode.subject,
                      selectedNode.topic.id,
                      selectedNode.subtopic?.id ?? null,
                    )
                  }
                  onPractice={() =>
                    handlePracticeNow(
                      selectedNode.subject,
                      selectedNode.topic.id,
                      selectedNode.subtopic?.id ?? null,
                    )
                  }
                />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}