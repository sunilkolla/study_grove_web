"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  Lightbulb,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
  X,
} from "lucide-react";
import { COMPANIONS } from "@/data/meditative/studyData";
import { GCSE_SYLLABUS_BY_SUBJECT } from "@/data/gcseSyllabus";
import {
  CALM_FLASHCARD_SUBJECTS,
  CALM_SUBJECT_BADGE,
  CALM_SUBJECT_LABEL,
  type CalmFlashcard,
  type CalmCardStatus,
  calmStatusFromReviewMap,
  loadCustomCalmFlashcards,
  saveCustomCalmFlashcards,
} from "@/lib/flashcards/calmFlashcard";
import { buildCalmFlashcardDeck } from "@/lib/flashcards/buildCalmDeck";
import {
  loadMeditativePrefs,
} from "@/lib/meditative/prefs";
import { notifyShellDataChanged, SHELL_DATA_CHANGED } from "@/lib/shellEvents";
import { loadFlashcardReviewsMap } from "@/services/flashcardReviewStore";
import { submitFlashcardReview } from "@/services/flashcardService";
import { awardFlashcardReviewXp } from "@/services/userService";
import type { ExamBoard, FlashcardReview, SubjectCode, YearGroup } from "@/types";
import { CompanionArtwork } from "@/components/meditative/CompanionArtwork";

type ViewSubject = "all" | SubjectCode;
type DeckFilter = "all" | "review" | "known";

type MeditativeFlashcardsClientProps = {
  yearGroup: YearGroup;
  examBoard: ExamBoard;
};

function parseViewSubject(param: string | null): ViewSubject {
  if (!param) return "all";
  const normalized = param.toUpperCase().replace(/\s+/g, "_");
  if (normalized === "ENGLISH") return "ENGLISH_LANGUAGE";
  const codes = new Set(CALM_FLASHCARD_SUBJECTS);
  if (codes.has(normalized as SubjectCode)) return normalized as SubjectCode;
  return "all";
}

function defaultTopicForSubject(subject: SubjectCode): string {
  const syllabusKey = subject === "ENGLISH_LANGUAGE" ? "ENGLISH" : subject;
  const topics = GCSE_SYLLABUS_BY_SUBJECT[syllabusKey as keyof typeof GCSE_SYLLABUS_BY_SUBJECT];
  return topics?.[0]?.title ?? "General";
}

