"use client";

import React, { useRef, useState } from 'react';
import {
  Volume2,
  ArrowRight,
  Sparkles,
  Clock,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  COMPANIONS,
  DURATION_PRESETS,
  PRACTICE_QUESTIONS,
  SANCTUARIES,
  SOUNDSCAPES,
  SUBJECTS,
} from '@/data/meditative/studyData';
import { CompanionId, SanctuaryId, SoundscapeId, MeditativeUiState, MeditativeSubjectId } from '@/types/meditative';
import { CompanionArtwork } from '@/components/meditative/CompanionArtwork';
import { VisualGroveFooter } from '@/components/meditative/VisualGroveFooter';
import { CurrentStudyFocusChip } from '@/components/focus/meditative/CurrentStudyFocusChip';
import type { CurrentStudyLabelInput } from '@/lib/topic/currentStudyLabel';

const EnterFocusSessionLabel = ({
  companionId,
  companionName,
  minutes,
  iconSize,
}: {
  companionId: CompanionId;
  companionName: string;
  minutes: number;
  iconSize: number;
}) => (
  <span className="inline-flex items-center gap-1.5">
    <CompanionArtwork
      companionId={companionId}
      size={iconSize}
      mood="calm"
      className="shrink-0 drop-shadow-sm"
    />
    <span>
      {minutes} min Focus Session
    </span>
  </span>
);

interface SanctuaryStartClientProps {
  state: MeditativeUiState;
  onSelectSanctuary: (id: SanctuaryId) => void;
  onSelectCompanion: (id: CompanionId) => void;
  onSelectDuration: (minutes: number) => void;
  onSelectSubject: (subject: MeditativeSubjectId) => void;
  onSelectSound: (sound: SoundscapeId) => void;
  onOpenGrove: () => void;
  onBeginFocus: () => void;
  currentStudy?: CurrentStudyLabelInput & { disabled?: boolean };
  onOpenCurrentStudy?: () => void;
}

