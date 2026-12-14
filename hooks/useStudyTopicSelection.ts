"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_CURRENT_SUBTOPIC_ID,
  GCSE_SYLLABUS_BY_SUBJECT,
  getMainTopicForSubtopic,
  getSubtopicById,
  syllabusSubjectForSubtopic,
  type SyllabusSubjectCode,
} from "@/data/gcseSyllabus";
import type { TopicPracticeScope } from "@/lib/topic/topicPractice";
import {
  defaultPinsBySubject,
  derivedCurrentBySubject,
  findMainTopic,
  parsePinsMap,
  pinForSubject,
  practiceScopeFromPin,
  STORAGE_KEY_PINS_V2,
  type PinsBySubject,
  type SubjectPin,
} from "@/lib/topic/subjectPin";
import {
  consumePendingPracticeSubtopic,
  PRACTICE_SUBTOPIC_PRESET,
} from "@/lib/practiceEvents";
import {
  STORAGE_SYLLABUS_FOCUS,
  notifySyllabusFocusChanged,
} from "@/lib/studyFocusBridge";

const STORAGE_KEY_MAP = "studygrove.currentSubtopicsBySubject";
const STORAGE_KEY_LEGACY = "studygrove.currentSubtopicId";

export type CurrentSubtopicsBySubject = Record<SyllabusSubjectCode, string>;

function loadLegacySubtopicMap(): Partial<Record<SyllabusSubjectCode, string>> {
  const partial: Partial<Record<SyllabusSubjectCode, string>> = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MAP);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CurrentSubtopicsBySubject>;
      for (const [code, id] of Object.entries(parsed)) {
        if (id && getSubtopicById(id)) {
          partial[code as SyllabusSubjectCode] = id;
        }
      }
      return partial;
    }
    const legacy = localStorage.getItem(STORAGE_KEY_LEGACY);
    if (legacy) {
      const st = getSubtopicById(legacy);
      const syllabusSub = st ? syllabusSubjectForSubtopic(st) : undefined;
      if (syllabusSub) partial[syllabusSub] = legacy;
    }
  } catch {
    /* ignore */
  }
  return partial;
}

function persistPins(pins: PinsBySubject) {
  try {
    localStorage.setItem(STORAGE_KEY_PINS_V2, JSON.stringify(pins));
    const legacy = derivedCurrentBySubject(pins);
    localStorage.setItem(STORAGE_KEY_MAP, JSON.stringify(legacy));
  } catch {
    /* ignore */
  }
}

function loadStoredPins(): PinsBySubject {
  try {
    const v2 = localStorage.getItem(STORAGE_KEY_PINS_V2);
    if (v2) return parsePinsMap(v2);
  } catch {
    /* ignore */
  }
  return parsePinsMap(null, loadLegacySubtopicMap());
}

function mainTopicIdForPin(pin: SubjectPin | undefined): string | undefined {
  if (!pin) return undefined;
  if (pin.kind === "mainTopic") return pin.mainTopicId;
  return getMainTopicForSubtopic(pin.subtopicId)?.id;
}

