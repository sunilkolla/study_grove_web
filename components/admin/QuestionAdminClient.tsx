"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  deleteQuestion,
  importQuestionsDraft,
  publishQuestion,
} from "@/app/(study)/admin/questions/actions";
import { StudyPageFrame } from "@/components/layout/StudyPageFrame";
import type { PracticeQuestion, PracticeQuestionStatus } from "@/types";

type QuestionAdminClientProps = {
  initialQuestions: PracticeQuestion[];
};

export function QuestionAdminClient({
  initialQuestions,
}: QuestionAdminClientProps) {
  const [questions, setQuestions] = useState(initialQuestions);
  const [json, setJson] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | PracticeQuestionStatus>("all");

  const filtered = useMemo(() => {
    if (statusFilter === "all") return questions;
    return questions.filter((q) => (q.status ?? "draft") === statusFilter);
  }, [questions, statusFilter]);

  const preview = previewId
    ? questions.find((q) => q.id === previewId)
    : undefined;

  const runImport = async () => {
    setBusy(true);
    setErrors([]);
    const result = await importQuestionsDraft(json);
    if (!result.ok) {
      setErrors(result.errors);
    } else {
      setJson("");
      window.location.reload();
    }
    setBusy(false);
  };

  const runPublish = async (id: string) => {
    setBusy(true);
    setErrors([]);
    const result = await publishQuestion(id);
    if (!result.ok) {
      setErrors(result.errors);
    } else {
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === id ? { ...q, status: "reviewed" as const } : q,
        ),
      );
    }
    setBusy(false);
  };

  const runDelete = async (id: string) => {
    if (!window.confirm(`Delete question ${id}?`)) return;
    setBusy(true);
    const result = await deleteQuestion(id);
    if (!result.ok) {
      setErrors(result.errors);
    } else {
      setQuestions((prev) => prev.filter((q) => q.id !== id));
      if (previewId === id) setPreviewId(null);
    }
    setBusy(false);
  };

  return (
    <StudyPageFrame>
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-[#f4f7fb]">
              Question bank admin
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#a0b9d9]">
              Upload JSON arrays as draft · publish when reviewed
            </p>
          </div>
          <Link
            href="/quizzes"
            className="text-xs font-semibold text-emerald-700 dark:text-emerald-400"
          >
            ← Question Bank
          </Link>
        </header>

        {errors.length > 0 && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            <ul className="list-disc pl-4">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}

        <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-[#2e4a73] dark:bg-[#1a2437]">
          <h2 className="text-sm font-bold">Import draft (JSON array)</h2>
          <textarea
            value={json}
            onChange={(e) => setJson(e.target.value)}
            rows={8}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-[#2e4a73] dark:bg-[#141d2e]"
            placeholder='[{"id":"chem-new-1","subject":"CHEMISTRY",...}]'
          />
          <button
            type="button"
            disabled={busy || !json.trim()}
            onClick={() => void runImport()}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            Validate &amp; import as draft
          </button>
        </section>

        <div className="flex flex-wrap gap-2 text-xs">
          {(["all", "draft", "reviewed"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 font-semibold capitalize ${
                statusFilter === s
                  ? "bg-slate-800 text-white dark:bg-emerald-600"
                  : "bg-slate-100 text-slate-700 dark:bg-[#273853] dark:text-[#cdd9ea]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <ul className="max-h-[420px] space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-[#2e4a73]">
            {filtered.map((q) => (
              <li
                key={q.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-[#273853]"
              >
                <button
                  type="button"
                  onClick={() => setPreviewId(q.id)}
                  className="text-left font-semibold text-slate-800 dark:text-white"
                >
                  {q.id}
                  <span className="ml-2 font-normal text-slate-500">
                    {q.subject} · {q.status ?? "draft"}
                  </span>
                </button>
                <div className="flex gap-1">
                  {(q.status ?? "draft") !== "reviewed" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runPublish(q.id)}
                      className="rounded bg-emerald-600 px-2 py-1 font-bold text-white"
                    >
                      Publish
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runDelete(q.id)}
                    className="rounded border border-rose-300 px-2 py-1 font-semibold text-rose-700 dark:border-rose-800 dark:text-rose-300"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="rounded-xl border border-slate-200 p-4 dark:border-[#2e4a73]">
            <h3 className="text-sm font-bold">Preview</h3>
            {!preview ? (
              <p className="mt-2 text-xs text-slate-500">Select a question</p>
            ) : (
              <div className="mt-2 space-y-2 text-sm">
                <p className="font-semibold">{preview.topicName}</p>
                <p>{preview.questionText}</p>
                <ol className="list-decimal pl-5 text-xs">
                  {preview.options.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </StudyPageFrame>
  );
}