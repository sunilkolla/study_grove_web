"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SyllabusNavigator } from "@/components/topic/SyllabusNavigator";
import { SANCTUARIES } from "@/data/meditative/studyData";
import {
  getSubtopicById,
  SYLLABUS_SUBJECTS as NAV_SUBJECTS,
  type SyllabusSubjectCode,
} from "@/data/gcseSyllabus";
import { findMainTopic } from "@/lib/topic/subjectPin";
import { useStudyTopicSelection } from "@/hooks/useStudyTopicSelection";
import { forestTreesToGroveFooter } from "@/lib/meditative/forestTreeVisual";
import {
  meditativeSubjectIdFromSyllabusCode,
  syllabusCodeFromMeditativeSubject,
} from "@/lib/meditative/subjectBridge";
import {
  DEFAULT_MEDITATIVE_PREFS,
  loadMeditativePrefs,
  saveMeditativePrefs,
} from "@/lib/meditative/prefs";
import { saveActiveSession } from "@/lib/meditative/sessionConfig";
import { requestOpenGroveModal } from "@/lib/shellEvents";
import type { ForestTree, UserStats } from "@/types";
import type {
  CompanionId,
  MeditativePrefs,
  MeditativeSubjectId,
  MeditativeUiState,
  SanctuaryId,
  SoundscapeId,
} from "@/types/meditative";
import { CurrentStudyPickerModal } from "./CurrentStudyPickerModal";
import { SanctuaryStartClient } from "./SanctuaryStartClient";

type MeditativeFocusHubClientProps = {
  trees: ForestTree[];
  stats: UserStats;
};

function syllabusLabel(code: SyllabusSubjectCode): string {
  return NAV_SUBJECTS.find((s) => s.code === code)?.label ?? code;
}

