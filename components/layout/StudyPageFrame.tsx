import type { ElementType, ReactNode } from "react";

/** Full-width study route layout — matches Practice Hub main column. */
export const STUDY_PAGE_CLASS = "w-full space-y-6";

type StudyPageFrameProps = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
};

export function StudyPageFrame({
  children,
  className = "",
  as: Tag = "div",
}: StudyPageFrameProps) {
  return (
    <Tag className={`${STUDY_PAGE_CLASS} ${className}`.trim()}>{children}</Tag>
  );
}