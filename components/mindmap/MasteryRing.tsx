"use client";

type MasteryRingProps = {
  value: number;
  size?: number;
  strokeWidth?: number;
  color: string;
};

export function MasteryRing({
  value,
  size = 54,
  strokeWidth = 5,
  color,
}: MasteryRingProps) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.max(0, Math.min(100, value)) / 100) * circ;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="shrink-0"
      aria-hidden
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#EAE3D7"
        className="dark:stroke-[#3d4a5c]"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        x="50%"
        y="50%"
        dominantBaseline="central"
        textAnchor="middle"
        className="fill-[#23201C] text-[12px] font-semibold tabular-nums dark:fill-[#f4f7fb]"
      >
        {value}%
      </text>
    </svg>
  );
}