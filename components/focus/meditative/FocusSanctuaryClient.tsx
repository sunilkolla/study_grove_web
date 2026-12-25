"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pause,
  Play,
  Volume2,
  VolumeX,
  Wind,
  Lightbulb,
  BookOpen,
  Maximize2,
  Minimize2,
  ArrowRight,
  ChevronLeft,
  CheckCircle2,
  Speech,
} from 'lucide-react';
import {
  COMPANIONS,
  PRACTICE_QUESTIONS,
  SANCTUARIES,
  SOUNDSCAPES,
  SUBJECTS,
} from '@/data/meditative/studyData';
import { MeditativePracticeQuestion, SoundscapeId, MeditativeUiState } from '@/types/meditative';
import { soundEngine } from '@/lib/meditative/soundscapes';
import { CompanionArtwork } from '@/components/meditative/CompanionArtwork';
import { VisualGroveFooter } from '@/components/meditative/VisualGroveFooter';

interface FocusSanctuaryClientProps {
  state: MeditativeUiState;
  onSelectSound: (sound: SoundscapeId) => void;
  onChangeVolume: (vol: number) => void;
  onCompleteSession: (summary: {
    minutes: number;
    questionsReflected: number;
    newlyMasteredIds: string[];
  }) => void;
  onExitEarly: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const FocusSanctuaryClient: React.FC<FocusSanctuaryClientProps> = ({
  state,
  onSelectSound,
  onChangeVolume,
  onCompleteSession,
  onExitEarly,
}) => {
  const sanctuary = SANCTUARIES.find((s) => s.id === state.selectedSanctuary) ?? SANCTUARIES[0];
  const companion = COMPANIONS.find((c) => c.id === state.selectedCompanion) ?? COMPANIONS[0];

  const totalSeconds = state.selectedMinutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [isPaused, setIsPaused] = useState(false);

  // Arrival settle-in breath (auto fades after 4s, skippable)
  const [showArrivalBreath, setShowArrivalBreath] = useState(true);
  const [breathPhase, setBreathPhase] = useState<'Inhale slowly' | 'Exhale gently'>('Inhale slowly');

  // Optional pure meditation timer mode (hide quiz card for reading/notebook work)
  const [quietTimerOnly, setQuietTimerOnly] = useState(false);

  // Soundscape drawer & breathing modal
  const [showSoundDrawer, setShowSoundDrawer] = useState(false);
  const [showBreathingGuide, setShowBreathingGuide] = useState(false);
  const [guideStep, setGuideStep] = useState<'Inhale (4s)' | 'Hold (4s)' | 'Exhale (4s)'>('Inhale (4s)');

  // Gentle exit flow ("Don't break the flow")
  const [showFlowReminder, setShowFlowReminder] = useState(false);

  // Hold 5s to End state
  const [holdProgress, setHoldProgress] = useState(0);
  const [holdHint, setHoldHint] = useState(false);
  const holdIntervalRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);

  // Practice reflection state
  const questionDeck: MeditativePracticeQuestion[] = useMemo(() => {
    const filtered =
      state.selectedSubject === 'all'
        ? PRACTICE_QUESTIONS
        : PRACTICE_QUESTIONS.filter((q) => q.subject === state.selectedSubject);
    return filtered.length > 0 ? filtered : PRACTICE_QUESTIONS;
  }, [state.selectedSubject]);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [triedWrongOptions, setTriedWrongOptions] = useState<number[]>([]);
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [reflectedCount, setReflectedCount] = useState(0);
  const [newlyMasteredIds, setNewlyMasteredIds] = useState<string[]>([]);
  const [bgFailed, setBgFailed] = useState(false);

  const currentQuestion = questionDeck[questionIndex % questionDeck.length];
  const activeSubjectLabel =
    SUBJECTS.find((s) => s.id === state.selectedSubject)?.label ?? 'All Subjects';