export function useStudyTopicSelection() {
  const [pinsBySubject, setPinsBySubject] = useState<PinsBySubject>(
    defaultPinsBySubject,
  );
  const [focusSubject, setFocusSubject] =
    useState<SyllabusSubjectCode>("PHYSICS");
  const [syllabusSubject, setSyllabusSubject] =
    useState<SyllabusSubjectCode>("PHYSICS");
  const [selectedMainTopicId, setSelectedMainTopicId] = useState(
    () => getMainTopicForSubtopic(DEFAULT_CURRENT_SUBTOPIC_ID)?.id ?? "phy-energy-matter",
  );
  const [showSyllabus, setShowSyllabus] = useState(false);
  const [practiceScope, setPracticeScope] = useState<TopicPracticeScope>(() => {
    const st = getSubtopicById(DEFAULT_CURRENT_SUBTOPIC_ID);
    return st ? { mode: "subtopic", subtopic: st } : { mode: "all" };
  });
  const [hydrated, setHydrated] = useState(false);

  const currentBySubject = useMemo(
    () => derivedCurrentBySubject(pinsBySubject),
    [pinsBySubject],
  );

  useEffect(() => {
    const pins = loadStoredPins();
    let focus: SyllabusSubjectCode = "PHYSICS";
    try {
      const storedFocus = localStorage.getItem(STORAGE_SYLLABUS_FOCUS);
      if (
        storedFocus &&
        (Object.keys(pins) as SyllabusSubjectCode[]).includes(
          storedFocus as SyllabusSubjectCode,
        )
      ) {
        focus = storedFocus as SyllabusSubjectCode;
      }
    } catch {
      /* ignore */
    }
    setPinsBySubject(pins);
    setFocusSubject(focus);
    setSyllabusSubject(focus);
    const focusPin = pinForSubject(pins, focus);
    const mainId = mainTopicIdForPin(focusPin);
    if (mainId) setSelectedMainTopicId(mainId);
    const scope = practiceScopeFromPin(focusPin, focus);
    if (scope) setPracticeScope(scope);

    const pendingPractice = consumePendingPracticeSubtopic();
    if (pendingPractice) {
      const pst = getSubtopicById(pendingPractice);
      const syllabusSub = pst ? syllabusSubjectForSubtopic(pst) : undefined;
      if (pst && syllabusSub) {
        const nextPins = {
          ...pins,
          [syllabusSub]: { kind: "subtopic" as const, subtopicId: pendingPractice },
        };
        setPinsBySubject(nextPins);
        persistPins(nextPins);
        setFocusSubject(syllabusSub);
        setSyllabusSubject(syllabusSub);
        const pmain = getMainTopicForSubtopic(pendingPractice);
        if (pmain) setSelectedMainTopicId(pmain.id);
        setPracticeScope({ mode: "subtopic", subtopic: pst });
      }
    }
    setHydrated(true);
  }, []);

  const focusSubtopicId = currentBySubject[focusSubject];
  const focusSubtopic = useMemo(
    () => getSubtopicById(focusSubtopicId),
    [focusSubtopicId],
  );
  const focusMainTopic = useMemo(
    () => getMainTopicForSubtopic(focusSubtopicId),
    [focusSubtopicId],
  );

  const mainTopics = GCSE_SYLLABUS_BY_SUBJECT[syllabusSubject];
  const activeMainTopic =
    mainTopics.find((t) => t.id === selectedMainTopicId) ?? mainTopics[0];

  const getPinForSubject = useCallback(
    (code: SyllabusSubjectCode): SubjectPin =>
      pinForSubject(pinsBySubject, code),
    [pinsBySubject],
  );

  const applyPin = useCallback(
    (syllabusSub: SyllabusSubjectCode, pin: SubjectPin) => {
      setPinsBySubject((prev) => {
        const next = { ...prev, [syllabusSub]: pin };
        persistPins(next);
        return next;
      });
      setFocusSubject(syllabusSub);
      setSyllabusSubject(syllabusSub);
      try {
        localStorage.setItem(STORAGE_SYLLABUS_FOCUS, syllabusSub);
        notifySyllabusFocusChanged(syllabusSub);
      } catch {
        /* ignore */
      }
      const mainId = mainTopicIdForPin(pin);
      if (mainId) setSelectedMainTopicId(mainId);
      const scope = practiceScopeFromPin(pin, syllabusSub);
      if (scope) setPracticeScope(scope);
    },
    [],
  );

  const pinAsCurrent = useCallback(
    (subtopicId: string) => {
      const st = getSubtopicById(subtopicId);
      if (!st) return;
      const syllabusSub = syllabusSubjectForSubtopic(st);
      if (!syllabusSub) return;
      applyPin(syllabusSub, { kind: "subtopic", subtopicId });
    },
    [applyPin],
  );

  const pinMainTopicAsCurrent = useCallback(
    (mainTopicId: string, subject?: SyllabusSubjectCode) => {
      const syllabusSub = subject ?? syllabusSubject;
      const main = findMainTopic(syllabusSub, mainTopicId);
      if (!main) return;
      applyPin(syllabusSub, { kind: "mainTopic", mainTopicId: main.id });
    },
    [applyPin, syllabusSubject],
  );

  const setFocus = useCallback(
    (code: SyllabusSubjectCode) => {
      setFocusSubject(code);
      setSyllabusSubject(code);
      try {
        localStorage.setItem(STORAGE_SYLLABUS_FOCUS, code);
      } catch {
        /* ignore */
      }
      notifySyllabusFocusChanged(code);
      const pin = pinForSubject(pinsBySubject, code);
      const mainId = mainTopicIdForPin(pin);
      if (mainId) setSelectedMainTopicId(mainId);
    },
    [pinsBySubject],
  );

  const practiceSubtopic = useCallback((subtopicId: string) => {
    const st = getSubtopicById(subtopicId);
    if (!st) return;
    const syllabusSub = syllabusSubjectForSubtopic(st);
    if (syllabusSub) setFocus(syllabusSub);
    setPracticeScope({ mode: "subtopic", subtopic: st });
  }, [setFocus]);

  useEffect(() => {
    const onPreset = (e: Event) => {
      const id = (e as CustomEvent<{ subtopicId: string }>).detail?.subtopicId;
      if (!id) return;
      const st = getSubtopicById(id);
      if (!st) return;
      pinAsCurrent(id);
    };
    window.addEventListener(PRACTICE_SUBTOPIC_PRESET, onPreset);
    return () => window.removeEventListener(PRACTICE_SUBTOPIC_PRESET, onPreset);
  }, [pinAsCurrent]);

  const practiceCurrentTopic = useCallback(() => {
    const pin = pinForSubject(pinsBySubject, focusSubject);
    const scope = practiceScopeFromPin(pin, focusSubject);
    if (scope) setPracticeScope(scope);
  }, [pinsBySubject, focusSubject]);

  const practiceWholeMainTopic = useCallback(() => {
    if (!activeMainTopic) return;
    pinMainTopicAsCurrent(activeMainTopic.id, syllabusSubject);
  }, [activeMainTopic, pinMainTopicAsCurrent, syllabusSubject]);

  const handleSubjectChange = useCallback(
    (code: SyllabusSubjectCode) => {
      setSyllabusSubject(code);
      setFocusSubject(code);
      try {
        localStorage.setItem(STORAGE_SYLLABUS_FOCUS, code);
      } catch {
        /* ignore */
      }
      notifySyllabusFocusChanged(code);
      const pin = pinForSubject(pinsBySubject, code);
      const mainId =
        mainTopicIdForPin(pin) ?? GCSE_SYLLABUS_BY_SUBJECT[code][0]?.id;
      if (mainId) setSelectedMainTopicId(mainId);
      const scope = practiceScopeFromPin(pin, code);
      if (scope) setPracticeScope(scope);
    },
    [pinsBySubject],
  );

  const openSyllabusForSubject = useCallback(
    (code: SyllabusSubjectCode) => {
      setFocusSubject(code);
      setSyllabusSubject(code);
      try {
        localStorage.setItem(STORAGE_SYLLABUS_FOCUS, code);
      } catch {
        /* ignore */
      }
      notifySyllabusFocusChanged(code);
      const pin = pinForSubject(pinsBySubject, code);
      const mainId =
        mainTopicIdForPin(pin) ?? GCSE_SYLLABUS_BY_SUBJECT[code][0]?.id;
      if (mainId) setSelectedMainTopicId(mainId);
      setShowSyllabus(true);
    },
    [pinsBySubject],
  );

  return {
    hydrated,
    pinsBySubject,
    getPinForSubject,
    currentBySubject,
    focusSubject,
    setFocus,
    focusSubtopicId,
    focusSubtopic,
    focusMainTopic,
    syllabusSubject,
    setSyllabusSubject: handleSubjectChange,
    selectedMainTopicId,
    setSelectedMainTopicId,
    activeMainTopic,
    mainTopics,
    showSyllabus,
    setShowSyllabus,
    openSyllabusForSubject,
    practiceScope,
    pinAsCurrent,
    pinMainTopicAsCurrent,
    practiceSubtopic,
    practiceCurrentTopic,
    practiceWholeMainTopic,
  };
}