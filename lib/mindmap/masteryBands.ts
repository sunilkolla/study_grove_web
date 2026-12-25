export type MasteryBand = "all" | "focus" | "growing" | "steady";

export function getMasteryMeta(mastery: number): {
  band: Exclude<MasteryBand, "all">;
  label: string;
  badgeBg: string;
  badgeText: string;
  dot: string;
  line: string;
  dashed: boolean;
} {
  if (mastery < 60) {
    return {
      band: "focus",
      label: "Needs focus",
      badgeBg: "bg-[#FAEBEB] dark:bg-rose-950/40",
      badgeText: "text-[#8F353B] dark:text-rose-300",
      dot: "#C6535B",
      line: "#D47B81",
      dashed: true,
    };
  }
  if (mastery < 70) {
    return {
      band: "growing",
      label: "Growing",
      badgeBg: "bg-[#FCF2DF] dark:bg-amber-950/40",
      badgeText: "text-[#8B621B] dark:text-amber-200",
      dot: "#D99636",
      line: "#DCAA5E",
      dashed: false,
    };
  }
  return {
    band: "steady",
    label: "Steady",
    badgeBg: "bg-[#EAF2ED] dark:bg-emerald-950/40",
    badgeText: "text-[#1D4838] dark:text-emerald-300",
    dot: "#2F6B55",
    line: "#69A087",
    dashed: false,
  };
}