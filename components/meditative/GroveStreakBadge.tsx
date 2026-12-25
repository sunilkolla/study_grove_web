"use client";

const DEFAULT_STREAK_GOAL = 5;

function MiniFlame({
  lit,
  isDark,
  gradientId,
}: {
  lit: boolean;
  isDark?: boolean;
  gradientId: string;
}) {
  if (!lit) {
    return (
      <svg
        width={13}
        height={15}
        viewBox="0 0 13 15"
        fill="none"
        aria-hidden
        className="shrink-0"
      >
        <path
          d="M6.5 1.5C7.2 4.2 9.2 5.6 10.2 7.5C11.4 9.8 11.2 12.5 9.5 14C8.2 15.1 5.7 15.1 4.4 14C2.7 12.5 2.5 9.8 3.7 7.5C4.5 6 5.5 5.2 5.8 3.5C6.1 4.5 6.3 3.8 6.5 1.5Z"
          fill={isDark ? "#3D4A5C" : "#E8E0D4"}
          stroke={isDark ? "#556577" : "#C9BFB0"}
          strokeWidth="0.8"
        />
      </svg>
    );
  }

  return (
    <svg
      width={13}
      height={15}
      viewBox="0 0 13 15"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <path
        d="M6.5 1.5C7.2 4.2 9.2 5.6 10.2 7.5C11.4 9.8 11.2 12.5 9.5 14C8.2 15.1 5.7 15.1 4.4 14C2.7 12.5 2.5 9.8 3.7 7.5C4.5 6 5.5 5.2 5.8 3.5C6.1 4.5 6.3 3.8 6.5 1.5Z"
        fill={`url(#${gradientId})`}
        stroke="#D97706"
        strokeWidth="0.75"
      />
      <path
        d="M6.5 6C7.1 7.4 8.4 8.4 8.8 9.8C9.3 11.2 8.7 12.5 7.6 13.2C6.6 13.8 5.2 13.6 4.4 12.7C3.8 11.9 4 10.7 4.7 9.6C5.2 8.8 5.7 8.3 6 7.5C6.2 7.9 6.4 7.5 6.5 6Z"
        fill="#FEF3C7"
      />
      <defs>
        <linearGradient id={gradientId} x1="6.5" y1="1" x2="6.5" y2="15" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FDBA74" />
          <stop offset="1" stopColor="#EA580C" />
        </linearGradient>
      </defs>
    </svg>
  );
}

type GroveStreakBadgeProps = {
  streakDays: number;
  streakGoal?: number;
  isDark?: boolean;
};

export function GroveStreakBadge({
  streakDays,
  streakGoal = DEFAULT_STREAK_GOAL,
  isDark = false,
}: GroveStreakBadgeProps) {
  const goal = Math.max(1, streakGoal);
  const filled = Math.min(Math.max(0, streakDays), goal);

  return (
    <div
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 ${
        isDark
          ? "border-[#B45309]/45 bg-[#431407]/35"
          : "border-[#E8C4A0] bg-[#FCF2DF]"
      }`}
      title={`${streakDays} day study streak`}
      aria-label={`${filled} of ${goal} streak milestones, ${streakDays} day streak`}
    >
      <div className="flex items-center gap-px" aria-hidden>
        {Array.from({ length: goal }, (_, idx) => (
          <MiniFlame
            key={idx}
            lit={idx < filled}
            isDark={isDark}
            gradientId={`grove-streak-flame-${idx}`}
          />
        ))}
      </div>
      <span
        className={`text-[11px] font-semibold tabular-nums whitespace-nowrap sm:text-xs ${
          isDark ? "text-[#FDBA74]" : "text-[#C47A28]"
        }`}
      >
        {filled}/{goal} Streak
      </span>
    </div>
  );
}