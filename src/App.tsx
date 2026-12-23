import React, { useEffect, useMemo, useState } from 'react';
import { Sun, Moon, Menu, X, RotateCcw } from 'lucide-react';
import {
  AppSection,
  PersistedState,
  QuickFilterKey,
  QuizHistoryEntry,
  TermItem,
} from './types/bookbinding';
import {
  DEFAULT_GLOSSARY_MARKDOWN,
  SOURCE_MARKDOWN_URL,
} from './data/defaultMarkdown';
import {
  normalizeImportedJson,
  parseGlossaryMarkdown,
} from './lib/markdownParser';
import { TERM_GROUPS } from './lib/termEnrichment';
import { DictionaryView } from './components/DictionaryView';
import { BookAnatomyMap } from './components/BookAnatomyMap';
import { WorkflowExplorer } from './components/WorkflowExplorer';
import { QuizStudio } from './components/QuizStudio';
import { TermDrawer } from './components/TermDrawer';

const STORAGE_KEY = 'bookbinding_handbook_state_v1';

const DEFAULT_PERSISTED: PersistedState = {
  bookmarks: [],
  learned: [],
  completedSteps: {},
  workflowChecked: {},
  customImages: {},
  highScore: 0,
  quizHistory: [],
  lastFilter: 'all',
  lastGroup: null,
  theme: 'light',
};

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      learned: Array.isArray(parsed.learned) ? parsed.learned : [],
      completedSteps: parsed.completedSteps ?? {},
      workflowChecked: parsed.workflowChecked ?? {},
      customImages: parsed.customImages ?? {},
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'dictionary', label: 'Từ điển' },
  { id: 'anatomy', label: 'Giải phẫu' },
  { id: 'workflows', label: 'Quy trình' },
  { id: 'quiz', label: 'Trắc nghiệm' },
];