  // Start ambient audio on mount
  useEffect(() => {
    soundEngine.start(state.selectedSound, state.soundVolume);
    return () => {
      soundEngine.stop();
    };
  }, []);

  useEffect(() => {
    soundEngine.start(state.selectedSound, state.soundVolume);
  }, [state.selectedSound]);

  useEffect(() => {
    soundEngine.setVolume(state.soundVolume);
  }, [state.soundVolume]);

  // Arrival breath timer
  useEffect(() => {
    if (!showArrivalBreath) return;
    const midTimer = window.setTimeout(() => setBreathPhase('Exhale gently'), 2200);
    const endTimer = window.setTimeout(() => setShowArrivalBreath(false), 4500);
    return () => {
      window.clearTimeout(midTimer);
      window.clearTimeout(endTimer);
    };
  }, [showArrivalBreath]);

  // Guided breathing cadence when breathing overlay is open
  useEffect(() => {
    if (!showBreathingGuide) return;
    let step = 0;
    const steps: Array<'Inhale (4s)' | 'Hold (4s)' | 'Exhale (4s)'> = [
      'Inhale (4s)',
      'Hold (4s)',
      'Exhale (4s)',
    ];
    setGuideStep(steps[0]);
    const id = window.setInterval(() => {
      step = (step + 1) % 3;
      setGuideStep(steps[step]);
    }, 4000);
    return () => window.clearInterval(id);
  }, [showBreathingGuide]);

