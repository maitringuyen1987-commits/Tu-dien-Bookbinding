import React, { useMemo, useRef, useState } from 'react';
import {
  Search,
  Bookmark,
  CheckCircle2,
  Copy,
  Check,
  Upload,
  Download,
  RefreshCw,
  LayoutGrid,
  List,
  Compass,
  X,
} from 'lucide-react';
import { QuickFilterKey, TermItem } from '../types/bookbinding';
import { QUICK_FILTERS, TERM_GROUPS } from '../lib/termEnrichment';
import { TermIllustration } from './TermIllustration';

interface DictionaryViewProps {
  terms: TermItem[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  quickFilter: QuickFilterKey;
  onQuickFilterChange: (f: QuickFilterKey) => void;
  selectedGroup: number | null;
  onSelectGroup: (g: number | null) => void;
  bookmarks: number[];
  learned: number[];
  onToggleBookmark: (id: number) => void;
  onToggleLearned: (id: number) => void;
  onOpenTerm: (id: number) => void;
  onShowOnAnatomy: (hotspotId: string) => void;
  onImportFile: (file: File) => void;
  onReloadSource: () => void;
  onExportJson: () => void;
  dataNotice: string | null;
}

export const DictionaryView: React.FC<DictionaryViewProps> = ({
  terms,
  searchQuery,
  onSearchChange,
  quickFilter,
  onQuickFilterChange,
  selectedGroup,
  onSelectGroup,
  bookmarks,
  learned,
  onToggleBookmark,
  onToggleLearned,
  onOpenTerm,
  onShowOnAnatomy,
  onImportFile,
  onReloadSource,
  onExportJson,
  dataNotice,
}) => {
  const [layoutMode, setLayoutMode] = useState<'grid' | 'wiki'>('grid');
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredTerms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return terms.filter((term) => {
      if (selectedGroup !== null && term.group !== selectedGroup) return false;
      if (quickFilter === 'bookmarked' && !bookmarks.includes(term.id)) return false;
      if (quickFilter === 'learned' && !learned.includes(term.id)) return false;
      if (
        quickFilter !== 'all' &&
        quickFilter !== 'bookmarked' &&
        quickFilter !== 'learned' &&
        !term.quickTags.includes(quickFilter)
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        String(term.id),
        term.term_en,
        term.term_vi,
        term.definition,
        term.context,
        term.groupTitle,
        term.aliases.join(' '),
        term.steps.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [terms, searchQuery, quickFilter, selectedGroup, bookmarks, learned]);

  const activeGroupMeta =
    selectedGroup !== null ? TERM_GROUPS.find((g) => g.id === selectedGroup) : null;

  const handleCopyPrompt = async (e: React.MouseEvent, term: TermItem) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(term.image_spec);
      setCopiedId(term.id);
      setTimeout(() => setCopiedId((curr) => (curr === term.id ? null : curr)), 1800);
    } catch {
      onOpenTerm(term.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Wikipedia-style Lead Article Header */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--rule)] pb-3">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl sm:text-[2.25rem] font-semibold tracking-tight text-[var(--ink)] leading-tight">
              {activeGroupMeta
                ? `${activeGroupMeta.code}: ${activeGroupMeta.titleVi}`
                : 'Đóng sách & Phục chế sách'}
            </h1>
            <p className="text-xs sm:text-[13px] text-[var(--ink-muted)] font-sans tabular-nums">
              {activeGroupMeta
                ? `${activeGroupMeta.titleEn} · ${filteredTerms.length} mục`
                : `Từ điển bách khoa xưởng đóng sách · ${terms.length} thuật ngữ · 12 nhóm chính & phần bổ sung`}
            </p>
          </div>

          {/* Data Import / Export Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import .md/.json</span>
            </button>
            <button
              type="button"
              onClick={onReloadSource}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Nạp lại .md</span>
            </button>
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        <p className="text-[15px] leading-relaxed text-[var(--ink)] max-w-3xl">
          {activeGroupMeta
            ? activeGroupMeta.description
            : 'Tài liệu tra cứu song ngữ Anh–Việt biên soạn theo cấu trúc bách khoa, bao gồm giải phẫu sách, kỹ thuật khâu gáy, định hình bìa, vật liệu & keo hoàn nguyên, bệnh học sách và các tiêu chuẩn bảo tồn quốc tế. Mọi mục đều có sơ đồ kỹ thuật SVG dự phòng và hỗ trợ gắn ảnh thực tế.'}
        </p>

        {dataNotice && (
          <div className="px-3.5 py-2 text-xs border border-[var(--rule)] bg-[var(--accent-soft)] text-[var(--accent)]">
            {dataNotice}
          </div>
        )}
      </header>

      {/* Search & Filter Toolbar */}
      <div className="space-y-3 bg-[var(--surface)] border border-[var(--rule)] p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm theo tên Anh/Việt, định nghĩa, dụng cụ, keo dán, bệnh học..."
              className="w-full pl-9 pr-8 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 p-1 bg-[var(--surface-subtle)] border border-[var(--rule)] shrink-0 self-start">
            <button
              type="button"
              onClick={() => setLayoutMode('grid')}
              aria-label="Xem dạng lưới minh họa"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                layoutMode === 'grid'
                  ? 'bg-[var(--surface)] text-[var(--accent)] border border-[var(--rule)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)] border border-transparent'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Lưới</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('wiki')}
              aria-label="Xem dạng mục lục Wikipedia"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                layoutMode === 'wiki'
                  ? 'bg-[var(--surface)] text-[var(--accent)] border border-[var(--rule)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)] border border-transparent'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Danh mục</span>
            </button>
          </div>
        </div>

        {/* Quick Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_FILTERS.map((f) => {
            const active = quickFilter === f.key;
            const dynamicCount =
              f.key === 'bookmarked'
                ? bookmarks.length
                : f.key === 'learned'
                  ? learned.length
                  : f.key === 'all'
                    ? terms.length
                    : null;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => onQuickFilterChange(f.key)}
                className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[#fcfbf8]'
                    : 'border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink-muted)]'
                }`}
              >
                {f.key === 'all' ? `Tất cả (${terms.length})` : f.label}
                {dynamicCount !== null && f.key !== 'all' && (
                  <span className="ml-1 font-mono tabular-nums opacity-85">
                    ({dynamicCount})
                  </span>
                )}
              </button>
            );
          })}

          {selectedGroup !== null && (
            <button
              type="button"
              onClick={() => onSelectGroup(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[var(--accent)] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              <X className="w-3 h-3" />
              <span>Bỏ lọc {TERM_GROUPS.find((g) => g.id === selectedGroup)?.code}</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] tabular-nums">
        <span>
          Hiển thị <strong className="text-[var(--ink)]">{filteredTerms.length}</strong> / {terms.length} thuật ngữ
        </span>
        {(searchQuery || quickFilter !== 'all' || selectedGroup !== null) && (
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onQuickFilterChange('all');
              onSelectGroup(null);
            }}
            className="text-[var(--accent)] hover:underline underline-offset-4 cursor-pointer"
          >
            Xóa mọi bộ lọc
          </button>
        )}
      </div>

      {/* Empty State */}
      {filteredTerms.length === 0 ? (
        <div className="border border-[var(--rule)] bg-[var(--surface)] p-10 text-center space-y-2">
          <p className="font-serif text-lg text-[var(--ink)]">
            Không tìm thấy thuật ngữ phù hợp
          </p>
          <p className="text-sm text-[var(--ink-muted)]">
            Thử rút ngắn từ khóa hoặc chuyển bộ lọc về &ldquo;Tất cả&rdquo;.
          </p>
        </div>
      ) : layoutMode === 'grid' ? (
        /* Editorial Workshop Card Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredTerms.map((term) => {
            const isBookmarked = bookmarks.includes(term.id);
            const isLearned = learned.includes(term.id);
            const groupMeta = TERM_GROUPS.find((g) => g.id === term.group);
            return (
              <article
                key={term.id}
                onClick={() => onOpenTerm(term.id)}
                className="group flex flex-col border border-[var(--rule)] bg-[var(--surface)] hover:border-[var(--accent)] transition-colors cursor-pointer"
              >
                <TermIllustration term={term} />
                <div className="flex-1 flex flex-col p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)] font-mono tabular-nums">
                    <span className="truncate">
                      #{String(term.id).padStart(2, '0')} · {groupMeta?.code ?? `Nhóm ${term.group}`}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(term.id)}
                        aria-label={`Bookmark ${term.term_en}`}
                        className={`p-1 transition-colors cursor-pointer ${
                          isBookmarked ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleLearned(term.id)}
                        aria-label={`Đánh dấu đã học ${term.term_en}`}
                        className={`p-1 transition-colors cursor-pointer ${
                          isLearned ? 'text-[#2f6f44] dark:text-[#7bc491]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <h2 className="font-serif text-lg font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                      {term.term_en}
                    </h2>
                    <p className="text-xs font-medium text-[var(--bronze)]">
                      {term.term_vi}
                    </p>
                  </div>

                  <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--ink-muted)] line-clamp-3 flex-1">
                    {term.definition}
                  </p>

                  <div className="pt-2.5 mt-auto border-t border-[var(--rule)] flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={(e) => handleCopyPrompt(e, term)}
                      className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedId === term.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                          <span className="text-[var(--accent)]">Đã copy prompt</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Prompt ảnh</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {term.anatomy_hotspot_id && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onShowOnAnatomy(term.anatomy_hotspot_id!);
                          }}
                          title="Xem vị trí trên bản đồ giải phẫu"
                          aria-label={`Xem ${term.term_en} trên bản đồ giải phẫu`}
                          className="text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                        >
                          <Compass className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {term.steps.length > 0 && (
                        <span className="font-mono tabular-nums text-[11px] text-[var(--ink-muted)]">
                          {term.steps.length} bước
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* Wikipedia-style Structured Directory List */
        <div className="border border-[var(--rule)] bg-[var(--surface)] divide-y divide-[var(--rule)]">
          {filteredTerms.map((term) => {
            const isBookmarked = bookmarks.includes(term.id);
            const isLearned = learned.includes(term.id);
            const groupMeta = TERM_GROUPS.find((g) => g.id === term.group);
            return (
              <article
                key={term.id}
                onClick={() => onOpenTerm(term.id)}
                className="flex flex-col sm:flex-row gap-4 p-4 hover:bg-[var(--paper)] transition-colors cursor-pointer"
              >
                <div className="w-full sm:w-36 shrink-0">
                  <TermIllustration term={term} compact showPlateLabel={false} />
                </div>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)] mr-2">
                        {String(term.id).padStart(2, '0')}.
                      </span>
                      <h2 className="inline font-serif text-lg font-semibold text-[var(--ink)]">
                        {term.term_en}
                      </h2>
                      <span className="ml-2 text-sm font-serif italic text-[var(--accent)]">
                        — {term.term_vi}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(term.id)}
                        aria-label={`Bookmark ${term.term_en}`}
                        className={`p-1 cursor-pointer ${isBookmarked ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'}`}
                      >
                        <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleLearned(term.id)}
                        aria-label={`Đánh dấu đã học ${term.term_en}`}
                        className={`p-1 cursor-pointer ${isLearned ? 'text-[#2f6f44] dark:text-[#7bc491]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'}`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--ink)] leading-relaxed">
                    {term.definition}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ink-muted)]">
                    <span>{groupMeta?.code}: {groupMeta?.shortTitle}</span>
                    {term.steps.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Có {term.steps.length} bước thực hành</span>
                      </>
                    )}
                    {term.anatomy_hotspot_id && (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onShowOnAnatomy(term.anatomy_hotspot_id!);
                          }}
                          className="text-[var(--accent)] hover:underline underline-offset-4 cursor-pointer"
                        >
                          Xem trên sơ đồ giải phẫu
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