export function MeditativeFlashcardsClient({
  yearGroup,
  examBoard,
}: MeditativeFlashcardsClientProps) {
  const searchParams = useSearchParams();
  const [viewSubject, setViewSubject] = useState<ViewSubject>(() =>
    parseViewSubject(searchParams.get("subject")),
  );
  const [deckFilter, setDeckFilter] = useState<DeckFilter>("all");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [showComposer, setShowComposer] = useState(false);
  const [customCards, setCustomCards] = useState<CalmFlashcard[]>([]);
  const [reviews, setReviews] = useState<Record<string, FlashcardReview>>({});

  const [draftSubject, setDraftSubject] = useState<SubjectCode>("BIOLOGY");
  const [draftTopic, setDraftTopic] = useState("");
  const [draftFront, setDraftFront] = useState("");
  const [draftBack, setDraftBack] = useState("");
  const [draftHint, setDraftHint] = useState("");

  const prefs = loadMeditativePrefs();
  const companion =
    COMPANIONS.find((c) => c.id === prefs.selectedCompanion) ?? COMPANIONS[0];

  const filters = useMemo(
    () => ({ yearGroup, examBoard }),
    [yearGroup, examBoard],
  );

  const reloadReviews = useCallback(async () => {
    const map = await loadFlashcardReviewsMap();
    setReviews(map);
  }, []);

  useEffect(() => {
    setCustomCards(loadCustomCalmFlashcards());
    void reloadReviews();
    const onShell = () => void reloadReviews();
    window.addEventListener(SHELL_DATA_CHANGED, onShell);
    return () => window.removeEventListener(SHELL_DATA_CHANGED, onShell);
  }, [reloadReviews]);

  useEffect(() => {
    setViewSubject(parseViewSubject(searchParams.get("subject")));
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);
  }, [searchParams]);

  const allCards = useMemo(() => {
    const customIds = new Set(customCards.map((c) => c.id));
    const base = buildCalmFlashcardDeck(filters).filter((c) => !customIds.has(c.id));
    return [...customCards, ...base];
  }, [filters, customCards]);

  const getStatus = (cardId: string): CalmCardStatus =>
    calmStatusFromReviewMap(cardId, reviews);

  const overallCounts = useMemo(() => {
    let known = 0;
    let learning = 0;
    for (const card of allCards) {
      const s = getStatus(card.id);
      if (s === "known") known += 1;
      else if (s === "learning") learning += 1;
    }
    return {
      total: allCards.length,
      known,
      learning,
      fresh: allCards.length - known - learning,
    };
  }, [allCards, reviews]);

  const filteredCards = useMemo(() => {
    let list =
      viewSubject === "all"
        ? allCards
        : allCards.filter((c) => c.subject === viewSubject);

    if (deckFilter === "review") {
      list = list.filter((c) => getStatus(c.id) !== "known");
    } else if (deckFilter === "known") {
      list = list.filter((c) => getStatus(c.id) === "known");
    }

    if (shuffledOrder) {
      const orderIndex = new Map(shuffledOrder.map((id, i) => [id, i]));
      list = [...list].sort(
        (a, b) => (orderIndex.get(a.id) ?? 9999) - (orderIndex.get(b.id) ?? 9999),
      );
    }

    return list;
  }, [allCards, viewSubject, deckFilter, reviews, shuffledOrder]);

  const safeIndex =
    filteredCards.length > 0 ? Math.min(currentIndex, filteredCards.length - 1) : 0;
  const activeCard = filteredCards[safeIndex] ?? null;

  const subjectLabel = (code: SubjectCode) =>
    CALM_SUBJECT_LABEL[code] ?? code.replace(/_/g, " ");

  const activeCardRef = useRef(activeCard);
  activeCardRef.current = activeCard;
  const isFlippedRef = useRef(isFlipped);
  isFlippedRef.current = isFlipped;
  const filteredLenRef = useRef(filteredCards.length);
  filteredLenRef.current = filteredCards.length;

  const stepCard = (delta: number) => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex(
      (prev) => (prev + delta + filteredCards.length) % filteredCards.length,
    );
  };

  const stepCardRef = useRef(stepCard);
  stepCardRef.current = stepCard;

  const handleRate = useCallback(
    async (status: Exclude<CalmCardStatus, "new">) => {
      const card = activeCardRef.current;
      if (!card) return;
      const rating = status === "known" ? "good" : "again";
      const { xp } = await submitFlashcardReview(card.id, rating);
      await awardFlashcardReviewXp(xp);
      notifyShellDataChanged();
      await reloadReviews();
      setIsFlipped(false);
      setShowHint(false);
      setCurrentIndex((prev) => {
        const len = filteredLenRef.current;
        if (len <= 1) return 0;
        return (prev + 1) % len;
      });
    },
    [reloadReviews],
  );

  const handleChooseSubject = (subject: ViewSubject) => {
    setViewSubject(subject);
    if (subject !== "all") setDraftSubject(subject);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);
    setShuffledOrder(null);
  };

  const handleShuffle = () => {
    const ids = [...allCards].map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    const front = draftFront.trim();
    const back = draftBack.trim();
    if (!front || !back) return;
    const newCard: CalmFlashcard = {
      id: `custom-${Date.now()}`,
      subject: draftSubject,
      topic: draftTopic.trim() || defaultTopicForSubject(draftSubject),
      front,
      back,
      hint: draftHint.trim() || undefined,
      isCustom: true,
    };
    const next = [newCard, ...customCards];
    setCustomCards(next);
    saveCustomCalmFlashcards(next);
    setDraftFront("");
    setDraftBack("");
    setDraftHint("");
    setDraftTopic("");
    setShowComposer(false);
    setViewSubject(draftSubject);
    setDeckFilter("all");
    setShuffledOrder(null);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);
  };

  const handleDeleteCustom = (cardId: string) => {
    const next = customCards.filter((c) => c.id !== cardId);
    setCustomCards(next);
    saveCustomCalmFlashcards(next);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (!activeCardRef.current) return;

      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === "ArrowRight") {
        stepCardRef.current(1);
      } else if (e.key === "ArrowLeft") {
        stepCardRef.current(-1);
      } else if (isFlippedRef.current && e.key === "1") {
        void handleRate("learning");
      } else if (isFlippedRef.current && e.key === "2") {
        void handleRate("known");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleRate]);

  const knownPct =
    overallCounts.total > 0
      ? Math.round((overallCounts.known / overallCounts.total) * 100)
      : 0;

  const subjectPills = useMemo(() => {
    const counts = new Map<SubjectCode, number>();
    for (const c of allCards) {
      counts.set(c.subject, (counts.get(c.subject) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) =>
      (CALM_SUBJECT_LABEL[a[0]] ?? a[0]).localeCompare(
        CALM_SUBJECT_LABEL[b[0]] ?? b[0],
      ),
    );
  }, [allCards]);

  const badgeClass = (subject: SubjectCode) =>
    CALM_SUBJECT_BADGE[subject] ?? "bg-[#F2EDE4] text-[#7A7063]";

  return (
    <div className="-m-4 min-h-[calc(100vh-4rem)] bg-[#f8f5ef] p-4 transition-colors duration-200 dark:bg-[#141c2b] sm:-m-5 sm:p-5 xl:-m-6 xl:p-6">
      <main className="mx-auto w-full max-w-5xl px-1 pb-16 pt-2 sm:px-3">
        <section className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#E3DBD0] bg-white/85 p-5 dark:border-[#2e4a73]/60 dark:bg-[#1a2437]/90 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2F6B55] dark:text-emerald-400">
              <Layers className="h-3.5 w-3.5" />
              <span>Flashcards</span>
            </div>
            <h1 className="font-display text-2xl font-medium text-[#23201C] dark:text-[#f4f7fb] sm:text-3xl">
              Quiet recall, one card at a time
            </h1>
            <p className="max-w-xl text-sm text-[#6B6257] dark:text-[#a0b9d9]">
              Tap any card (or press Space) to reveal the answer, then mark it calmly as{" "}
              <span className="font-semibold text-[#8B621B]">Still learning</span> or{" "}
              <span className="font-semibold text-[#1D4838] dark:text-emerald-300">
                Got it
              </span>
              .
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-[#E3DBD0] bg-[#FAF7F1] px-4 py-3 dark:border-[#2e4a73]/60 dark:bg-[#141d2e]">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: `${companion.auraColor}55` }}
            >
              <CompanionArtwork companionId={companion.id} mood="calm" size={40} />
            </div>
            <div className="min-w-[138px]">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-[#23201C] dark:text-[#f4f7fb]">
                  Deck calm
                </span>
                <span className="text-xs font-semibold text-[#2F6B55] tabular-nums dark:text-emerald-400">
                  {knownPct}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E6DFD3] dark:bg-[#273853]">
                <div
                  className="h-full rounded-full bg-[#2F6B55] transition-all duration-300"
                  style={{ width: `${knownPct}%` }}
                />
              </div>
              <div className="mt-1 text-[11px] tabular-nums text-[#6B6257] dark:text-[#a0b9d9]">
                {overallCounts.known} known · {overallCounts.learning} reviewing ·{" "}
                {overallCounts.fresh} new
              </div>
            </div>
          </div>
        </section>

        <section className="mb-5 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleChooseSubject("all")}
              className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                viewSubject === "all"
                  ? "border-[#2F6B55] bg-[#2F6B55] text-[#FBF8F2]"
                  : "border-[#E2D9CB] bg-white/85 text-[#4F473E] hover:border-[#2F6B55]/60 dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#cdd9ea]"
              }`}
            >
              All ({allCards.length})
            </button>
            {subjectPills.map(([subj, count]) => {
              const active = viewSubject === subj;
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => handleChooseSubject(subj)}
                  className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#2F6B55] bg-[#2F6B55] text-[#FBF8F2]"
                      : "border-[#E2D9CB] bg-white/85 text-[#4F473E] hover:border-[#2F6B55]/60 dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#cdd9ea]"
                  }`}
                >
                  {subjectLabel(subj)} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: "All cards" },
                  { id: "review", label: "Needs review" },
                  { id: "known", label: "Known" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDeckFilter(opt.id);
                    setCurrentIndex(0);
                    setIsFlipped(false);
                    setShowHint(false);
                  }}
                  className={`min-h-[34px] rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                    deckFilter === opt.id
                      ? "border-[#23201C] bg-[#23201C] text-[#FBF8F2] dark:border-[#cdd9ea] dark:bg-[#cdd9ea] dark:text-[#141c2b]"
                      : "border-[#E2D9CB] bg-[#FAF7F1] text-[#5C5349] hover:border-[#BEB4A6] dark:border-[#2e4a73] dark:bg-[#141d2e] dark:text-[#a0b9d9]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#DED4C4] bg-white px-3 py-1 text-xs font-semibold text-[#4F473E] transition-colors hover:border-[#2F6B55] hover:text-[#1D4838] dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#cdd9ea]"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Shuffle</span>
              </button>
              <button
                type="button"
                onClick={() => setShowComposer((open) => !open)}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                  showComposer
                    ? "border-[#2F6B55] bg-[#EAF2ED] text-[#1D4838]"
                    : "border-[#2F6B55]/40 bg-[#2F6B55] text-[#FBF8F2] hover:bg-[#245643]"
                }`}
              >
                {showComposer ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                <span>{showComposer ? "Cancel" : "Add card"}</span>
              </button>
            </div>
          </div>
        </section>

        {showComposer && (
          <form
            onSubmit={handleCreateCard}
            className="mb-6 rounded-2xl border border-[#2F6B55]/35 bg-white p-5 shadow-xs dark:bg-[#1a2437]"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-medium text-[#23201C] dark:text-[#f4f7fb]">
                Create a personal flashcard
              </h2>
              <span className="text-xs text-[#6B6257] dark:text-[#a0b9d9]">
                Saved on this device
              </span>
            </div>
            <ComposerFields
              draftSubject={draftSubject}
              setDraftSubject={setDraftSubject}
              draftTopic={draftTopic}
              setDraftTopic={setDraftTopic}
              draftFront={draftFront}
              setDraftFront={setDraftFront}
              draftBack={draftBack}
              setDraftBack={setDraftBack}
              draftHint={draftHint}
              setDraftHint={setDraftHint}
              subjectPills={subjectPills.map(([s]) => s)}
              onCancel={() => setShowComposer(false)}
            />
          </form>
        )}

        {activeCard ? (
          <FlashcardStage
            card={activeCard}
            isFlipped={isFlipped}
            setIsFlipped={setIsFlipped}
            showHint={showHint}
            setShowHint={setShowHint}
            status={getStatus(activeCard.id)}
            subjectLabel={subjectLabel(activeCard.subject)}
            badgeClass={badgeClass(activeCard.subject)}
            onRate={(s) => void handleRate(s)}
          />
        ) : (
          <EmptyDeck deckFilter={deckFilter} onShowAll={() => setDeckFilter("all")} />
        )}

        {activeCard && (
          <div className="mt-4 flex items-center justify-between gap-3 px-1">
            <button
              type="button"
              onClick={() => stepCard(-1)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#DED4C4] bg-white px-4 py-2 text-xs font-semibold text-[#23201C] transition-colors hover:border-[#2F6B55] hover:bg-[#F2F7F4] dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#f4f7fb]"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>
            <span className="text-xs font-semibold tabular-nums text-[#6B6257] dark:text-[#a0b9d9]">
              Card {safeIndex + 1} of {filteredCards.length}
            </span>
            <button
              type="button"
              onClick={() => stepCard(1)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#DED4C4] bg-white px-4 py-2 text-xs font-semibold text-[#23201C] transition-colors hover:border-[#2F6B55] hover:bg-[#F2F7F4] dark:border-[#2e4a73] dark:bg-[#1a2437] dark:text-[#f4f7fb]"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {filteredCards.length > 0 && (
          <DeckGrid
            cards={filteredCards}
            safeIndex={safeIndex}
            getStatus={getStatus}
            subjectLabel={subjectLabel}
            onSelect={(idx) => {
              setCurrentIndex(idx);
              setIsFlipped(false);
              setShowHint(false);
            }}
            onDeleteCustom={handleDeleteCustom}
          />
        )}
      </main>
    </div>
  );
}

function ComposerFields({
  draftSubject,
  setDraftSubject,
  draftTopic,
  setDraftTopic,
  draftFront,
  setDraftFront,
  draftBack,
  setDraftBack,
  draftHint,
  setDraftHint,
  subjectPills,
  onCancel,
}: {
  draftSubject: SubjectCode;
  setDraftSubject: (s: SubjectCode) => void;
  draftTopic: string;
  setDraftTopic: (s: string) => void;
  draftFront: string;
  setDraftFront: (s: string) => void;
  draftBack: string;
  setDraftBack: (s: string) => void;
  draftHint: string;
  setDraftHint: (s: string) => void;
  subjectPills: SubjectCode[];
  onCancel: () => void;
}) {
  const subjects =
    subjectPills.length > 0
      ? subjectPills
      : (["BIOLOGY", "MATHS", "CHEMISTRY", "PHYSICS"] as SubjectCode[]);
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#5C5349]">Subject</span>
          <select
            value={draftSubject}
            onChange={(e) => setDraftSubject(e.target.value as SubjectCode)}
            className="w-full rounded-xl border border-[#DED4C4] bg-[#FAF7F1] px-3 py-2 text-sm text-[#23201C] focus:border-[#2F6B55] focus:outline-none dark:border-[#2e4a73] dark:bg-[#141d2e] dark:text-[#f4f7fb]"
          >
            {subjects.map((s) => (
              <option key={s} value={s}>
                {CALM_SUBJECT_LABEL[s] ?? s}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#5C5349]">Topic (optional)</span>
          <input
            type="text"
            value={draftTopic}
            onChange={(e) => setDraftTopic(e.target.value)}
            placeholder="e.g. Ionic Bonding"
            className="w-full rounded-xl border border-[#DED4C4] bg-[#FAF7F1] px-3 py-2 text-sm focus:border-[#2F6B55] focus:outline-none dark:border-[#2e4a73] dark:bg-[#141d2e] dark:text-[#f4f7fb]"
          />
        </label>
        <label className="block space-y-1 sm:col-span-2">
          <span className="text-xs font-semibold text-[#5C5349]">Front (question)</span>
          <textarea
            rows={2}
            required
            value={draftFront}
            onChange={(e) => setDraftFront(e.target.value)}
            className="w-full rounded-xl border border-[#DED4C4] bg-[#FAF7F1] px-3 py-2 text-sm focus:border-[#2F6B55] focus:outline-none dark:border-[#2e4a73] dark:bg-[#141d2e] dark:text-[#f4f7fb]"
          />
        </label>
        <label className="block space-y-1 sm:col-span-2">
          <span className="text-xs font-semibold text-[#5C5349]">Back (answer)</span>
          <textarea
            rows={2}
            required
            value={draftBack}
            onChange={(e) => setDraftBack(e.target.value)}
            className="w-full rounded-xl border border-[#DED4C4] bg-[#FAF7F1] px-3 py-2 text-sm focus:border-[#2F6B55] focus:outline-none dark:border-[#2e4a73] dark:bg-[#141d2e] dark:text-[#f4f7fb]"
          />
        </label>
        <label className="block space-y-1 sm:col-span-2">
          <span className="text-xs font-semibold text-[#5C5349]">Gentle hint (optional)</span>
          <input
            type="text"
            value={draftHint}
            onChange={(e) => setDraftHint(e.target.value)}
            className="w-full rounded-xl border border-[#DED4C4] bg-[#FAF7F1] px-3 py-2 text-sm focus:border-[#2F6B55] focus:outline-none dark:border-[#2e4a73] dark:bg-[#141d2e] dark:text-[#f4f7fb]"
          />
        </label>
      </div>
      <div className="mt-4 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[40px] rounded-xl border border-[#DED4C4] px-4 py-2 text-xs font-semibold text-[#4F473E]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="min-h-[40px] rounded-xl bg-[#2F6B55] px-5 py-2 text-xs font-semibold text-[#FBF8F2] hover:bg-[#245643]"
        >
          Save flashcard
        </button>
      </div>
    </>
  );
}

function FlashcardStage({
  card,
  isFlipped,
  setIsFlipped,
  showHint,
  setShowHint,
  status,
  subjectLabel,
  badgeClass,
  onRate,
}: {
  card: CalmFlashcard;
  isFlipped: boolean;
  setIsFlipped: React.Dispatch<React.SetStateAction<boolean>>;
  showHint: boolean;
  setShowHint: React.Dispatch<React.SetStateAction<boolean>>;
  status: CalmCardStatus;
  subjectLabel: string;
  badgeClass: string;
  onRate: (s: Exclude<CalmCardStatus, "new">) => void;
}) {
  return (
    <section className="mb-8">
      <div className="mx-auto max-w-2xl">
        <div style={{ perspective: "1400px" }}>
          <div
            role="button"
            tabIndex={0}
            onClick={() => setIsFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setIsFlipped((f) => !f);
              }
            }}
            style={{
              transformStyle: "preserve-3d",
              transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
              transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="relative min-h-[310px] w-full cursor-pointer select-none sm:min-h-[350px]"
          >
            <div
              style={{ backfaceVisibility: "hidden" }}
              className="flex min-h-[310px] w-full flex-col justify-between rounded-3xl border border-[#DFD6C7] bg-[#FFFDFA] p-6 shadow-sm dark:border-[#2e4a73] dark:bg-[#1a2437] sm:min-h-[350px] sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}>
                    {subjectLabel}
                  </span>
                  <span className="text-xs font-medium text-[#6B6257] dark:text-[#a0b9d9]">
                    {card.topic}
                  </span>
                </div>
                <StatusPill status={status} />
              </div>
              <div className="my-6 text-center">
                <p className="font-display text-xl font-medium leading-snug text-[#23201C] dark:text-[#f4f7fb] sm:text-2xl">
                  {card.front}
                </p>
                {card.hint && (
                  <div className="mt-5">
                    {showHint ? (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="mx-auto inline-flex max-w-md items-start gap-2 rounded-2xl border border-[#E5CFA8] bg-[#FBF5E8] px-4 py-2.5 text-left text-xs text-[#6E4E1F] dark:bg-amber-950/30"
                      >
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{card.hint}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowHint(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E3DBD0] bg-[#FAF7F1] px-3 py-1 text-xs font-medium text-[#6B6257]"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span>Show gentle hint</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center justify-center gap-2 text-xs text-[#8A8073]">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Tap card or press Space to reveal answer</span>
              </div>
            </div>

            <div
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
              className="absolute inset-0 flex min-h-[310px] w-full flex-col justify-between rounded-3xl border border-[#BDD4C6] bg-[#F2F7F4] p-6 shadow-sm dark:border-emerald-900 dark:bg-[#141d2e] sm:min-h-[350px] sm:p-8"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2F6B55]">
                  Answer · {card.topic}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#3B594B]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Question</span>
                </button>
              </div>
              <div className="my-6 text-center">
                <p className="mx-auto max-w-lg whitespace-pre-line text-base font-medium leading-relaxed text-[#1F3329] dark:text-[#e8f0ec] sm:text-lg">
                  {card.back}
                </p>
              </div>
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex flex-wrap items-center justify-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => onRate("learning")}
                  className="inline-flex min-h-[44px] flex-1 max-w-[190px] items-center justify-center gap-2 rounded-2xl border border-[#DFC08E] bg-[#FFF8EA] px-4 py-2 text-xs font-semibold text-[#7C5620]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Still learning</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRate("known")}
                  className="inline-flex min-h-[44px] flex-1 max-w-[190px] items-center justify-center gap-2 rounded-2xl bg-[#2F6B55] px-4 py-2 text-xs font-semibold text-[#FBF8F2]"
                >
                  <Check className="h-4 w-4" />
                  <span>Got it</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatusPill({ status }: { status: CalmCardStatus }) {
  const cls =
    status === "known"
      ? "bg-[#EAF2ED] text-[#1D4838]"
      : status === "learning"
        ? "bg-[#FCF2DF] text-[#8B621B]"
        : "bg-[#F2EDE4] text-[#7A7063]";
  const label =
    status === "known" ? "Known" : status === "learning" ? "Reviewing" : "New";
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cls}`}
    >
      {label}
    </span>
  );
}

function EmptyDeck({
  deckFilter,
  onShowAll,
}: {
  deckFilter: DeckFilter;
  onShowAll: () => void;
}) {
  return (
    <section className="mb-8 rounded-3xl border border-dashed border-[#D8CEBF] bg-white/75 p-10 text-center dark:border-[#2e4a73] dark:bg-[#1a2437]/75">
      <h2 className="font-display text-xl font-medium text-[#23201C] dark:text-[#f4f7fb]">
        {deckFilter === "review" ? "All caught up in this subject" : "No flashcards here yet"}
      </h2>
      <button
        type="button"
        onClick={onShowAll}
        className="mt-4 min-h-[40px] rounded-xl bg-[#2F6B55] px-4 py-2 text-xs font-semibold text-[#FBF8F2]"
      >
        Show all cards
      </button>
    </section>
  );
}

function DeckGrid({
  cards,
  safeIndex,
  getStatus,
  subjectLabel,
  onSelect,
  onDeleteCustom,
}: {
  cards: CalmFlashcard[];
  safeIndex: number;
  getStatus: (id: string) => CalmCardStatus;
  subjectLabel: (c: SubjectCode) => string;
  onSelect: (idx: number) => void;
  onDeleteCustom: (id: string) => void;
}) {
  return (
    <section className="mt-8 rounded-2xl border border-[#E3DBD0] bg-white/80 p-5 dark:border-[#2e4a73]/60 dark:bg-[#1a2437]/90">
      <h2 className="mb-3.5 font-display text-lg font-medium text-[#23201C] dark:text-[#f4f7fb]">
        In this deck ({cards.length})
      </h2>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, idx) => {
          const status = getStatus(card.id);
          const isCurrent = idx === safeIndex;
          return (
            <div
              key={card.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelect(idx)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(idx);
                }
              }}
              className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-3.5 ${
                isCurrent
                  ? "border-[#2F6B55] bg-[#F2F7F4] ring-1 ring-[#2F6B55]/25 dark:bg-emerald-950/20"
                  : "border-[#E6DFD3] bg-[#FAF8F4] hover:border-[#2F6B55]/50 dark:border-[#2e4a73] dark:bg-[#141d2e]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="truncate text-[11px] font-semibold text-[#6B6257]">
                  {subjectLabel(card.subject)} · {card.topic}
                </span>
                {card.isCustom && (
                  <button
                    type="button"
                    aria-label="Delete custom flashcard"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCustom(card.id);
                    }}
                    className="rounded-lg p-1 text-[#8A8073] hover:bg-[#FAEBEB] hover:text-[#8F353B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="mt-2 line-clamp-2 text-xs font-medium text-[#23201C] dark:text-[#f4f7fb]">
                {card.front}
              </p>
              <span
                className={`mt-2 h-2 w-2 rounded-full ${
                  status === "known"
                    ? "bg-[#2F6B55]"
                    : status === "learning"
                      ? "bg-[#D99636]"
                      : "bg-[#CFC5B6]"
                }`}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}