export default function App() {
  const [persisted, setPersisted] = useState<PersistedState>(loadPersistedState);
  const [baseTerms, setBaseTerms] = useState<TermItem[]>(() =>
    parseGlossaryMarkdown(DEFAULT_GLOSSARY_MARKDOWN)
  );
  const [activeSection, setActiveSection] = useState<AppSection>('dictionary');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [openTermId, setOpenTermId] = useState<number | null>(null);
  const [highlightedHotspotId, setHighlightedHotspotId] = useState<string | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [dataNotice, setDataNotice] = useState<string | null>(null);

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (persisted.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [persisted.theme]);

  // Persist user progress in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors
    }
  }, [persisted]);

  // Fetch attached source markdown once silently to stay synced with workspace file
  useEffect(() => {
    let active = true;
    fetch(SOURCE_MARKDOWN_URL)
      .then((res) => (res.ok ? res.text() : null))
      .then((text) => {
        if (!active || !text) return;
        const parsed = parseGlossaryMarkdown(text);
        if (parsed.length > 0) setBaseTerms(parsed);
      })
      .catch(() => {
        // Silent fallback to bundled DEFAULT_GLOSSARY_MARKDOWN
      });
    return () => {
      active = false;
    };
  }, []);

  // Merge custom user-attached image URLs cleanly
  const terms = useMemo<TermItem[]>(
    () =>
      baseTerms.map((t) => ({
        ...t,
        imageUrl: persisted.customImages[t.id] ?? t.imageUrl,
      })),
    [baseTerms, persisted.customImages]
  );

  const openTerm = useMemo(
    () => (openTermId !== null ? terms.find((t) => t.id === openTermId) ?? null : null),
    [terms, openTermId]
  );

  const groupCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const t of terms) {
      counts[t.group] = (counts[t.group] ?? 0) + 1;
    }
    return counts;
  }, [terms]);

  const showNotice = (msg: string) => {
    setDataNotice(msg);
    setTimeout(() => {
      setDataNotice((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  const handleToggleTheme = () => {
    setPersisted((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleToggleBookmark = (id: number) => {
    setPersisted((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.includes(id)
        ? prev.bookmarks.filter((x) => x !== id)
        : [...prev.bookmarks, id],
    }));
  };

  const handleToggleLearned = (id: number) => {
    setPersisted((prev) => ({
      ...prev,
      learned: prev.learned.includes(id)
        ? prev.learned.filter((x) => x !== id)
        : [...prev.learned, id],
    }));
  };

  const handleToggleStep = (termId: number, stepIdx: number) => {
    const key = `${termId}-${stepIdx}`;
    setPersisted((prev) => ({
      ...prev,
      completedSteps: {
        ...prev.completedSteps,
        [key]: !prev.completedSteps[key],
      },
    }));
  };

  const handleToggleWorkflowStep = (key: string) => {
    setPersisted((prev) => ({
      ...prev,
      workflowChecked: {
        ...prev.workflowChecked,
        [key]: !prev.workflowChecked[key],
      },
    }));
  };

  const handleResetWorkflow = (workflowId: string) => {
    setPersisted((prev) => {
      const next = { ...prev.workflowChecked };
      for (const k of Object.keys(next)) {
        if (k.startsWith(`${workflowId}:`)) delete next[k];
      }
      return { ...prev, workflowChecked: next };
    });
  };

  const handleUpdateImageUrl = (termId: number, url: string | null) => {
    setPersisted((prev) => {
      const nextImages = { ...prev.customImages };
      if (url) nextImages[termId] = url;
      else delete nextImages[termId];
      return { ...prev, customImages: nextImages };
    });
  };

  const handleFinishQuiz = (entry: QuizHistoryEntry) => {
    setPersisted((prev) => ({
      ...prev,
      highScore: Math.max(prev.highScore, entry.score),
      quizHistory: [entry, ...prev.quizHistory].slice(0, 20),
    }));
  };

  const handleQuickFilterChange = (filter: QuickFilterKey) => {
    setPersisted((prev) => ({ ...prev, lastFilter: filter }));
  };

  const handleSelectGroup = (group: number | null) => {
    setPersisted((prev) => ({ ...prev, lastGroup: group }));
    setActiveSection('dictionary');
    setMobileTocOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShowOnAnatomy = (hotspotId: string) => {
    setHighlightedHotspotId(hotspotId);
    setActiveSection('anatomy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      if (file.name.toLowerCase().endsWith('.json')) {
        const parsedJson = JSON.parse(text);
        const normalized = normalizeImportedJson(parsedJson);
        setBaseTerms(normalized);
        showNotice(`Đã nhập thành công ${normalized.length} thuật ngữ từ "${file.name}".`);
      } else {
        const parsedMd = parseGlossaryMarkdown(text);
        if (parsedMd.length === 0) {
          throw new Error('Không tìm thấy tiêu đề mục "#### 1. ..." hợp lệ trong file Markdown.');
        }
        setBaseTerms(parsedMd);
        showNotice(`Đã phân tích và nạp ${parsedMd.length} thuật ngữ từ "${file.name}".`);
      }
    } catch (err) {
      showNotice(
        `Không thể nhập file: ${err instanceof Error ? err.message : 'Định dạng không hợp lệ'}`
      );
    }
  };

  const handleReloadSource = async () => {
    try {
      const res = await fetch(SOURCE_MARKDOWN_URL, { cache: 'no-store' });
      const text = res.ok ? await res.text() : DEFAULT_GLOSSARY_MARKDOWN;
      const parsed = parseGlossaryMarkdown(text);
      setBaseTerms(parsed);
      showNotice(`Đã nạp lại ${parsed.length} thuật ngữ từ file gốc tu_dien_phuc_che_sach_full.md.`);
    } catch {
      const parsed = parseGlossaryMarkdown(DEFAULT_GLOSSARY_MARKDOWN);
      setBaseTerms(parsed);
      showNotice(`Đã nạp lại ${parsed.length} thuật ngữ từ bản sao lưu gốc.`);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(terms, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tu_dien_dong_sach.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showNotice(`Đã xuất ${terms.length} thuật ngữ sang file JSON.`);
  };

  const handleResetAllLocalData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setPersisted((prev) => ({
      ...DEFAULT_PERSISTED,
      theme: prev.theme,
    }));
    setSearchQuery('');
    setConfirmReset(false);
    showNotice('Đã đặt lại toàn bộ bookmark, tiến độ học và lịch sử trắc nghiệm.');
  };

  const renderSidebarContent = () => (
    <div className="space-y-6">
      {/* Main Table of Contents */}
      <nav aria-label="Mục lục 12 nhóm thuật ngữ" className="space-y-2">
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-1.5">
          <h2 className="font-serif text-sm font-semibold text-[var(--ink)]">
            Mục lục
          </h2>
          {persisted.lastGroup !== null && (
            <button
              type="button"
              onClick={() => handleSelectGroup(null)}
              className="text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
            >
              Xem hết
            </button>
          )}
        </div>

        <ul className="space-y-0.5 text-[13px]">
          <li>
            <button
              type="button"
              onClick={() => handleSelectGroup(null)}
              className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 text-left transition-colors cursor-pointer ${
                activeSection === 'dictionary' && persisted.lastGroup === null
                  ? 'text-[var(--accent)] font-semibold bg-[var(--accent-soft)]'
                  : 'text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
              }`}
            >
              <span className="truncate">Tất cả thuật ngữ</span>
              <span className="font-mono tabular-nums text-[11px] text-[var(--ink-muted)] shrink-0">
                {terms.length}
              </span>
            </button>
          </li>

          {TERM_GROUPS.map((g) => {
            const count = groupCounts[g.id] ?? 0;
            const active =
              activeSection === 'dictionary' && persisted.lastGroup === g.id;
            return (
              <li key={g.id}>
                <button
                  type="button"
                  onClick={() => handleSelectGroup(g.id)}
                  className={`w-full flex items-baseline justify-between gap-2 px-2 py-1.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'text-[var(--accent)] font-semibold bg-[var(--accent-soft)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono tabular-nums text-[11px] mr-1.5 opacity-80">
                      {g.id <= 12 ? `${g.id}.` : '+'}
                    </span>
                    {g.shortTitle}
                  </span>
                  <span className="font-mono tabular-nums text-[11px] opacity-75 shrink-0">
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Study Progress Summary (Unboxed Wikipedia Sidebar style) */}
      <div className="pt-4 border-t border-[var(--rule)] space-y-2.5 text-xs">
        <h3 className="font-serif text-sm font-semibold text-[var(--ink)]">
          Tiến độ lưu cục bộ
        </h3>
        <dl className="space-y-1.5 font-mono tabular-nums text-[var(--ink-muted)]">
          <div className="flex items-center justify-between">
            <dt className="font-sans">Đã bookmark</dt>
            <dd className="text-[var(--ink)] font-medium">{persisted.bookmarks.length}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="font-sans">Đã học</dt>
            <dd className="text-[var(--ink)] font-medium">
              {persisted.learned.length}/{terms.length}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="font-sans">Kỷ lục trắc nghiệm</dt>
            <dd className="text-[var(--accent)] font-medium">{persisted.highScore}</dd>
          </div>
        </dl>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer pt-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Đặt lại dữ liệu cục bộ</span>
          </button>
        ) : (
          <div className="p-2.5 border border-[var(--rule)] bg-[var(--surface)] space-y-2">
            <p className="text-[11px] text-[var(--ink)]">
              Xóa bookmark, tiến độ và lịch sử bài làm?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleResetAllLocalData}
                className="px-2 py-1 text-[11px] bg-[var(--accent)] text-[#fcfbf8] cursor-pointer"
              >
                Xác nhận
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 text-[11px] border border-[var(--rule)] text-[var(--ink-muted)] cursor-pointer"
              >
                Hủy
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--ink)]">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--rule)] bg-[var(--surface)]/95 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileTocOpen((v) => !v)}
              aria-label="Mở mục lục"
              className="lg:hidden p-1.5 -ml-1.5 text-[var(--ink)] hover:text-[var(--accent)] cursor-pointer"
            >
              {mobileTocOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSection('dictionary');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Từ điển Đóng sách
            </button>
          </div>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`py-1 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[var(--accent)] text-[var(--accent)] font-semibold'
                      : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Light/Dark Theme Switch */}
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={
              persisted.theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {persisted.theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5" />
                <span>Sáng</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" />
                <span>Tối</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Primary Section Strip (below header, only on <md) */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden flex items-center gap-1 px-4 py-2 border-b border-[var(--rule)] bg-[var(--surface)] overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[var(--accent)] text-[#fcfbf8]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Mobile Mục Lục Drawer */}
      {mobileTocOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-black/45"
          onClick={() => setMobileTocOpen(false)}
        >
          <aside
            className="h-full w-72 max-w-[82vw] bg-[var(--paper)] border-r border-[var(--rule)] p-5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Wikipedia-style Two-Column Body */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-7 flex gap-8">
        {/* Left Sticky Mục lục Rail */}
        <aside className="hidden lg:block w-60 shrink-0">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
            {renderSidebarContent()}
          </div>
        </aside>

        {/* Primary Article / Workspace Column */}
        <main className="flex-1 min-w-0">
          {activeSection === 'dictionary' && (
            <DictionaryView
              terms={terms}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              quickFilter={persisted.lastFilter}
              onQuickFilterChange={handleQuickFilterChange}
              selectedGroup={persisted.lastGroup}
              onSelectGroup={handleSelectGroup}
              bookmarks={persisted.bookmarks}
              learned={persisted.learned}
              onToggleBookmark={handleToggleBookmark}
              onToggleLearned={handleToggleLearned}
              onOpenTerm={setOpenTermId}
              onShowOnAnatomy={handleShowOnAnatomy}
              onImportFile={handleImportFile}
              onReloadSource={handleReloadSource}
              onExportJson={handleExportJson}
              dataNotice={dataNotice}
            />
          )}

          {activeSection === 'anatomy' && (
            <BookAnatomyMap
              terms={terms}
              highlightedHotspotId={highlightedHotspotId}
              onSelectTerm={setOpenTermId}
              onClearHighlight={() => setHighlightedHotspotId(null)}
            />
          )}

          {activeSection === 'workflows' && (
            <WorkflowExplorer
              terms={terms}
              workflowChecked={persisted.workflowChecked}
              onToggleWorkflowStep={handleToggleWorkflowStep}
              onResetWorkflow={handleResetWorkflow}
              onOpenTerm={setOpenTermId}
            />
          )}

          {activeSection === 'quiz' && (
            <QuizStudio
              terms={terms}
              bookmarks={persisted.bookmarks}
              highScore={persisted.highScore}
              quizHistory={persisted.quizHistory}
              onFinishQuiz={handleFinishQuiz}
              onOpenTerm={setOpenTermId}
            />
          )}
        </main>
      </div>

      {/* Archival Footer */}
      <footer className="border-t border-[var(--rule)] bg-[var(--surface)] mt-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
          <span>
            Từ điển &amp; Sổ tay ngành Đóng sách · Nguồn dữ liệu từ <code className="font-mono">tu_dien_phuc_che_sach_full.md</code> ({terms.length} mục).
          </span>
          <span className="font-serif italic">
            Thiết kế tra cứu kiểu bách khoa · Hỗ trợ giao diện Sáng / Tối &amp; lưu cục bộ.
          </span>
        </div>
      </footer>

      {/* Detail Slide-Over Drawer */}
      <TermDrawer
        term={openTerm}
        allTerms={terms}
        isBookmarked={openTerm ? persisted.bookmarks.includes(openTerm.id) : false}
        isLearned={openTerm ? persisted.learned.includes(openTerm.id) : false}
        completedSteps={persisted.completedSteps}
        onClose={() => setOpenTermId(null)}
        onToggleBookmark={handleToggleBookmark}
        onToggleLearned={handleToggleLearned}
        onToggleStep={handleToggleStep}
        onSelectTerm={setOpenTermId}
        onShowOnAnatomy={handleShowOnAnatomy}
        onUpdateImageUrl={handleUpdateImageUrl}
      />
    </div>
  );
}
