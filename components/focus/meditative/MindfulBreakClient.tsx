"use client";

import React, { useEffect, useState } from 'react';
import { ArrowRight, Home, Sparkles } from 'lucide-react';
import { COMPANIONS, SANCTUARIES } from '@/data/meditative/studyData';
import { GroveFooterTree, MeditativeUiState } from '@/types/meditative';
import { BotanicalArtwork } from '@/components/meditative/BotanicalArtwork';
import { CompanionArtwork } from '@/components/meditative/CompanionArtwork';

interface MindfulBreakClientProps {
  state: MeditativeUiState;
  lastPlantedTree: GroveFooterTree | null;
  lastReflectedCount: number;
  treeCount?: number;
  onStartBreakOrNext: () => void;
  onReturnHome: () => void;
}

export const MindfulBreakClient: React.FC<MindfulBreakClientProps> = ({
  state,
  lastPlantedTree,
  lastReflectedCount,
  treeCount,
  onStartBreakOrNext,
  onReturnHome,
}) => {
  const sanctuary = SANCTUARIES.find((s) => s.id === state.selectedSanctuary) ?? SANCTUARIES[0];
  const companion = COMPANIONS.find((c) => c.id === state.selectedCompanion) ?? COMPANIONS[0];

  const [breakSeconds, setBreakSeconds] = useState(5 * 60);

  useEffect(() => {
    const id = window.setInterval(() => {
      setBreakSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-5 py-10"
      style={{ backgroundColor: sanctuary.canvasBg }}
    >
      <img
        src={sanctuary.imageUrl}
        alt={sanctuary.name}
        referrerPolicy="no-referrer"
        className={`pointer-events-none fixed inset-0 h-full w-full select-none ${sanctuary.imageClassName}`}
      />
      <div className={`pointer-events-none fixed inset-0 bg-gradient-to-b ${sanctuary.scrimGradient}`} />

      <div
        className={`relative z-10 w-full max-w-xl rounded-3xl border p-8 text-center backdrop-blur-md shadow-md sm:p-10 ${sanctuary.surfaceBg} ${sanctuary.surfaceBorder}`}
      >
        <div className="mx-auto flex items-center justify-center gap-6">
          <div className="animate-float-slow">
            <CompanionArtwork companionId={companion.id} mood="happy" size={118} />
          </div>
          {lastPlantedTree && (
            <div className="flex flex-col items-center">
              <BotanicalArtwork species={lastPlantedTree.species} size={88} />
              <span className={`mt-1 text-xs font-medium ${sanctuary.textMuted}`}>
                New {lastPlantedTree.species} planted
              </span>
            </div>
          )}
        </div>

        <h1 className={`mt-5 font-display text-3xl font-medium ${sanctuary.textPrimary}`}>
          Mindful Rest &amp; Celebration
        </h1>
        <p className={`mt-2 text-sm leading-relaxed ${sanctuary.textMuted}`}>
          Well done, {state.studentName}. You stayed present for {state.selectedMinutes} minutes and reflected calmly on {lastReflectedCount} {lastReflectedCount === 1 ? 'question' : 'questions'}.
        </p>

        <div className="my-6 flex flex-wrap items-center justify-center gap-6 border-y border-current/10 py-5">
          <div>
            <div className={`text-xs ${sanctuary.textMuted}`}>Rest Timer</div>
            <div className={`mt-1 font-display text-3xl font-medium tabular-nums ${sanctuary.textPrimary}`}>
              {formatTimer(breakSeconds)}
            </div>
          </div>
          <div>
            <div className={`text-xs ${sanctuary.textMuted}`}>Study Grove</div>
            <div className={`mt-1 font-display text-3xl font-medium tabular-nums ${sanctuary.textPrimary}`}>
              {treeCount ?? state.trees.length} trees
            </div>
          </div>
          <div>
            <div className={`text-xs ${sanctuary.textMuted}`}>Companion Bond</div>
            <div className={`mt-1 font-display text-3xl font-medium tabular-nums ${sanctuary.textPrimary}`}>
              {state.companionIntimacy}%
            </div>
          </div>
        </div>

        <p className={`inline-flex items-center gap-1.5 text-xs ${sanctuary.textMuted}`}>
          <Sparkles className="h-3.5 w-3.5" />
          <span>Stretch your shoulders, sip some water, and rest your eyes from the screen.</span>
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onStartBreakOrNext}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] ${sanctuary.buttonBg} ${sanctuary.buttonText}`}
          >
            <span>Start Another Focus Block</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onReturnHome}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors ${sanctuary.surfaceBorder} ${sanctuary.textPrimary}`}
          >
            <Home className="h-4 w-4" />
            <span>Choose Sanctuary</span>
          </button>
        </div>
      </div>
    </div>
  );
};
