import React from 'react';
import { CheckSquare, Square, ArrowUpRight, RotateCcw } from 'lucide-react';
import { TermItem } from '../types/bookbinding';
import { WORKFLOWS } from '../lib/termEnrichment';

interface WorkflowExplorerProps {
  terms: TermItem[];
  workflowChecked: Record<string, boolean>;
  onToggleWorkflowStep: (key: string) => void;
  onResetWorkflow: (workflowId: string) => void;
  onOpenTerm: (id: number) => void;
}

export const WorkflowExplorer: React.FC<WorkflowExplorerProps> = ({
  terms,
  workflowChecked,
  onToggleWorkflowStep,
  onResetWorkflow,
  onOpenTerm,
}) => {
  const termsWithSteps = terms.filter((t) => t.steps.length > 0);

  return (
    <section aria-label="Khám phá quy trình thực hành" className="space-y-8">
      <header className="space-y-2">
        <h1 className="wiki-heading text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
          Quy trình Thực hành &amp; Luồng Học Xưởng
        </h1>
        <p className="text-sm sm:text-[15px] text-[var(--ink-muted)] max-w-3xl">
          Các mục có quy trình từng bước từ tài liệu gốc được gom thành 5 luồng công việc liên hoàn, giúp theo dõi tiến độ thực hành và bấm mở nhanh từng thuật ngữ liên quan.
        </p>
      </header>

      {/* 5 Structured Workflows */}
      <div className="space-y-6">
        {WORKFLOWS.map((wf) => {
          const wfTerms = wf.termIds
            .map((id) => terms.find((t) => t.id === id))
            .filter((t): t is TermItem => Boolean(t));

          const stepKeys: string[] = [];
          wfTerms.forEach((term) => {
            if (term.steps.length > 0) {
              term.steps.forEach((_, sIdx) => stepKeys.push(`${wf.id}:${term.id}:${sIdx}`));
            } else {
              stepKeys.push(`${wf.id}:${term.id}:overview`);
            }
          });

          const doneCount = stepKeys.filter((k) => workflowChecked[k]).length;
          const pct = stepKeys.length > 0 ? Math.round((doneCount / stepKeys.length) * 100) : 0;

          return (
            <article
              key={wf.id}
              className="border border-[var(--rule)] bg-[var(--surface)]"
            >
              {/* Workflow Header */}
              <div className="p-5 border-b border-[var(--rule)] space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-mono text-[var(--accent)]">
                      {wf.number}
                    </div>
                    <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[var(--ink)]">
                      {wf.title}
                    </h2>
                    <p className="text-sm text-[var(--ink-muted)]">
                      {wf.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right font-mono tabular-nums">
                      <div className="text-sm font-semibold text-[var(--ink)]">
                        {doneCount}/{stepKeys.length} bước
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">{pct}% hoàn thành</div>
                    </div>
                    {doneCount > 0 && (
                      <button
                        type="button"
                        onClick={() => onResetWorkflow(wf.id)}
                        aria-label={`Đặt lại tiến độ ${wf.title}`}
                        className="p-2 border border-[var(--rule)] text-[var(--ink-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Hairline Progress Bar */}
                <div className="h-1.5 w-full bg-[var(--surface-subtle)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Clickable Term Jump Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-xs text-[var(--ink-muted)] mr-1">Thuật ngữ:</span>
                  {wfTerms.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onOpenTerm(t.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                    >
                      <span className="font-mono tabular-nums text-[var(--ink-muted)]">#{t.id}</span>
                      <span className="font-serif font-medium">{t.term_en}</span>
                      <ArrowUpRight className="w-3 h-3 text-[var(--ink-muted)]" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Checklist Rows */}
              <div className="divide-y divide-[var(--rule)]">
                {wfTerms.map((term) => (
                  <div key={term.id} className="p-5 space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenTerm(term.id)}
                        className="text-left group cursor-pointer"
                      >
                        <span className="font-serif text-base font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                          {term.term_en}
                        </span>
                        <span className="ml-2 text-sm text-[var(--bronze)]">
                          ({term.term_vi})
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTerm(term.id)}
                        className="text-xs text-[var(--accent)] hover:underline underline-offset-4 cursor-pointer"
                      >
                        Xem sơ đồ &amp; chi tiết
                      </button>
                    </div>

                    {term.steps.length > 0 ? (
                      <ol className="space-y-1.5">
                        {term.steps.map((step, sIdx) => {
                          const key = `${wf.id}:${term.id}:${sIdx}`;
                          const checked = Boolean(workflowChecked[key]);
                          return (
                            <li key={key}>
                              <button
                                type="button"
                                onClick={() => onToggleWorkflowStep(key)}
                                className="w-full flex items-start gap-2.5 text-left py-1.5 px-2 hover:bg-[var(--paper)] transition-colors cursor-pointer"
                              >
                                {checked ? (
                                  <CheckSquare className="w-4 h-4 mt-0.5 text-[var(--accent)] shrink-0" />
                                ) : (
                                  <Square className="w-4 h-4 mt-0.5 text-[var(--ink-muted)] shrink-0" />
                                )}
                                <span
                                  className={`text-sm leading-relaxed ${
                                    checked
                                      ? 'line-through text-[var(--ink-muted)]'
                                      : 'text-[var(--ink)]'
                                  }`}
                                >
                                  <strong className="font-mono tabular-nums text-xs text-[var(--ink-muted)] mr-1.5">
                                    B{sIdx + 1}.
                                  </strong>
                                  {step}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                    ) : (
                      (() => {
                        const key = `${wf.id}:${term.id}:overview`;
                        const checked = Boolean(workflowChecked[key]);
                        return (
                          <button
                            type="button"
                            onClick={() => onToggleWorkflowStep(key)}
                            className="w-full flex items-start gap-2.5 text-left py-1.5 px-2 hover:bg-[var(--paper)] transition-colors cursor-pointer"
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 mt-0.5 text-[var(--accent)] shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 mt-0.5 text-[var(--ink-muted)] shrink-0" />
                            )}
                            <span
                              className={`text-sm leading-relaxed ${
                                checked
                                  ? 'line-through text-[var(--ink-muted)]'
                                  : 'text-[var(--ink-muted)]'
                              }`}
                            >
                              {term.definition}
                            </span>
                          </button>
                        );
                      })()
                    )}
                  </div>
                ))}
              </div>

              <div className="px-5 py-3 bg-[var(--paper)] border-t border-[var(--rule)] text-xs text-[var(--ink-muted)] font-serif italic">
                Lưu ý xưởng: {wf.stageTip}
              </div>
            </article>
          );
        })}
      </div>

      {/* Quick index of all entries with explicit step lists */}
      <section className="space-y-3 pt-2">
        <h2 className="wiki-heading text-xl font-semibold text-[var(--ink)]">
          Danh mục đầy đủ các mục có quy trình thực hành ({termsWithSteps.length} mục)
        </h2>
        <div className="flex flex-wrap gap-2">
          {termsWithSteps.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onOpenTerm(t.id)}
              className="px-3 py-1.5 text-xs border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <span className="font-mono tabular-nums text-[var(--ink-muted)] mr-1.5">
                #{t.id}
              </span>
              <span className="font-serif font-medium">{t.term_en}</span>
              <span className="text-[var(--ink-muted)] ml-1.5">({t.steps.length} bước)</span>
            </button>
          ))}
        </div>
      </section>
    </section>
  );
};
