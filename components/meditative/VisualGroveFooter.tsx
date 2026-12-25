"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { GroveFooterTree } from "@/types/meditative";
import { BotanicalArtwork } from "@/components/meditative/BotanicalArtwork";
import { GroveStreakBadge } from "@/components/meditative/GroveStreakBadge";

interface VisualGroveFooterProps {
  trees: GroveFooterTree[];
  isDark?: boolean;
  /** Optional custom headline prefix */
  headline?: string;
  /** Optional custom helper message */
  helperText?: string;
  /** Progress (0..1) of the currently growing sapling during a live Pomodoro session */
  growingProgress?: number;
  /** Optional navigation callback to open the full Study Grove screen */
  onOpenGrove?: () => void;
  /** Action label for the forest button */
  actionLabel?: string;
  /** Optional surface styling overrides from the active sanctuary */
  surfaceClassName?: string;
  textPrimaryClassName?: string;
  textMutedClassName?: string;
  /** Current daily study streak (shows flame pill when set). */
  streakDays?: number;
  streakGoal?: number;
}

const CANOPY_SIZES = [36, 44, 38, 46, 40, 37] as const;

export const VisualGroveFooter: React.FC<VisualGroveFooterProps> = ({
  trees,
  isDark = false,
  headline,
  helperText,
  growingProgress,
  onOpenGrove,
  actionLabel = 'View Forest',
  surfaceClassName,
  textPrimaryClassName,
  textMutedClassName,
  streakDays,
  streakGoal,
}) => {
  const [hoveredTree, setHoveredTree] = useState<GroveFooterTree | null>(null);

  // Chronological oldest -> newest so the live growing sapling sits at the right edge
  const visibleTrees = [...trees].slice(0, 24).reverse();
  const isFocusing = typeof growingProgress === 'number';
  const sproutScale = isFocusing ? 0.55 + Math.max(0, Math.min(1, growingProgress)) * 0.45 : 1;

  const containerSurface =
    surfaceClassName ??
    (isDark
      ? 'border-[#2E4159] bg-[#131F30]/82'
      : 'border-[#E3DBD0] bg-white/80');
  const primaryText = textPrimaryClassName ?? (isDark ? 'text-[#F3EFE6]' : 'text-[#23201C]');
  const mutedText = textMutedClassName ?? (isDark ? 'text-[#AEB9C8]' : 'text-[#6B6257]');

  const defaultHeadline = `${trees.length} ${trees.length === 1 ? 'tree' : 'trees'} grown`;
  const defaultHelper = hoveredTree
    ? `${hoveredTree.species} · ${hoveredTree.subject} · ${hoveredTree.minutes}m (${hoveredTree.plantedAt})`
    : isFocusing
      ? 'Your current session is sprouting a new tree at the edge of the grove'
      : 'Tap or hover any tree to revisit that calm session';

  return (
    <section
      aria-label="Study Grove visual tree horizon"
      className={`w-full rounded-2xl border px-5 py-4 backdrop-blur-md transition-colors ${containerSurface}`}
    >
      {/* Top quiet caption row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <div className={`flex flex-wrap items-center gap-2 ${mutedText}`}>
          <span className={`font-semibold tabular-nums ${primaryText}`}>
            {headline ?? defaultHeadline}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-xs sm:text-[13px]">
            {hoveredTree ? defaultHelper : (helperText ?? defaultHelper)}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
          {typeof streakDays === "number" && (
            <GroveStreakBadge
              streakDays={streakDays}
              streakGoal={streakGoal}
              isDark={isDark}
            />
          )}
          {onOpenGrove && (
            <button
              type="button"
              onClick={onOpenGrove}
              className={`inline-flex items-center gap-1 text-xs font-semibold transition-opacity hover:opacity-80 whitespace-nowrap shrink-0 ${primaryText}`}
            >
              <span>{actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Miniature Botanical Horizon Strip */}
      <div className="relative mt-2.5 overflow-x-auto pb-1">
        <div className="relative flex min-w-max items-end gap-1.5 pt-2">
          {/* Soft ground/meadow horizon line */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-1 h-2.5 rounded-full ${
              isDark
                ? 'bg-gradient-to-r from-[#22382F]/50 via-[#2E4A3E]/65 to-[#22382F]/50'
                : 'bg-gradient-to-r from-[#DDE8DF]/75 via-[#C9DFCF]/90 to-[#DDE8DF]/75'
            }`}
          />

          {visibleTrees.map((tree, idx) => {
            const size = CANOPY_SIZES[idx % CANOPY_SIZES.length];
            const isSelected = hoveredTree?.id === tree.id;
            return (
              <button
                key={tree.id}
                type="button"
                onMouseEnter={() => setHoveredTree(tree)}
                onMouseLeave={() => setHoveredTree(null)}
                onFocus={() => setHoveredTree(tree)}
                onBlur={() => setHoveredTree(null)}
                onClick={() => setHoveredTree(isSelected ? null : tree)}
                aria-label={`${tree.species} tree from ${tree.subject}, ${tree.minutes} minutes on ${tree.plantedAt}`}
                className={`group relative z-10 flex shrink-0 items-end justify-center rounded-lg px-0.5 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B55] ${
                  isSelected ? '-translate-y-1.5 scale-110' : 'hover:-translate-y-1 hover:scale-105'
                }`}
              >
                <BotanicalArtwork species={tree.species} size={size} />
              </button>
            );
          })}

          {/* Live growing sprout during active Pomodoro */}
          {isFocusing && (
            <div
              className="relative z-10 ml-1 flex shrink-0 flex-col items-center justify-end px-1"
              title={`Sprouting now (${Math.round((growingProgress ?? 0) * 100)}%)`}
            >
              <svg
                width="36"
                height="36"
                viewBox="0 0 40 40"
                fill="none"
                style={{
                  transform: `scale(${sproutScale})`,
                  transformOrigin: 'bottom center',
                }}
                className="transition-transform duration-500"
                aria-label="Growing focus sprout"
              >
                <ellipse cx="20" cy="35" rx="9" ry="2.5" fill={isDark ? '#D8B472' : '#2F6B55'} fillOpacity="0.25" />
                <path
                  d="M20 34V18"
                  stroke={isDark ? '#89C49F' : '#2F6B55'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M20 22C14 20 11 15 13 12C17 13 19 17 20 22Z"
                  fill={isDark ? '#9ED4B2' : '#5E9C79'}
                />
                <path
                  d="M20 20C26 18 29 13 27 10C23 11 21 15 20 20Z"
                  fill={isDark ? '#7EB995' : '#3C7E5C'}
                />
              </svg>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
