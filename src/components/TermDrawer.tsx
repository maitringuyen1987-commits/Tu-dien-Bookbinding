import React, { useEffect, useState } from 'react';
import {
  X,
  Bookmark,
  CheckCircle2,
  Copy,
  Check,
  Compass,
  ImagePlus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { TermItem } from '../types/bookbinding';
import { TermIllustration } from './TermIllustration';

interface TermDrawerProps {
  term: TermItem | null;
  allTerms: TermItem[];
  isBookmarked: boolean;
  isLearned: boolean;
  completedSteps: Record<string, boolean>;
  onClose: () => void;
  onToggleBookmark: (id: number) => void;
  onToggleLearned: (id: number) => void;
  onToggleStep: (termId: number, stepIdx: number) => void;
  onSelectTerm: (id: number) => void;
  onShowOnAnatomy: (hotspotId: string) => void;
  onUpdateImageUrl: (termId: number, url: string | null) => void;
}

export const TermDrawer: React.FC<TermDrawerProps> = ({
  term,
  allTerms,
  isBookmarked,
  isLearned,
  completedSteps,
  onClose,
  onToggleBookmark,
  onToggleLearned,
  onToggleStep,
  onSelectTerm,
  onShowOnAnatomy,
  onUpdateImageUrl,
}) => {
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [showPromptBox, setShowPromptBox] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');

  useEffect(() => {
    setCopiedPrompt(false);
    setShowPromptBox(false);
    setShowUrlInput(false);
    setUrlDraft(term?.imageUrl ?? '');
  }, [term?.id]);

  useEffect(() => {
    if (!term) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [term, onClose]);

  if (!term) return null;

  const currentIdx = allTerms.findIndex((t) => t.id === term.id);
  const prevTerm = currentIdx > 0 ? allTerms[currentIdx - 1] : null;
  const nextTerm =
    currentIdx >= 0 && currentIdx < allTerms.length - 1 ? allTerms[currentIdx + 1] : null;

  const relatedTerms = term.relatedIds
    .map((id) => allTerms.find((t) => t.id === id))
    .filter((t): t is TermItem => Boolean(t));

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(term.image_spec);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      setShowPromptBox(true);
    }
  };

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = urlDraft.trim();
    onUpdateImageUrl(term.id, cleaned || null);
    setShowUrlInput(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="term-drawer-title"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-2xl flex-col bg-[var(--surface)] border-l border-[var(--rule)] editorial-shadow"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Drawer Bar */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--paper)]">
          <div className="text-xs font-mono tabular-nums text-[var(--ink-muted)] truncate">
            <span>Mục #{String(term.id).padStart(2, '0')}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{term.groupTitle}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleBookmark(term.id)}
              aria-label={isBookmarked ? 'Bỏ bookmark' : 'Thêm bookmark'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                isBookmarked
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                  : 'border-[var(--rule)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
              <span>{isBookmarked ? 'Đã lưu' : 'Bookmark'}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleLearned(term.id)}
              aria-label={isLearned ? 'Đánh dấu chưa học' : 'Đánh dấu đã học'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                isLearned
                  ? 'border-[#2f6f44] bg-[#2f6f44]/10 text-[#2f6f44] dark:text-[#7bc491] font-medium'
                  : 'border-[var(--rule)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isLearned ? 'Đã học' : 'Đánh dấu học'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ"
              className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-6">
          {/* Heading */}
          <header className="space-y-1.5">
            <h2
              id="term-drawer-title"
              className="text-2xl sm:text-3xl font-serif font-semibold text-[var(--ink)] leading-tight"
            >
              {term.term_en}
            </h2>
            <p className="text-base sm:text-lg text-[var(--accent)] font-serif italic">
              {term.term_vi}
            </p>
            {term.aliases.length > 0 && (
              <p className="text-xs text-[var(--ink-muted)] pt-0.5">
                Tên khác / liên tưởng: {term.aliases.join(' · ')}
              </p>
            )}
          </header>

          {/* Technical Figure + Image Controls */}
          <figure className="space-y-2">
            <TermIllustration term={term} />
            <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
              <span className="font-serif italic">
                Hình {String(term.id).padStart(2, '0')} — Minh họa kỹ thuật {term.term_en}.
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowUrlInput((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{term.imageUrl ? 'Đổi ảnh' : 'Gắn URL ảnh'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:text-[var(--accent-hover)] underline underline-offset-4 cursor-pointer"
                >
                  {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPrompt ? 'Đã copy prompt' : 'Tạo prompt ảnh'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPromptBox((v) => !v)}
                  className="inline-flex items-center gap-0.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  aria-label="Xem trước prompt ảnh AI"
                >
                  {showPromptBox ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </figcaption>

            {showUrlInput && (
              <form onSubmit={handleSaveUrl} className="flex flex-wrap gap-2 pt-2">
                <input
                  type="url"
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  placeholder="Dán đường dẫn https://... ảnh minh họa (tự quay về SVG nếu lỗi)"
                  className="flex-1 min-w-[200px] px-3 py-2 text-xs bg-[var(--paper)] border border-[var(--rule)] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="submit"
                  className="px-3 py-2 text-xs font-medium bg-[var(--accent)] text-[#fcfbf8] hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  Lưu ảnh
                </button>
                {term.imageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateImageUrl(term.id, null);
                      setUrlDraft('');
                      setShowUrlInput(false);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs border border-[var(--rule)] text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Gỡ ảnh</span>
                  </button>
                )}
              </form>
            )}

            {showPromptBox && (
              <div className="mt-2 p-3 border border-[var(--rule)] bg-[var(--paper)] space-y-2">
                <div className="text-[11px] font-mono text-[var(--ink-muted)]">
                  Prompt gợi ý tạo ảnh minh họa đồng bộ style
                </div>
                <p className="text-xs leading-relaxed text-[var(--ink)] font-mono">
                  {term.image_spec}
                </p>
              </div>
            )}
          </figure>

          {/* Anatomy Link */}
          {term.anatomy_hotspot_id && (
            <div className="flex items-center justify-between gap-3 py-2.5 px-3.5 border border-[var(--rule)] bg-[var(--paper)]">
              <span className="text-xs sm:text-sm text-[var(--ink)]">
                Bộ phận này có chốt chú thích trên bản đồ giải phẫu sách.
              </span>
              <button
                type="button"
                onClick={() => {
                  onShowOnAnatomy(term.anatomy_hotspot_id!);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Xem trên bản đồ</span>
              </button>
            </div>
          )}

          {/* Definition */}
          <section className="space-y-2">
            <h3 className="wiki-heading text-lg font-semibold text-[var(--ink)]">
              Định nghĩa
            </h3>
            <p className="text-[15px] leading-relaxed text-[var(--ink)]">
              {term.definition}
            </p>
          </section>

          {/* Context */}
          {term.context && (
            <section className="space-y-2">
              <h3 className="wiki-heading text-lg font-semibold text-[var(--ink)]">
                Ngữ cảnh &amp; Chức năng
              </h3>
              <p className="text-[15px] leading-relaxed text-[var(--ink)]">
                {term.context}
              </p>
            </section>
          )}

          {/* Practical Steps Checklist */}
          {term.steps.length > 0 && (
            <section className="space-y-3">
              <h3 className="wiki-heading text-lg font-semibold text-[var(--ink)]">
                Quy trình thực hành
              </h3>
              <ol className="space-y-2.5">
                {term.steps.map((step, idx) => {
                  const key = `${term.id}-${idx}`;
                  const checked = Boolean(completedSteps[key]);
                  return (
                    <li key={key}>
                      <label className="flex items-start gap-3 p-3 border border-[var(--rule)] bg-[var(--paper)] cursor-pointer hover:border-[var(--accent)] transition-colors">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleStep(term.id, idx)}
                          className="mt-1 h-4 w-4 accent-[var(--accent)] cursor-pointer shrink-0"
                        />
                        <span
                          className={`text-sm leading-relaxed ${
                            checked ? 'line-through text-[var(--ink-muted)]' : 'text-[var(--ink)]'
                          }`}
                        >
                          <strong className="font-mono tabular-nums mr-1.5 text-[var(--accent)]">
                            {idx + 1}.
                          </strong>
                          {step}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          {/* Related Terms */}
          {relatedTerms.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="wiki-heading text-lg font-semibold text-[var(--ink)]">
                Xem thêm
              </h3>
              <div className="flex flex-wrap gap-2">
                {relatedTerms.map((rt) => (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => onSelectTerm(rt.id)}
                    className="px-3 py-1.5 text-xs border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    <span className="font-serif font-semibold">{rt.term_en}</span>
                    <span className="text-[var(--ink-muted)] ml-1.5">({rt.term_vi})</span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Footer Prev / Next */}
        <div className="flex items-center justify-between gap-2 px-5 py-3 border-t border-[var(--rule)] bg-[var(--paper)]">
          <button
            type="button"
            disabled={!prevTerm}
            onClick={() => prevTerm && onSelectTerm(prevTerm.id)}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[var(--ink)] hover:text-[var(--accent)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer truncate max-w-[46%]"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span className="truncate">{prevTerm ? `${prevTerm.id}. ${prevTerm.term_en}` : 'Đầu mục lục'}</span>
          </button>
          <button
            type="button"
            disabled={!nextTerm}
            onClick={() => nextTerm && onSelectTerm(nextTerm.id)}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[var(--ink)] hover:text-[var(--accent)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer truncate max-w-[46%]"
          >
            <span className="truncate">{nextTerm ? `${nextTerm.id}. ${nextTerm.term_en}` : 'Cuối mục lục'}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
