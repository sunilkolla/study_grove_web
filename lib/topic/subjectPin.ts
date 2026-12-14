import {
  DEFAULT_CURRENT_BY_SUBJECT,
  GCSE_SYLLABUS_BY_SUBJECT,
  getSubtopicById,
  type SyllabusMainTopic,
  type SyllabusSubjectCode,
} from "@/data/gcseSyllabus";
import type { TopicPracticeScope } from "@/lib/topic/topicPractice";

export type SubjectPin =
  | { kind: "subtopic"; subtopicId: string }
  | { kind: "mainTopic"; mainTopicId: string };

export type PinsBySubject = Record<SyllabusSubjectCode, SubjectPin>;

export const STORAGE_KEY_PINS_V2 = "studygrove.pinsBySubject_v2";

const SYLLABUS_CODES = Object.keys(
  DEFAULT_CURRENT_BY_SUBJECT,
) as SyllabusSubjectCode[];

function isSubjectPin(value: unknown): value is SubjectPin {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  if (v.kind === "subtopic" && typeof v.subtopicId === "string") {
    return Boolean(getSubtopicById(v.subtopicId));
  }
  if (v.kind === "mainTopic" && typeof v.mainTopicId === "string") {
    return SYLLABUS_CODES.some((code) =>
      GCSE_SYLLABUS_BY_SUBJECT[code].some((t) => t.id === v.mainTopicId),
    );
  }
  return false;
}

export function defaultPinsBySubject(): PinsBySubject {
  const pins = {} as PinsBySubject;
  for (const code of SYLLABUS_CODES) {
    pins[code] = {
      kind: "subtopic",
      subtopicId: DEFAULT_CURRENT_BY_SUBJECT[code],
    };
  }
  return pins;
}

export function parsePinsMap(
  raw: string | null,
  fallbackSubtopicMap?: Partial<Record<SyllabusSubjectCode, string>>,
): PinsBySubject {
  const base = defaultPinsBySubject();
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<
        Record<SyllabusSubjectCode, SubjectPin>
      >;
      for (const code of SYLLABUS_CODES) {
        const pin = parsed[code];
        if (pin && isSubjectPin(pin)) base[code] = pin;
      }
      return base;
    } catch {
      /* fall through to migration */
    }
  }
  if (fallbackSubtopicMap) {
    for (const code of SYLLABUS_CODES) {
      const id = fallbackSubtopicMap[code];
      if (id && getSubtopicById(id)) {
        base[code] = { kind: "subtopic", subtopicId: id };
      }
    }
  }
  return base;
}

export function findMainTopic(
  subject: SyllabusSubjectCode,
  mainTopicId: string,
): SyllabusMainTopic | undefined {
  return GCSE_SYLLABUS_BY_SUBJECT[subject].find((t) => t.id === mainTopicId);
}

/** Schedule / legacy callers need a representative subtopic id per subject. */
export function pinForSubject(
  pins: Partial<PinsBySubject> | undefined,
  code: SyllabusSubjectCode,
): SubjectPin {
  const pin = pins?.[code];
  if (pin && isSubjectPin(pin)) return pin;
  return {
    kind: "subtopic",
    subtopicId: DEFAULT_CURRENT_BY_SUBJECT[code],
  };
}

export function derivedSubtopicIdForPin(
  pin: SubjectPin | undefined,
): string | undefined {
  if (!pin) return undefined;
  if (pin.kind === "subtopic") return pin.subtopicId;
  for (const topics of Object.values(GCSE_SYLLABUS_BY_SUBJECT)) {
    const main = topics.find((t) => t.id === pin.mainTopicId);
    if (main) return main.subtopics[0]?.id;
  }
  return undefined;
}

export function derivedCurrentBySubject(
  pins: PinsBySubject,
): Record<SyllabusSubjectCode, string> {
  const out = { ...DEFAULT_CURRENT_BY_SUBJECT };
  for (const code of SYLLABUS_CODES) {
    const id = derivedSubtopicIdForPin(pinForSubject(pins, code));
    if (id) out[code] = id;
  }
  return out;
}

export function practiceScopeFromPin(
  pin: SubjectPin | undefined,
  syllabusSubject: SyllabusSubjectCode,
): TopicPracticeScope | undefined {
  if (!pin) return undefined;
  if (pin.kind === "subtopic") {
    const st = getSubtopicById(pin.subtopicId);
    if (st) return { mode: "subtopic", subtopic: st };
    return undefined;
  }
  const main = findMainTopic(syllabusSubject, pin.mainTopicId);
  if (!main) return undefined;
  return {
    mode: "mainTopic",
    mainTopicId: main.id,
    subtopicIds: main.subtopics.map((s) => s.id),
  };
}