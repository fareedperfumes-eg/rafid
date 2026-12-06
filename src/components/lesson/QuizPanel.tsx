"use client";

import { useState } from "react";
import type { QuizQuestion } from "@/lib/types";

export function QuizPanel({ questions }: { questions: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const answered = Object.keys(answers).length;
  const score = questions.filter((q) => answers[q.id] === q.answer).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-surface-2 px-4 py-3">
        <p className="text-sm font-semibold text-ink">
          جاوبت {answered} من {questions.length} — صح {score}
        </p>
        <button
          type="button"
          onClick={() => setAnswers({})}
          className="rounded border border-line bg-surface px-3 py-1.5 text-xs font-bold text-muted transition-colors hover:text-ink"
        >
          من الأول
        </button>
      </div>

      {questions.map((question, index) => {
        const chosen = answers[question.id];
        const isAnswered = chosen !== undefined;
        return (
          <div key={question.id} className="rounded-md border border-line bg-surface p-4">
            <p className="mb-3 text-sm font-bold text-ink">
              <span className="num me-2 font-mono text-xs text-muted">{index + 1}.</span>
              {question.prompt}
            </p>
            <div className="grid gap-2">
              {question.options.map((option, optionIndex) => {
                const selected = chosen === optionIndex;
                const correct = optionIndex === question.answer;
                const tone = !isAnswered
                  ? "border-line bg-surface hover:border-line-strong"
                  : correct
                    ? "border-majra-blue/50 bg-majra-blue/10"
                    : selected
                      ? "border-majra-orange/60 bg-majra-orange/10"
                      : "border-line bg-surface opacity-70";
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
                    className={`flex items-center gap-2 rounded-md border px-3 py-2.5 text-right text-sm transition-colors ${tone}`}
                  >
                    <span className="font-mono text-[11px] text-muted">
                      {String.fromCharCode(0x0623 + optionIndex)}
                    </span>
                    <span className="flex-1 text-ink">{option}</span>
                    {isAnswered && correct ? (
                      <span className="text-[11px] font-bold text-accent-strong">صح</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            {isAnswered ? (
              <p className="mt-3 rounded border border-line bg-surface-2 p-3 text-xs leading-6 text-muted">
                {question.explain}
              </p>
            ) : null}
          </div>
        );
      })}

      {answered === questions.length ? (
        <p className="rounded-md border border-accent/40 bg-accent/10 p-4 text-sm font-bold text-accent-strong">
          خلصت الاختبار: {score} من {questions.length}. راجع اللي غلط قبل ما تعلّم الدرس كمكتمل.
        </p>
      ) : null}
    </div>
  );
}