export const SanctuaryStartClient: React.FC<SanctuaryStartClientProps> = ({
  state,
  onSelectSanctuary,
  onSelectCompanion,
  onSelectDuration,
  onSelectSubject,
  onSelectSound,
  onOpenGrove,
  onBeginFocus,
  currentStudy,
  onOpenCurrentStudy,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Swipe gesture state for swappable sanctuary card deck
  const dragStartXRef = useRef<number | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const activeIndex = Math.max(
    0,
    SANCTUARIES.findIndex((s) => s.id === state.selectedSanctuary)
  );
  const activeCompanion = COMPANIONS.find((c) => c.id === state.selectedCompanion) ?? COMPANIONS[0];

  const matchingQuestionCount =
    state.selectedSubject === 'all'
      ? PRACTICE_QUESTIONS.length
      : PRACTICE_QUESTIONS.filter((q) => q.subject === state.selectedSubject).length;

  const stepSanctuary = (delta: number) => {
    const nextIndex = (activeIndex + delta + SANCTUARIES.length) % SANCTUARIES.length;
    onSelectSanctuary(SANCTUARIES[nextIndex].id);
  };

  // Determine circular relative offset across any number of sanctuary cards
  const getRelativeOffset = (idx: number): number => {
    const total = SANCTUARIES.length;
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = e.clientX;
    setIsDragging(true);
    setDragOffsetX(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartXRef.current === null) return;
    setDragOffsetX(e.clientX - dragStartXRef.current);
  };

  const handlePointerEnd = () => {
    if (!isDragging) return;
    if (dragOffsetX <= -55) {
      stepSanctuary(1);
    } else if (dragOffsetX >= 55) {
      stepSanctuary(-1);
    }
    dragStartXRef.current = null;
    setIsDragging(false);
    setDragOffsetX(0);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-16 pt-6 sm:px-8">
      {/* 1. Top Header with Forest Grown Celebration */}
      <section className="mb-6 space-y-5">
        <VisualGroveFooter
          trees={state.trees}
          headline={`You have grown ${state.trees.length} trees in your garden`}
          helperText="Look how peaceful your forest is becoming — tap any tree to revisit it"
          onOpenGrove={onOpenGrove}
          actionLabel="Explore Full Garden"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#6B6257]">
            <span>{state.yearGroup}</span>
            <span aria-hidden="true">·</span>
            <span>{state.curriculum} Curriculum</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{state.streakDays} Day Streak</span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {currentStudy && onOpenCurrentStudy && (
              <CurrentStudyFocusChip
                {...currentStudy}
                onOpen={onOpenCurrentStudy}
                disabled={currentStudy.disabled}
              />
            )}
            <button
              type="button"
              onClick={() => stepSanctuary(-1)}
              aria-label="Previous sanctuary"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#DED4C4] bg-white text-[#23201C] transition-colors hover:border-[#2F6B55] hover:bg-[#F2F7F4]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => stepSanctuary(1)}
              aria-label="Next sanctuary"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#DED4C4] bg-white text-[#23201C] transition-colors hover:border-[#2F6B55] hover:bg-[#F2F7F4]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. Swappable Sanctuary Cards Deck (Front Card = Selected) */}
      <section aria-label="Sanctuary card deck" className="mb-12">

        {/* Stacked Swappable Deck Stage */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          className="relative mx-auto flex h-[460px] w-full max-w-5xl touch-pan-y select-none items-center justify-center overflow-x-clip py-4 sm:h-[500px]"
        >
          {SANCTUARIES.map((sanctuary, idx) => {
            const offset = getRelativeOffset(idx);
            const isFront = offset === 0;
            const defaultSoundLabel =
              SOUNDSCAPES.find((s) => s.id === sanctuary.defaultSound)?.label ?? 'Natural Brook';

            let slotTransform = 'translate3d(0px, 28px, 0) scale(0.72)';
            let zIndexClass = 'z-0';
            let visibilityClass = 'pointer-events-none opacity-0';

            if (offset === 0) {
              slotTransform = `translate3d(${dragOffsetX}px, 0px, 0) scale(1) rotate(${dragOffsetX * 0.025}deg)`;
              zIndexClass = 'z-30';
              visibilityClass = 'opacity-100';
            } else if (offset === -1) {
              slotTransform = 'translate3d(-44%, 14px, 0) scale(0.87) rotate(-4deg)';
              zIndexClass = 'z-20';
              visibilityClass = 'opacity-85 hover:opacity-100';
            } else if (offset === 1) {
              slotTransform = 'translate3d(44%, 14px, 0) scale(0.87) rotate(4deg)';
              zIndexClass = 'z-20';
              visibilityClass = 'opacity-85 hover:opacity-100';
            } else if (offset === -2) {
              slotTransform = 'translate3d(-72%, 26px, 0) scale(0.76) rotate(-7deg)';
              zIndexClass = 'z-10';
              visibilityClass = 'hidden sm:block opacity-55 hover:opacity-80';
            } else if (offset === 2) {
              slotTransform = 'translate3d(72%, 26px, 0) scale(0.76) rotate(7deg)';
              zIndexClass = 'z-10';
              visibilityClass = 'hidden sm:block opacity-55 hover:opacity-80';
            }

            return (
              <div
                key={sanctuary.id}
                onClick={() => {
                  if (!isFront) onSelectSanctuary(sanctuary.id);
                }}
                role="button"
                tabIndex={Math.abs(offset) <= 2 ? 0 : -1}
                aria-pressed={isFront}
                aria-label={`${sanctuary.name}${isFront ? ' (Selected in front)' : ' — tap to bring to front'}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectSanctuary(sanctuary.id);
                  } else if (e.key === 'ArrowRight') {
                    stepSanctuary(1);
                  } else if (e.key === 'ArrowLeft') {
                    stepSanctuary(-1);
                  }
                }}
                style={{
                  transform: slotTransform,
                  transition: isDragging && isFront
                    ? 'none'
                    : 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1), opacity 260ms ease',
                }}
                className={`absolute w-[84%] max-w-[430px] cursor-pointer overflow-hidden rounded-3xl border bg-white text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B55] focus-visible:ring-offset-2 sm:w-[68%] ${zIndexClass} ${visibilityClass} ${
                  isFront
                    ? 'border-[#2F6B55] shadow-xl ring-1 ring-[#2F6B55]/50'
                    : 'border-[#DED4C4] shadow-md'
                }`}
              >
                <div className="relative h-60 w-full overflow-hidden bg-[#ECE6DA] sm:h-68">
                  {!failedImages[sanctuary.id] ? (
                    <img
                      src={sanctuary.imageUrl}
                      alt={sanctuary.name}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [sanctuary.id]: true }))
                      }
                      className={`h-full w-full ${sanctuary.imageClassName}`}
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center p-6 text-center"
                      style={{ backgroundColor: sanctuary.canvasBg }}
                    >
                      <span className="font-display text-lg text-[#5C5349]">{sanctuary.name}</span>
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />

                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-3 text-white">
                    <span className="text-xs font-medium tracking-wide text-white/95 truncate">
                      Paired sound · {defaultSoundLabel}
                    </span>
                    {isFront && (
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onBeginFocus();
                        }}
                        aria-label={`${activeCompanion.name} ${state.selectedMinutes} minute focus session`}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2F6B55] px-4 py-2 text-xs font-semibold text-[#FBF8F2] shadow-md transition-all hover:bg-[#265845] active:scale-[0.97] whitespace-nowrap shrink-0"
                      >
                        <EnterFocusSessionLabel
                          companionId={activeCompanion.id}
                          companionName={activeCompanion.name}
                          minutes={state.selectedMinutes}
                          iconSize={30}
                        />
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-medium text-[#23201C]">
                      {sanctuary.name}
                    </h3>
                    {!isFront && (
                      <span className="text-xs font-medium text-[#2F6B55]">Tap to swap</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#62594E]">
                    {sanctuary.subtitle}
                  </p>
                  <p className="mt-3 border-t border-[#EFEAE0] pt-3 text-xs text-[#73695D]">
                    {sanctuary.atmosphere}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Sanctuary Switcher Dots / Labels */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {SANCTUARIES.map((sanctuary) => {
            const selected = sanctuary.id === state.selectedSanctuary;
            return (
              <button
                key={sanctuary.id}
                type="button"
                onClick={() => onSelectSanctuary(sanctuary.id)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selected
                    ? 'bg-[#2F6B55] text-white'
                    : 'bg-[#EFEAE0] text-[#5C5349] hover:bg-[#E4DDD0]'
                }`}
              >
                {sanctuary.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2 & 3: Companion + Focus Session Settings */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        {/* Companion selection */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E3DBD0] bg-white/85 p-6 lg:col-span-6">
          <div>
            <h2 className="font-display text-xl font-medium text-[#23201C]">
              02. Study Companion
            </h2>
            <p className="mt-0.5 text-sm text-[#6B6257]">
              Breathes quietly beside your timer so focusing feels less lonely.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {COMPANIONS.map((comp) => {
                const selected = comp.id === state.selectedCompanion;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => onSelectCompanion(comp.id)}
                    aria-pressed={selected}
                    className={`flex min-h-[116px] flex-col items-center justify-center rounded-xl border p-3 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B55] ${
                      selected
                        ? 'border-[#2F6B55] bg-[#F2F7F4] ring-1 ring-[#2F6B55]'
                        : 'border-[#E6DFD3] bg-[#FAF8F4] hover:border-[#C7BEB0]'
                    }`}
                  >
                    <CompanionArtwork companionId={comp.id} size={64} />
                    <span className="mt-1.5 text-sm font-semibold text-[#23201C]">{comp.name}</span>
                    <span className="text-[11px] text-[#6B6257]">{comp.species}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-4 border-t border-[#EFEAE0] pt-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: `${activeCompanion.auraColor}55` }}
            >
              <CompanionArtwork companionId={activeCompanion.id} mood="happy" size={44} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#23201C]">
                “{activeCompanion.greeting}”
              </p>
              <p className="mt-0.5 text-xs text-[#6B6257]">
                {activeCompanion.trait} · Companion Bond Level {Math.max(1, Math.floor(state.companionIntimacy / 25) + 1)} ({state.companionIntimacy}% harmony)
              </p>
            </div>
          </div>
        </div>

        {/* Duration, Subject & Soundscape */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E3DBD0] bg-white/85 p-6 lg:col-span-6">
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#2F6B55]" />
                <h2 className="font-display text-xl font-medium text-[#23201C]">
                  03. Focus Rhythm &amp; Practice
                </h2>
              </div>
              <p className="mt-0.5 text-sm text-[#6B6257]">
                Choose a timer length, subject to reflect on, and ambient sound.
              </p>
            </div>

            {/* Duration Segmented Controls */}
            <div>
              <span className="mb-2 block text-xs font-semibold tracking-wide text-[#5C5349]">
                Pomodoro Length
              </span>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {DURATION_PRESETS.map((preset) => {
                  const selected = state.selectedMinutes === preset.minutes;
                  return (
                    <button
                      key={preset.minutes}
                      type="button"
                      onClick={() => onSelectDuration(preset.minutes)}
                      aria-pressed={selected}
                      className={`min-h-[52px] rounded-xl border px-3 py-2 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B55] ${
                        selected
                          ? 'border-[#2F6B55] bg-[#2F6B55] text-white'
                          : 'border-[#E6DFD3] bg-[#FAF8F4] text-[#23201C] hover:border-[#C7BEB0]'
                      }`}
                    >
                      <div className="text-sm font-semibold tabular-nums whitespace-nowrap">
                        {preset.label}
                      </div>
                      <div
                        className={`text-[11px] whitespace-nowrap ${
                          selected ? 'text-white/85' : 'text-[#6B6257]'
                        }`}
                      >
                        {preset.caption}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subject Filter */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#5C5349]">
                  <BookOpen className="h-3.5 w-3.5 text-[#2F6B55]" />
                  Practice Subject
                </span>
                <span className="text-xs text-[#6B6257] tabular-nums">
                  {matchingQuestionCount} gentle reflections ready
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.map((subj) => {
                  const selected = state.selectedSubject === subj.id;
                  return (
                    <button
                      key={subj.id}
                      type="button"
                      onClick={() => onSelectSubject(subj.id)}
                      aria-pressed={selected}
                      className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B55] ${
                        selected
                          ? 'border-[#2F6B55] bg-[#EAF2ED] text-[#1E4A3A]'
                          : 'border-[#E6DFD3] bg-[#FAF8F4] text-[#4C443C] hover:border-[#C7BEB0]'
                      }`}
                    >
                      {subj.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Calming Soundscape */}
            <div>
              <span className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#5C5349]">
                <Volume2 className="h-3.5 w-3.5 text-[#2F6B55]" />
                Calming Soundscape
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {SOUNDSCAPES.map((sound) => {
                  const selected = state.selectedSound === sound.id;
                  return (
                    <button
                      key={sound.id}
                      type="button"
                      onClick={() => onSelectSound(sound.id)}
                      aria-pressed={selected}
                      className={`min-h-[44px] rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B55] ${
                        selected
                          ? 'border-[#2F6B55] bg-[#EAF2ED] text-[#1E4A3A]'
                          : 'border-[#E6DFD3] bg-[#FAF8F4] text-[#4C443C] hover:border-[#C7BEB0]'
                      }`}
                    >
                      <div className="text-xs font-semibold whitespace-nowrap truncate">{sound.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-[#EFEAE0] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-[#6B6257]">
              <Sparkles className="h-3.5 w-3.5 text-[#2F6B55]" />
              <span>Completing a session plants a new tree in your Study Grove.</span>
            </div>
            <button
              type="button"
              onClick={onBeginFocus}
              aria-label={`Enter ${activeCompanion.name} ${state.selectedMinutes} minute focus session`}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#2F6B55] px-5 py-2.5 text-sm font-semibold text-[#FBF8F2] transition-all duration-150 hover:bg-[#265845] active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <EnterFocusSessionLabel
                companionId={activeCompanion.id}
                companionName={activeCompanion.name}
                minutes={state.selectedMinutes}
                iconSize={32}
              />
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