export function MeditativeFocusHubClient({
  trees,
  stats,
}: MeditativeFocusHubClientProps) {
  const router = useRouter();
  const topic = useStudyTopicSelection();
  const [prefs, setPrefs] = useState<MeditativePrefs>(() =>
    typeof window !== "undefined"
      ? loadMeditativePrefs()
      : { ...DEFAULT_MEDITATIVE_PREFS },
  );
  const [pickerOpen, setPickerOpen] = useState(false);

  const updatePrefs = useCallback((patch: Partial<MeditativePrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveMeditativePrefs(next);
      return next;
    });
  }, []);

  const activeSyllabusCode = useMemo((): SyllabusSubjectCode => {
    if (prefs.selectedSubject === "all") {
      return topic.focusSubject;
    }
    return syllabusCodeFromMeditativeSubject(
      prefs.selectedSubject,
      topic.focusSubject,
    );
  }, [prefs.selectedSubject, topic.focusSubject]);

  useEffect(() => {
    if (!topic.hydrated) return;
    if (prefs.selectedSubject === "all") return;
    const code = syllabusCodeFromMeditativeSubject(prefs.selectedSubject);
    if (code !== topic.syllabusSubject) {
      topic.setSyllabusSubject(code);
    }
  }, [
    prefs.selectedSubject,
    topic.hydrated,
    topic.syllabusSubject,
    topic.setSyllabusSubject,
  ]);

  const uiState: MeditativeUiState = useMemo(
    () => ({
      ...prefs,
      studentName: stats.name,
      yearGroup: stats.yearGroup,
      curriculum: stats.examBoard ?? "AQA",
      streakDays: stats.dailyStreak,
      trees: forestTreesToGroveFooter(trees),
    }),
    [prefs, stats, trees],
  );

  const syllabusPin = topic.getPinForSubject(activeSyllabusCode);
  const pinnedSubtopic =
    syllabusPin.kind === "subtopic"
      ? getSubtopicById(syllabusPin.subtopicId)
      : undefined;
  const pinnedMainTitle =
    syllabusPin.kind === "mainTopic"
      ? findMainTopic(activeSyllabusCode, syllabusPin.mainTopicId)?.title
      : pinnedSubtopic
        ? findMainTopic(activeSyllabusCode, pinnedSubtopic.mainTopicId)?.title
        : undefined;

  const currentStudyLabel = useMemo(
    () => ({
      subjectLabel: syllabusLabel(activeSyllabusCode),
      pin: syllabusPin,
      subtopicCode: pinnedSubtopic?.code,
      subtopicName: pinnedSubtopic?.name,
      mainTopicTitle: pinnedMainTitle,
      disabled: !topic.hydrated,
    }),
    [
      activeSyllabusCode,
      syllabusPin,
      pinnedSubtopic,
      pinnedMainTitle,
      topic.hydrated,
    ],
  );

  const closePicker = useCallback(() => {
    setPickerOpen(false);
    topic.setShowSyllabus(false);
  }, [topic]);

  const handleOpenCurrentStudy = useCallback(() => {
    if (!topic.hydrated) return;
    topic.openSyllabusForSubject(activeSyllabusCode);
    setPickerOpen(true);
  }, [topic, activeSyllabusCode]);

  const syncMeditativeSubjectFromSyllabus = useCallback(
    (code: SyllabusSubjectCode) => {
      const medId = meditativeSubjectIdFromSyllabusCode(code);
      if (medId !== "all") {
        updatePrefs({ selectedSubject: medId });
      }
    },
    [updatePrefs],
  );

  const handlePinSubtopic = useCallback(
    (id: string) => {
      topic.pinAsCurrent(id);
      const st = getSubtopicById(id);
      const syllabusSub = st
        ? NAV_SUBJECTS.find((s) => s.mapsTo === st.subject)?.code
        : undefined;
      if (syllabusSub) syncMeditativeSubjectFromSyllabus(syllabusSub);
      closePicker();
    },
    [topic, syncMeditativeSubjectFromSyllabus, closePicker],
  );

  const handlePinMainTopic = useCallback(
    (mainTopicId: string) => {
      topic.pinMainTopicAsCurrent(mainTopicId, topic.syllabusSubject);
      syncMeditativeSubjectFromSyllabus(topic.syllabusSubject);
      closePicker();
    },
    [topic, syncMeditativeSubjectFromSyllabus, closePicker],
  );

  const handlePracticeWhole = useCallback(() => {
    topic.pinMainTopicAsCurrent(
      topic.activeMainTopic.id,
      topic.syllabusSubject,
    );
    syncMeditativeSubjectFromSyllabus(topic.syllabusSubject);
    closePicker();
  }, [topic, syncMeditativeSubjectFromSyllabus, closePicker]);

  const handleSelectSanctuary = (id: SanctuaryId) => {
    const sanctuary = SANCTUARIES.find((s) => s.id === id);
    updatePrefs({
      selectedSanctuary: id,
      selectedSound: sanctuary?.defaultSound ?? prefs.selectedSound,
    });
  };

  const handleSyllabusSubjectChange = useCallback(
    (code: SyllabusSubjectCode) => {
      topic.setSyllabusSubject(code);
      syncMeditativeSubjectFromSyllabus(code);
    },
    [topic, syncMeditativeSubjectFromSyllabus],
  );

  const handleSelectSubject = (subject: MeditativeSubjectId) => {
    updatePrefs({ selectedSubject: subject });
    if (subject !== "all") {
      handleSyllabusSubjectChange(syllabusCodeFromMeditativeSubject(subject));
    }
  };

  const handleBeginFocus = () => {
    const pin = topic.getPinForSubject(activeSyllabusCode);
    saveActiveSession({
      ...prefs,
      startedAt: Date.now(),
      syllabusSubject: activeSyllabusCode,
      studyPin: pin,
    });
    router.push("/focus/session");
  };

  return (
    <div className="-m-4 min-h-[calc(100vh-4rem)] bg-[#f8f5ef] p-4 sm:-m-5 sm:p-5 xl:-m-6 xl:p-6">
      <SanctuaryStartClient
        state={uiState}
        onSelectSanctuary={handleSelectSanctuary}
        onSelectCompanion={(id: CompanionId) =>
          updatePrefs({ selectedCompanion: id })
        }
        onSelectDuration={(minutes: number) =>
          updatePrefs({ selectedMinutes: minutes })
        }
        onSelectSubject={handleSelectSubject}
        onSelectSound={(sound: SoundscapeId) =>
          updatePrefs({ selectedSound: sound })
        }
        onOpenGrove={requestOpenGroveModal}
        onBeginFocus={handleBeginFocus}
        currentStudy={currentStudyLabel}
        onOpenCurrentStudy={handleOpenCurrentStudy}
      />

      <CurrentStudyPickerModal open={pickerOpen} onClose={closePicker}>
        {topic.hydrated && (
          <SyllabusNavigator
            syllabusSubject={topic.syllabusSubject}
            onSubjectChange={handleSyllabusSubjectChange}
            showSubjectPickerInPinFlow
            mainTopics={topic.mainTopics}
            selectedMainTopicId={topic.selectedMainTopicId}
            onMainTopicSelect={topic.setSelectedMainTopicId}
            activeMainTopic={topic.activeMainTopic}
            pinnedPin={topic.getPinForSubject(topic.syllabusSubject)}
            onPracticeSubtopic={handlePinSubtopic}
            onPinSubtopic={handlePinSubtopic}
            onPinMainTopic={handlePinMainTopic}
            onPracticeWholeTopic={handlePracticeWhole}
            subjectPinFlow
          />
        )}
      </CurrentStudyPickerModal>
    </div>
  );
}