import type { CSSProperties, ReactNode } from "react";
import { Fraunces } from "next/font/google";
import "@/app/meditative.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export default function FocusCorridorLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className={`meditative-focus light ${fraunces.variable}`}
      style={
        {
          ["--font-display" as string]: "var(--font-fraunces), Georgia, serif",
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}