  // Main Pomodoro countdown
  useEffect(() => {
    if (isPaused || showArrivalBreath || showBreathingGuide) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          soundEngine.playSingingBowl('complete');
          onCompleteSession({
            minutes: state.selectedMinutes,
            questionsReflected: reflectedCount,
            newlyMasteredIds,
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [
    isPaused,
    showArrivalBreath,
    showBreathingGuide,
    state.selectedMinutes,
    reflectedCount,
    newlyMasteredIds,
    onCompleteSession,
  ]);

  // Keyboard shortcuts 1-4 / A-D for gentle practice
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (quietTimerOnly || showArrivalBreath || showBreathingGuide || showFlowReminder) return;
      const key = e.key.toLowerCase();
      let idx = -1;
      if (key === '1' || key === 'a') idx = 0;
      if (key === '2' || key === 'b') idx = 1;
      if (key === '3' || key === 'c') idx = 2;
      if (key === '4' || key === 'd') idx = 3;
      if (idx >= 0 && idx < currentQuestion.options.length) {
        handleSelectOption(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleSelectOption = (idx: number) => {
    if (answeredCorrectly) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      setAnsweredCorrectly(true);
      setReflectedCount((c) => c + 1);
      setNewlyMasteredIds((prev) =>
        prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]
      );
      soundEngine.playSingingBowl('soft');
    } else {
      setTriedWrongOptions((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
    }
  };

  const handleNextQuestion = () => {
    setQuestionIndex((i) => i + 1);
    setSelectedOption(null);
    setTriedWrongOptions([]);
    setAnsweredCorrectly(false);
    setShowHint(false);
  };

  const handleReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${currentQuestion.prompt}. Options: ${currentQuestion.options
        .map((o, i) => `${OPTION_LETTERS[i]}: ${o}`)
        .join('. ')}`
    );
    utterance.rate = 0.92;
    utterance.pitch = 1.02;
    window.speechSynthesis.speak(utterance);
  };

  // Hold 5s to End handlers
  const startHoldToEnd = () => {
    setHoldHint(false);
    holdStartRef.current = Date.now();
    if (holdIntervalRef.current) window.clearInterval(holdIntervalRef.current);
    holdIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - holdStartRef.current;
      const pct = Math.min(100, (elapsed / 5000) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        if (holdIntervalRef.current) window.clearInterval(holdIntervalRef.current);
        soundEngine.stop();
        onExitEarly();
      }
    }, 50);
  };

  const cancelHoldToEnd = () => {
    if (holdIntervalRef.current) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    if (holdProgress > 0 && holdProgress < 100) {
      setHoldHint(true);
      window.setTimeout(() => setHoldHint(false), 2400);
    }
    setHoldProgress(0);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progressRatio = Math.max(0, Math.min(1, 1 - secondsLeft / totalSeconds));
  const ringRadius = 108;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeOffset = ringCircumference * (1 - progressRatio);

  const companionMood = answeredCorrectly ? 'happy' : isPaused ? 'resting' : 'calm';

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden transition-colors duration-500"
      style={{ backgroundColor: sanctuary.canvasBg }}
    >
      {/* Full-bleed sanctuary watercolor backdrop */}
      {!bgFailed && (
        <img
          src={sanctuary.imageUrl}
          alt={sanctuary.name}
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className={`pointer-events-none fixed inset-0 h-full w-full select-none ${sanctuary.imageClassName}`}
        />
      )}

      {/* Measured contrast scrim */}
      <div
        className={`pointer-events-none fixed inset-0 bg-gradient-to-b ${sanctuary.scrimGradient}`}
      />

      {/* Subtle floating sakura petals when in Sakura Pavilion */}
      {sanctuary.id === 'sakura-pavilion' && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
          <span className="animate-petal absolute left-[12%] top-6 h-3 w-2 rounded-full bg-[#F3B7C4]/70" />
          <span
            className="animate-petal absolute left-[42%] top-2 h-2.5 w-2 rounded-full bg-[#F5C7D1]/65"
            style={{ animationDelay: '2.8s' }}
          />
          <span
            className="animate-petal absolute left-[78%] top-8 h-3 w-2 rounded-full bg-[#F3B7C4]/60"
            style={{ animationDelay: '5.1s' }}
          />
        </div>
      )}

      {/* Content Layer */}
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-between px-4 pb-8 pt-4 sm:px-8 sm:pt-6">
        {/* Top Calm Bar (<=12% height) */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setShowFlowReminder(true)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium backdrop-blur-md transition-colors whitespace-nowrap shrink-0 ${sanctuary.surfaceBg} ${sanctuary.surfaceBorder} ${sanctuary.textPrimary}`}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Sanctuaries</span>
          </button>

          <div className={`hidden items-center gap-2 text-sm md:flex ${sanctuary.textMuted}`}>
            <span className={`font-medium ${sanctuary.textPrimary}`}>{sanctuary.name}</span>
            <span aria-hidden="true">·</span>
            <span>{activeSubjectLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{reflectedCount} reflections</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setQuietTimerOnly((v) => !v)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-colors whitespace-nowrap shrink-0 ${sanctuary.surfaceBg} ${sanctuary.surfaceBorder} ${sanctuary.textPrimary}`}
              title={quietTimerOnly ? 'Show practice reflections' : 'Pure timer meditation mode'}
            >
              {quietTimerOnly ? (
                <>
                  <BookOpen className="h-4 w-4" />
                  <span>Show Practice</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Quiet Timer Only</span>
                  <span className="sm:hidden">Timer Only</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowBreathingGuide(true)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-colors whitespace-nowrap shrink-0 ${sanctuary.surfaceBg} ${sanctuary.surfaceBorder} ${sanctuary.textPrimary}`}
            >
              <Wind className="h-4 w-4" />
              <span>Breathe</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSoundDrawer((v) => !v)}
              aria-label="Open calming soundscapes"
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium backdrop-blur-md transition-colors whitespace-nowrap shrink-0 ${sanctuary.surfaceBg} ${sanctuary.surfaceBorder} ${sanctuary.textPrimary}`}
            >
              {state.selectedSound === 'silence' || state.soundVolume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {SOUNDSCAPES.find((s) => s.id === state.selectedSound)?.label}
              </span>
            </button>
          </div>
        </header>

        {/* Main Meditative Focus Grid */}
        <main
          className={`my-6 grid flex-1 items-center gap-6 lg:gap-8 ${
            quietTimerOnly
              ? 'grid-cols-1 justify-items-center'
              : 'grid-cols-1 lg:grid-cols-[276px_minmax(0,1fr)]'
          }`}
        >
          {/* Left Compact Meditative Timer + Companion */}
          <section
            className={`flex flex-col items-center justify-center text-center ${
              quietTimerOnly ? 'w-full max-w-lg' : 'w-full'
            }`}
          >
            <div
              className={`flex w-full flex-col items-center rounded-3xl border backdrop-blur-md shadow-sm ${
                quietTimerOnly
                  ? 'max-w-md p-7 sm:p-9'
                  : 'max-w-sm p-5 lg:max-w-none'
              } ${sanctuary.surfaceBg} ${sanctuary.surfaceBorder}`}
            >
              {/* Breathing Halo + Progress Ring + Companion */}
              <div
                className={`relative flex items-center justify-center ${
                  quietTimerOnly ? 'h-56 w-56' : 'h-36 w-36'
                }`}
              >
                {/* Soft breathing aura */}
                <div
                  className="animate-breathe absolute inset-3 rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${companion.auraColor}66 0%, ${sanctuary.softRingColor} 60%, transparent 75%)`,
                  }}
                />

                {/* Pomodoro progress ring */}
                <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 240 240">
                  <circle
                    cx="120"
                    cy="120"
                    r={ringRadius}
                    fill="none"
                    stroke={sanctuary.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(60,50,38,0.1)'}
                    strokeWidth={quietTimerOnly ? '5' : '6'}
                  />
                  <circle
                    cx="120"
                    cy="120"
                    r={ringRadius}
                    fill="none"
                    stroke={sanctuary.accentHex}
                    strokeWidth={quietTimerOnly ? '5' : '6'}
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={strokeOffset}
                    className="transition-[stroke-dashoffset] duration-700 ease-out"
                  />
                </svg>

                {/* Animated companion */}
                <div className="animate-float-slow relative z-10 flex items-center justify-center">
                  <CompanionArtwork
                    companionId={companion.id}
                    mood={companionMood}
                    size={quietTimerOnly ? 136 : 90}
                  />
                </div>
              </div>

              {/* Tabular Countdown — softer & slightly translucent in Practice mode so questions stay primary */}
              <div
                className={`mt-2 font-display font-medium tracking-tight tabular-nums ${
                  quietTimerOnly
                    ? 'text-5xl sm:text-6xl'
                    : 'text-3xl opacity-65 sm:text-4xl'
                } ${sanctuary.textPrimary}`}
              >
                {formatTimer(secondsLeft)}
              </div>

              <p className={`mt-1.5 text-[11px] font-medium ${sanctuary.textMuted}`}>
                {isPaused
                  ? `${companion.name} is resting · Paused`
                  : `${companion.name} · ${Math.round(progressRatio * 100)}% grown`}
              </p>

              {/* Minimalist Controls: Pause + Press 5s to End */}
              <div className="mt-4 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? 'Resume timer' : 'Pause timer'}
                  className={`flex items-center justify-center rounded-full shadow-sm transition-transform active:scale-95 ${
                    quietTimerOnly ? 'h-12 w-12' : 'h-10 w-10'
                  } ${sanctuary.buttonBg} ${sanctuary.buttonText}`}
                >
                  {isPaused ? (
                    <Play className={quietTimerOnly ? 'h-5 w-5 translate-x-0.5' : 'h-4 w-4 translate-x-0.5'} />
                  ) : (
                    <Pause className={quietTimerOnly ? 'h-5 w-5' : 'h-4 w-4'} />
                  )}
                </button>

                <button
                  type="button"
                  onPointerDown={startHoldToEnd}
                  onPointerUp={cancelHoldToEnd}
                  onPointerLeave={cancelHoldToEnd}
                  onPointerCancel={cancelHoldToEnd}
                  className={`relative overflow-hidden rounded-full border font-medium select-none transition-colors whitespace-nowrap ${
                    quietTimerOnly
                      ? 'min-h-[48px] px-5 py-2.5 text-sm'
                      : 'min-h-[40px] px-4 py-2 text-xs'
                  } ${sanctuary.surfaceBorder} ${sanctuary.textMuted}`}
                >
                  <span
                    className="pointer-events-none absolute inset-y-0 left-0 transition-none"
                    style={{
                      width: `${holdProgress}%`,
                      backgroundColor: sanctuary.isDark
                        ? 'rgba(216, 180, 114, 0.35)'
                        : 'rgba(47, 107, 85, 0.22)',
                    }}
                  />
                  <span className="relative z-10">
                    {holdProgress > 0 ? 'Keep holding...' : 'Hold 5s to End'}
                  </span>
                </button>
              </div>

              {holdHint && (
                <p className={`mt-2 text-[11px] ${sanctuary.textMuted}`}>
                  Hold for 5s to gently finish early.
                </p>
              )}

              {/* Quick finish helper */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSingingBowl('complete');
                  onCompleteSession({
                    minutes: state.selectedMinutes,
                    questionsReflected: reflectedCount,
                    newlyMasteredIds,
                  });
                }}
                className={`mt-3 text-[11px] underline decoration-dotted underline-offset-4 opacity-65 transition-opacity hover:opacity-100 ${sanctuary.textMuted}`}
              >
                Finish &amp; plant tree now
              </button>
            </div>
          </section>

          {/* Right Primary Gentle Practice Reflection Card (more space & prominence) */}
          {!quietTimerOnly && (
            <section className="min-w-0">
              <div
                className={`rounded-3xl border p-6 backdrop-blur-md shadow-sm sm:p-9 lg:p-10 ${sanctuary.surfaceBg} ${sanctuary.surfaceBorder}`}
              >
                {/* Clean unboxed topic metadata + audio/clue tools */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-current/10 pb-4">
                  <div className={`flex flex-wrap items-center gap-2 text-xs font-medium sm:text-sm ${sanctuary.textMuted}`}>
                    <span className={`font-semibold ${sanctuary.textPrimary}`}>
                      {currentQuestion.subjectLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{currentQuestion.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{currentQuestion.tier}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Reflection {(questionIndex % questionDeck.length) + 1} of {questionDeck.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleReadAloud}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${sanctuary.surfaceBorder} ${sanctuary.textMuted} hover:opacity-100`}
                      title="Read question aloud"
                    >
                      <Speech className="h-3.5 w-3.5" />
                      <span>Listen</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => !h)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${sanctuary.surfaceBorder} ${sanctuary.textMuted}`}
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      <span>{showHint ? 'Hide Clue' : 'Gentle Clue'}</span>
                    </button>
                  </div>
                </div>

                {/* Question Prompt */}
                <h2
                  className={`mt-7 font-display text-2xl font-medium leading-snug sm:text-[28px] ${sanctuary.textPrimary}`}
                >
                  {currentQuestion.prompt}
                </h2>

                {showHint && (
                  <div
                    className={`mt-5 rounded-2xl border p-4 text-sm leading-relaxed ${
                      sanctuary.isDark
                        ? 'border-[#3B506B] bg-[#19283D]/70 text-[#D7E0EB]'
                        : 'border-[#DCE5DC] bg-[#F1F6F1] text-[#354E3E]'
                    }`}
                  >
                    <span className="font-semibold">Gentle clue: </span>
                    {currentQuestion.hint}
                  </div>
                )}

                {/* Calm Answer Choices */}
                <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {currentQuestion.options.map((option, idx) => {
                    const isCorrectChoice = answeredCorrectly && idx === currentQuestion.correctIndex;
                    const isSoftRetry = triedWrongOptions.includes(idx);

                    let optionStyle = sanctuary.isDark
                      ? 'border-[#2E4159] bg-[#18263A]/80 text-[#F3EFE6] hover:border-[#D8B472]/70'
                      : 'border-[#E2DAD0] bg-white/80 text-[#23201C] hover:border-[#2F6B55]';

                    if (isCorrectChoice) {
                      optionStyle = sanctuary.isDark
                        ? 'border-[#6CA889] bg-[#1E3B31] text-[#ECF7F1] ring-1 ring-[#6CA889]'
                        : 'border-[#2F6B55] bg-[#E8F2EC] text-[#183D2F] ring-1 ring-[#2F6B55]';
                    } else if (isSoftRetry) {
                      optionStyle = sanctuary.isDark
                        ? 'border-[#A68352]/60 bg-[#2E261E]/60 text-[#D9C7B0]'
                        : 'border-[#D9B68C] bg-[#FAF3E8] text-[#6B5439]';
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => handleSelectOption(idx)}
                        disabled={answeredCorrectly || isSoftRetry}
                        className={`flex min-h-[72px] items-center gap-4 rounded-2xl border p-4 sm:p-5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B55] ${optionStyle}`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-semibold ${
                            isCorrectChoice
                              ? 'bg-[#2F6B55] text-white'
                              : sanctuary.isDark
                                ? 'bg-white/10 text-[#E6DFD3]'
                                : 'bg-[#EFEAE0] text-[#5C5349]'
                          }`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="text-[15px] font-medium leading-snug sm:text-base">
                          {option}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Gentle Feedback Area */}
                <div className="mt-6 flex flex-col justify-between gap-4 border-t border-current/10 pt-5 sm:flex-row sm:items-center">
                  <div className="min-h-[40px] flex-1">
                    {answeredCorrectly ? (
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2
                          className={`mt-0.5 h-5 w-5 shrink-0 ${
                            sanctuary.isDark ? 'text-[#84C4A2]' : 'text-[#2F6B55]'
                          }`}
                        />
                        <p className={`text-sm leading-relaxed ${sanctuary.textPrimary}`}>
                          <span className="font-semibold">Thoughtful reflection. </span>
                          {currentQuestion.explanation}
                        </p>
                      </div>
                    ) : triedWrongOptions.length > 0 && selectedOption !== null ? (
                      <p className={`text-sm ${sanctuary.textMuted}`}>
                        Take a calm breath and try another angle — open the clue above if you would like a nudge.
                      </p>
                    ) : (
                      <p className={`text-xs ${sanctuary.textMuted}`}>
                        Tip: Take your time. Press keys 1–4 or tap softly when you feel ready.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] whitespace-nowrap shrink-0 ${
                      answeredCorrectly
                        ? `${sanctuary.buttonBg} ${sanctuary.buttonText}`
                        : `border ${sanctuary.surfaceBorder} ${sanctuary.textPrimary}`
                    }`}
                  >
                    <span>{answeredCorrectly ? 'Next Reflection' : 'Skip Gently'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>

        {/* Visual Study Grove Horizon Footer */}
        <VisualGroveFooter
          trees={state.trees}
          isDark={sanctuary.isDark}
          growingProgress={progressRatio}
          streakDays={state.streakDays}
          surfaceClassName={`${sanctuary.surfaceBg} ${sanctuary.surfaceBorder}`}
          textPrimaryClassName={sanctuary.textPrimary}
          textMutedClassName={sanctuary.textMuted}
        />
      </div>

      {/* Arrival Breath Overlay */}
      {showArrivalBreath && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#1E1B18]/55 px-6 text-center backdrop-blur-md">
          <div className="animate-breathe flex h-44 w-44 items-center justify-center rounded-full border border-white/30 bg-white/15">
            <CompanionArtwork companionId={companion.id} mood="resting" size={112} />
          </div>
          <h2 className="mt-6 font-display text-3xl font-medium text-white">{breathPhase}</h2>
          <p className="mt-2 max-w-sm text-sm text-white/85">
            {companion.name} is settling into {sanctuary.name} with you.
          </p>
          <button
            type="button"
            onClick={() => setShowArrivalBreath(false)}
            className="mt-6 min-h-[44px] rounded-xl border border-white/35 bg-white/15 px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/25"
          >
            Begin Now
          </button>
        </div>
      )}

      {/* Soundscape Drawer */}
      {showSoundDrawer && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 backdrop-blur-xs sm:items-center">
          <div className="w-full max-w-md rounded-3xl border border-[#DED4C4] bg-[#FBF8F2] p-6 text-[#23201C] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EAE2D6] pb-3">
              <h3 className="font-display text-xl font-medium">Calming Soundscapes</h3>
              <button
                type="button"
                onClick={() => setShowSoundDrawer(false)}
                className="min-h-[40px] rounded-lg px-3 text-sm font-medium text-[#5C5349] hover:bg-[#EFEAE0]"
              >
                Done
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {SOUNDSCAPES.map((sound) => {
                const active = state.selectedSound === sound.id;
                return (
                  <button
                    key={sound.id}
                    type="button"
                    onClick={() => onSelectSound(sound.id)}
                    className={`min-h-[56px] rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? 'border-[#2F6B55] bg-[#EAF2ED] text-[#183D2F]'
                        : 'border-[#E6DFD3] bg-white text-[#23201C] hover:border-[#C7BEB0]'
                    }`}
                  >
                    <div className="text-sm font-semibold">{sound.label}</div>
                    <div className="text-[11px] text-[#6B6257]">{sound.detail}</div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border-t border-[#EAE2D6] pt-4">
              <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#5C5349]">
                <span>Sound Volume</span>
                <span className="tabular-nums">{Math.round(state.soundVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(state.soundVolume * 100)}
                onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
                aria-label="Soundscape volume"
                className="w-full accent-[#2F6B55]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Guided Breathing Overlay */}
      {showBreathingGuide && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#182221]/80 px-6 text-center backdrop-blur-md">
          <div className="animate-breathe flex h-52 w-52 items-center justify-center rounded-full border-2 border-[#A8CFC0]/60 bg-[#2F6B55]/30">
            <div className="text-center text-white">
              <p className="font-display text-2xl font-medium">{guideStep}</p>
              <p className="mt-1 text-xs text-white/80">Timer softly paused</p>
            </div>
          </div>
          <p className="mt-6 max-w-md text-sm text-white/85">
            Drop your shoulders and soften your jaw. Return to your studies whenever your mind feels clear.
          </p>
          <button
            type="button"
            onClick={() => setShowBreathingGuide(false)}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#FBF8F2] px-6 py-2.5 text-sm font-semibold text-[#23201C]"
          >
            <Minimize2 className="h-4 w-4" />
            <span>Return to Focus</span>
          </button>
        </div>
      )}

      {/* "Don't Break the Flow" Gentle Exit Modal */}
      {showFlowReminder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl border border-[#DED4C4] bg-[#FBF8F2] p-7 text-center text-[#23201C] shadow-xl">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F2EBE0]">
              <CompanionArtwork companionId={companion.id} mood="calm" size={72} />
            </div>
            <h3 className="mt-4 font-display text-2xl font-medium">Don’t break the flow</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5C5349]">
              Your focus session still has {formatTimer(secondsLeft)} remaining. Stay with {companion.name} to grow your tree.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setShowFlowReminder(false)}
                className="min-h-[48px] w-full rounded-xl bg-[#2F6B55] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#265845]"
              >
                Keep Focusing
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.stop();
                  onExitEarly();
                }}
                className="min-h-[44px] w-full rounded-xl border border-[#DED4C4] bg-white px-4 py-2 text-sm font-medium text-[#6B6257] hover:bg-[#F3EEE4]"
              >
                Leave Sanctuary
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
