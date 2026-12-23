import React, { useMemo, useState } from 'react';
import { Play, RotateCcw, ArrowRight, CheckCircle2, XCircle, Trophy, Flame } from 'lucide-react';
import { QuizHistoryEntry, QuizMode, TermItem } from '../types/bookbinding';
import { ANATOMY_HOTSPOTS, TERM_GROUPS } from '../lib/termEnrichment';
import { BookAnatomyMap } from './BookAnatomyMap';

interface QuizStudioProps {
  terms: TermItem[];
  bookmarks: number[];
  highScore: number;
  quizHistory: QuizHistoryEntry[];
  onFinishQuiz: (entry: QuizHistoryEntry) => void;
  onOpenTerm: (id: number) => void;
}

interface QuizQuestion {
  id: string;
  mode: QuizMode;
  prompt: string;
  subPrompt?: string;
  options?: { id: string; label: string; sub?: string }[];
  correctOptionId?: string;
  /** For anatomy mode */
  targetHotspotId?: string;
  /** For workflow order mode */
  orderedSteps?: string[];
  shuffledSteps?: string[];
  explanation: string;
  termId?: number;
}

const QUIZ_MODES: { id: QuizMode; label: string; desc: string }[] = [
  {
    id: 'definition',
    label: '1. Thuật ngữ & Định nghĩa',
    desc: 'Nhận diện thuật ngữ Anh ↔ Việt từ mô tả chức năng.',
  },
  {
    id: 'pathology_materials',
    label: '2. Bệnh học & Vật liệu',
    desc: 'Phân biệt Foxing, Red Rot, Cockling và chọn keo hoàn nguyên.',
  },
  {
    id: 'anatomy',
    label: '3. Đọc sơ đồ giải phẫu',
    desc: 'Chỉ đúng chốt số của bộ phận sách trên sơ đồ SVG tương tác.',
  },
  {
    id: 'workflow_order',
    label: '4. Thứ tự quy trình',
    desc: 'Sắp xếp đúng thứ tự các bước thực hành theo tài liệu gốc.',
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QuizStudio: React.FC<QuizStudioProps> = ({
  terms,
  bookmarks,
  highScore,
  quizHistory,
  onFinishQuiz,
  onOpenTerm,
}) => {
  const [mode, setMode] = useState<QuizMode>('definition');
  const [scope, setScope] = useState<'all' | 'group' | 'bookmarks'>('all');
  const [selectedGroupId, setSelectedGroupId] = useState<number>(1);
  const [questionCount, setQuestionCount] = useState<number>(6);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);

  // Per-question interaction state
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);
  const [pickedStepOrder, setPickedStepOrder] = useState<string[]>([]);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [wasCorrect, setWasCorrect] = useState<boolean>(false);
  const [scopeError, setScopeError] = useState<string | null>(null);

  const scopedTerms = useMemo(() => {
    if (scope === 'bookmarks') {
      return terms.filter((t) => bookmarks.includes(t.id));
    }
    if (scope === 'group') {
      return terms.filter((t) => t.group === selectedGroupId);
    }
    return terms;
  }, [terms, scope, selectedGroupId, bookmarks]);

  const scopeLabel = useMemo(() => {
    if (scope === 'bookmarks') return 'Chỉ từ đã bookmark';
    if (scope === 'group') {
      const g = TERM_GROUPS.find((x) => x.id === selectedGroupId);
      return g ? `${g.code}: ${g.shortTitle}` : `Nhóm ${selectedGroupId}`;
    }
    return 'Toàn bộ từ điển';
  }, [scope, selectedGroupId]);

  const buildQuestions = (): QuizQuestion[] => {
    const pool = scopedTerms.length > 0 ? scopedTerms : terms;

    if (mode === 'anatomy') {
      const mappedIds = new Set(pool.map((t) => t.anatomy_hotspot_id).filter(Boolean));
      const candidateHotspots =
        scope === 'all' || mappedIds.size < 2
          ? ANATOMY_HOTSPOTS
          : ANATOMY_HOTSPOTS.filter((h) => mappedIds.has(h.id));
      return shuffle(candidateHotspots)
        .slice(0, Math.min(questionCount, candidateHotspots.length))
        .map((hs) => ({
          id: `anat-${hs.id}`,
          mode: 'anatomy',
          prompt: `Hãy chọn đúng vị trí của "${hs.label_en}" (${hs.label_vi}) trên sơ đồ.`,
          subPrompt: hs.summary,
          targetHotspotId: hs.id,
          explanation: `Chốt #${hs.pinNumber} là ${hs.label_en} (${hs.label_vi}). ${hs.summary}`,
          termId: hs.primaryTermId,
        }));
    }

    if (mode === 'workflow_order') {
      let workflowPool = pool.filter((t) => t.steps.length >= 2);
      if (workflowPool.length === 0) {
        workflowPool = terms.filter((t) => t.steps.length >= 2);
      }
      return shuffle(workflowPool)
        .slice(0, Math.min(questionCount, workflowPool.length))
        .map((t) => {
          let shuffled = shuffle(t.steps);
          if (shuffled.join('|') === t.steps.join('|') && t.steps.length > 1) {
            shuffled = [...t.steps.slice(1), t.steps[0]];
          }
          return {
            id: `wf-${t.id}`,
            mode: 'workflow_order',
            prompt: `Sắp xếp đúng thứ tự quy trình thực hành cho: ${t.term_en} (${t.term_vi})`,
            subPrompt: t.definition,
            orderedSteps: t.steps,
            shuffledSteps: shuffled,
            explanation: `Thứ tự chuẩn từ tài liệu gốc: ${t.steps.map((s, i) => `(${i + 1}) ${s}`).join(' → ')}`,
            termId: t.id,
          };
        });
    }

    // Definition OR Pathology & Materials
    let questionPool = pool;
    if (mode === 'pathology_materials') {
      const specialized = pool.filter(
        (t) =>
          t.quickTags.includes('pathology') ||
          t.quickTags.includes('materials_adhesives') ||
          [26, 27, 29, 30, 31, 32, 33, 34, 44, 52].includes(t.id)
      );
      if (specialized.length >= 2) {
        questionPool = specialized;
      } else {
        questionPool = terms.filter(
          (t) =>
            t.quickTags.includes('pathology') ||
            t.quickTags.includes('materials_adhesives') ||
            [26, 27, 29, 30, 31, 32, 33, 34, 44, 52].includes(t.id)
        );
      }
    }

    const distractorSource =
      mode === 'pathology_materials' ? questionPool : terms;

    return shuffle(questionPool)
      .slice(0, Math.min(questionCount, questionPool.length))
      .map((t, idx) => {
        const distractors = shuffle(distractorSource.filter((d) => d.id !== t.id)).slice(0, 3);
        const options = shuffle([t, ...distractors]).map((opt) => ({
          id: String(opt.id),
          label: opt.term_en,
          sub: opt.term_vi,
        }));
        const askViToEn = idx % 2 === 1 && mode === 'definition';
        return {
          id: `${mode}-${t.id}`,
          mode,
          prompt: askViToEn
            ? `Thuật ngữ tiếng Anh tương ứng với "${t.term_vi}" là gì?`
            : mode === 'pathology_materials'
              ? `Tình trạng hư hại hoặc vật liệu nào khớp với mô tả sau?`
              : `Định nghĩa sau mô tả thuật ngữ nào?`,
          subPrompt: t.definition,
          options,
          correctOptionId: String(t.id),
          explanation: `${t.term_en} (${t.term_vi}): ${t.definition}${t.context ? ` ${t.context}` : ''}`,
          termId: t.id,
        };
      });
  };

  const resetQuestionState = () => {
    setSelectedOpt(null);
    setSelectedHotspot(null);
    setPickedStepOrder([]);
    setRevealed(false);
    setWasCorrect(false);
  };

  const handleStart = () => {
    if (scope === 'bookmarks' && bookmarks.length === 0) {
      setScopeError('Bạn chưa bookmark thuật ngữ nào. Hãy lưu ít nhất 1 mục trong Từ điển hoặc chọn phạm vi khác.');
      return;
    }
    setScopeError(null);
    const built = buildQuestions();
    if (built.length === 0) {
      setScopeError('Phạm vi này không có đủ dữ liệu cho dạng câu hỏi đã chọn.');
      return;
    }
    setQuestions(built);
    setCurrentIdx(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    resetQuestionState();
    setIsFinished(false);
    setIsPlaying(true);
  };

  const commitAnswer = (correct: boolean) => {
    setWasCorrect(correct);
    setRevealed(true);
    if (correct) {
      setScore((s) => s + 1);
      setStreak((st) => {
        const next = st + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const currentQuestion = questions[currentIdx];

  const handleChooseOption = (optId: string) => {
    if (revealed || !currentQuestion) return;
    setSelectedOpt(optId);
    commitAnswer(optId === currentQuestion.correctOptionId);
  };

  const handlePickHotspot = (hsId: string) => {
    if (revealed || !currentQuestion) return;
    setSelectedHotspot(hsId);
    commitAnswer(hsId === currentQuestion.targetHotspotId);
  };

  const handleToggleWorkflowStepPick = (stepText: string) => {
    if (revealed || !currentQuestion?.orderedSteps) return;
    const exists = pickedStepOrder.includes(stepText);
    const next = exists
      ? pickedStepOrder.filter((s) => s !== stepText)
      : [...pickedStepOrder, stepText];
    setPickedStepOrder(next);
  };

  const handleCheckOrder = () => {
    if (!currentQuestion?.orderedSteps || revealed) return;
    const isExact =
      pickedStepOrder.length === currentQuestion.orderedSteps.length &&
      pickedStepOrder.every((s, i) => s === currentQuestion.orderedSteps![i]);
    commitAnswer(isExact);
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      setIsFinished(true);
      onFinishQuiz({
        id: String(Date.now()),
        date: new Date().toLocaleDateString('vi-VN'),
        mode,
        scopeLabel,
        score,
        total: questions.length,
        bestStreak,
      });
    } else {
      setCurrentIdx((i) => i + 1);
      resetQuestionState();
    }
  };

  const modeLabel = QUIZ_MODES.find((m) => m.id === mode)?.label ?? mode;

  return (
    <section aria-label="Phân hệ trắc nghiệm và ôn tập" className="space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--rule)] pb-3">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
              Phòng Trắc nghiệm &amp; Ôn tập
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mt-1">
              Sinh câu hỏi tự động từ {terms.length} thuật ngữ trong từ điển theo 4 dạng bài tập.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
              <Trophy className="w-4 h-4 text-[var(--bronze)]" />
              <span>Kỷ lục: {highScore}</span>
            </span>
            {isPlaying && (
              <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                <Flame className="w-4 h-4" />
                <span>Chuỗi đúng: {streak}</span>
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Setup Panel */}
      {!isPlaying && !isFinished && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 border border-[var(--rule)] bg-[var(--surface)] p-5 sm:p-6 space-y-6">
            {/* Mode Selector */}
            <div className="space-y-2.5">
              <h2 className="font-serif text-lg font-semibold text-[var(--ink)]">
                Chọn dạng câu hỏi
              </h2>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {QUIZ_MODES.map((m) => {
                  const active = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      className={`text-left p-3.5 border transition-colors cursor-pointer space-y-1 ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--rule)] bg-[var(--paper)] hover:border-[var(--ink-muted)]'
                      }`}
                    >
                      <div className={`text-sm font-semibold ${active ? 'text-[var(--accent)]' : 'text-[var(--ink)]'}`}>
                        {m.label}
                      </div>
                      <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                        {m.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scope Selector */}
            <div className="space-y-3 pt-2 border-t border-[var(--rule)]">
              <h2 className="font-serif text-lg font-semibold text-[var(--ink)]">
                Phạm vi ôn tập
              </h2>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'all' as const, label: `Toàn bộ từ điển (${terms.length})` },
                  { key: 'group' as const, label: 'Theo 1 nhóm chuyên đề' },
                  { key: 'bookmarks' as const, label: `Chỉ từ đã bookmark (${bookmarks.length})` },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setScope(opt.key);
                      setScopeError(null);
                    }}
                    className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      scope === opt.key
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[#fcfbf8]'
                        : 'border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink-muted)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {scope === 'group' && (
                <div className="pt-1">
                  <label htmlFor="quiz-group-select" className="block text-xs text-[var(--ink-muted)] mb-1">
                    Chọn nhóm từ 1 đến 12 (hoặc Bổ sung)
                  </label>
                  <select
                    id="quiz-group-select"
                    value={selectedGroupId}
                    onChange={(e) => setSelectedGroupId(Number(e.target.value))}
                    className="w-full sm:w-auto min-w-[280px] px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  >
                    {TERM_GROUPS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.code}: {g.titleVi}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <label className="text-xs text-[var(--ink-muted)]">Số câu hỏi:</label>
                {[4, 6, 10].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`px-3 py-1 text-xs font-mono tabular-nums border cursor-pointer ${
                      questionCount === cnt
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                        : 'border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {cnt} câu
                  </button>
                ))}
              </div>
            </div>

            {scopeError && (
              <p className="text-xs text-[var(--accent)] bg-[var(--accent-soft)] border border-[var(--rule)] px-3 py-2">
                {scopeError}
              </p>
            )}

            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[var(--accent)] text-[#fcfbf8] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Bắt đầu bài ôn tập</span>
            </button>
          </div>

          {/* History Panel */}
          <aside className="lg:col-span-4 border border-[var(--rule)] bg-[var(--surface)] p-5 space-y-3">
            <h2 className="wiki-heading text-base font-semibold text-[var(--ink)]">
              Lịch sử làm bài gần đây
            </h2>
            {quizHistory.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Chưa có phiên ôn tập nào được lưu. Kết quả và chuỗi trả lời đúng cao nhất sẽ tự động lưu vào trình duyệt.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--rule)]">
                {quizHistory.slice(0, 6).map((h) => (
                  <li key={h.id} className="py-2.5 space-y-0.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[var(--ink)] truncate">
                        {QUIZ_MODES.find((m) => m.id === h.mode)?.label.replace(/^\d+\.\s*/, '') ?? h.mode}
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-[var(--accent)] shrink-0">
                        {h.score}/{h.total}
                      </span>
                    </div>
                    <div className="text-[var(--ink-muted)] flex items-center justify-between gap-2">
                      <span className="truncate">{h.scopeLabel}</span>
                      <span className="font-mono tabular-nums shrink-0">{h.date}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      )}

      {/* Active Quiz Question */}
      {isPlaying && !isFinished && currentQuestion && (
        <div className="border border-[var(--rule)] bg-[var(--surface)] p-5 sm:p-7 space-y-5">
          {/* Progress header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--rule)] text-xs font-mono tabular-nums text-[var(--ink-muted)]">
            <span>
              Câu {currentIdx + 1} / {questions.length} · {modeLabel}
            </span>
            <div className="flex items-center gap-4">
              <span>Điểm: <strong className="text-[var(--ink)]">{score}</strong></span>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setIsFinished(false);
                }}
                className="text-[var(--accent)] hover:underline underline-offset-4 font-sans cursor-pointer"
              >
                Thoát
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[var(--ink)] leading-snug">
              {currentQuestion.prompt}
            </h2>
            {currentQuestion.subPrompt && currentQuestion.mode !== 'anatomy' && (
              <p className="text-[15px] leading-relaxed text-[var(--ink-muted)] p-4 border border-[var(--rule)] bg-[var(--paper)]">
                {currentQuestion.subPrompt}
              </p>
            )}
          </div>

          {/* Mode: Multiple Choice */}
          {currentQuestion.options && (
            <div className="grid sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((opt) => {
                const isPicked = selectedOpt === opt.id;
                const isRight = opt.id === currentQuestion.correctOptionId;
                let style = 'border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--accent)]';
                if (revealed) {
                  if (isRight) style = 'border-[#2f6f44] bg-[#2f6f44]/12 text-[var(--ink)]';
                  else if (isPicked) style = 'border-[#b42318] bg-[#b42318]/10 text-[var(--ink)]';
                  else style = 'border-[var(--rule)] bg-[var(--paper)] opacity-60 text-[var(--ink-muted)]';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={revealed}
                    onClick={() => handleChooseOption(opt.id)}
                    className={`text-left p-4 border transition-colors cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <div className="font-serif text-base font-semibold">{opt.label}</div>
                    {opt.sub && (
                      <div className="text-xs text-[var(--ink-muted)] mt-0.5">{opt.sub}</div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Mode: Interactive Anatomy */}
          {currentQuestion.mode === 'anatomy' && currentQuestion.targetHotspotId && (
            <BookAnatomyMap
              terms={terms}
              onSelectTerm={onOpenTerm}
              quizMode={{
                targetHotspotId: currentQuestion.targetHotspotId,
                selectedHotspotId: selectedHotspot,
                revealed,
                onPickHotspot: handlePickHotspot,
              }}
            />
          )}

          {/* Mode: Workflow Order */}
          {currentQuestion.mode === 'workflow_order' &&
            currentQuestion.shuffledSteps &&
            currentQuestion.orderedSteps && (
              <div className="space-y-3">
                <p className="text-xs text-[var(--ink-muted)]">
                  Bấm lần lượt vào từng bước theo đúng thứ tự thực hành (bấm lại để bỏ chọn).
                </p>
                <div className="space-y-2">
                  {currentQuestion.shuffledSteps.map((step, idx) => {
                    const orderPos = pickedStepOrder.indexOf(step);
                    const isPicked = orderPos !== -1;
                    return (
                      <button
                        key={`${idx}-${step}`}
                        type="button"
                        disabled={revealed}
                        onClick={() => handleToggleWorkflowStepPick(step)}
                        className={`w-full flex items-start gap-3 p-3.5 text-left border transition-colors cursor-pointer disabled:cursor-default ${
                          isPicked
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                            : 'border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink-muted)]'
                        }`}
                      >
                        <span className="w-6 h-6 flex items-center justify-center shrink-0 border border-[var(--rule)] bg-[var(--surface)] font-mono tabular-nums text-xs font-semibold text-[var(--accent)]">
                          {isPicked ? orderPos + 1 : '—'}
                        </span>
                        <span className="text-sm leading-relaxed">{step}</span>
                      </button>
                    );
                  })}
                </div>
                {!revealed && (
                  <button
                    type="button"
                    disabled={pickedStepOrder.length !== currentQuestion.orderedSteps.length}
                    onClick={handleCheckOrder}
                    className="px-4 py-2 text-sm font-medium bg-[var(--accent)] text-[#fcfbf8] hover:bg-[var(--accent-hover)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Kiểm tra thứ tự ({pickedStepOrder.length}/{currentQuestion.orderedSteps.length})
                  </button>
                )}
              </div>
            )}

          {/* Feedback & Explanation */}
          {revealed && (
            <div className="border border-[var(--rule)] bg-[var(--paper)] p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                {wasCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-[#2f6f44] dark:text-[#7bc491]" />
                    <span className="text-[#2f6f44] dark:text-[#7bc491]">Chính xác!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-[#b42318] dark:text-[#df6460]" />
                    <span className="text-[#b42318] dark:text-[#df6460]">Chưa đúng — xem giải thích bên dưới</span>
                  </>
                )}
              </div>
              <p className="text-sm leading-relaxed text-[var(--ink)]">
                {currentQuestion.explanation}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {currentQuestion.termId ? (
                  <button
                    type="button"
                    onClick={() => onOpenTerm(currentQuestion.termId!)}
                    className="text-xs text-[var(--accent)] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Mở mục này trong từ điển
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[var(--accent)] text-[#fcfbf8] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
                >
                  <span>{currentIdx + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp theo'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Results Summary */}
      {isFinished && (
        <div className="border border-[var(--rule)] bg-[var(--surface)] p-6 sm:p-8 space-y-5 max-w-2xl">
          <div className="space-y-1">
            <div className="text-xs font-mono text-[var(--ink-muted)]">
              Hoàn tất phiên ôn tập · {scopeLabel}
            </div>
            <h2 className="font-serif text-3xl font-semibold text-[var(--ink)]">
              Điểm số: {score} / {questions.length}
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-3 border-y border-[var(--rule)] py-4 font-mono tabular-nums">
            <div>
              <div className="text-xs text-[var(--ink-muted)] font-sans">Độ chính xác</div>
              <div className="text-lg font-semibold text-[var(--ink)]">
                {Math.round((score / Math.max(1, questions.length)) * 100)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--ink-muted)] font-sans">Chuỗi đúng tốt nhất</div>
              <div className="text-lg font-semibold text-[var(--accent)]">{bestStreak}</div>
            </div>
            <div>
              <div className="text-xs text-[var(--ink-muted)] font-sans">Kỷ lục lưu</div>
              <div className="text-lg font-semibold text-[var(--bronze)]">{Math.max(highScore, score)}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[var(--accent)] text-[#fcfbf8] hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Làm lại lượt mới</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setIsFinished(false);
              }}
              className="px-4 py-2 text-sm border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
            >
              Đổi dạng câu hỏi
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
