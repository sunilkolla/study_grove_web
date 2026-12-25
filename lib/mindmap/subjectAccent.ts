import type { SyllabusSubjectCode } from "@/data/gcseSyllabus";

export type SubjectAccent = {
  dot: string;
  softBg: string;
  border: string;
  text: string;
};

export const SUBJECT_ACCENT: Record<SyllabusSubjectCode, SubjectAccent> = {
  BIOLOGY: { dot: "#2F6B55", softBg: "#EAF2ED", border: "#B9D3C4", text: "#1D4838" },
  CHEMISTRY: { dot: "#3A6E82", softBg: "#EBF3F5", border: "#B8CFD6", text: "#244A59" },
  MATHS: { dot: "#7B5E8B", softBg: "#F3EEF6", border: "#D4C6DC", text: "#4E385B" },
  PHYSICS: { dot: "#5B678A", softBg: "#EEF0F6", border: "#C6CCE0", text: "#353F5E" },
  ENGLISH: { dot: "#9A6340", softBg: "#F8EFEA", border: "#DFC5B5", text: "#633D25" },
  GEOGRAPHY: { dot: "#4D755E", softBg: "#ECF3EF", border: "#BFD4C7", text: "#2B4B39" },
  COMPUTER_SCIENCE: {
    dot: "#4A6FA5",
    softBg: "#EEF3FA",
    border: "#B8C9E0",
    text: "#2A4466",
  },
};