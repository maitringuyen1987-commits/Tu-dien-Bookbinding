import React, { useEffect, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, ArrowUpRight, Compass } from 'lucide-react';
import { AnatomyHotspot, TermItem } from '../types/bookbinding';
import { ANATOMY_HOTSPOTS } from '../lib/termEnrichment';

interface BookAnatomyMapProps {
  terms: TermItem[];
  highlightedHotspotId?: string | null;
  onSelectTerm: (termId: number) => void;
  onClearHighlight?: () => void;
  /** Optional quiz-mode override */
  quizMode?: {
    targetHotspotId: string;
    selectedHotspotId: string | null;
    revealed: boolean;
    onPickHotspot: (hotspotId: string) => void;
  };
}

const VIEWS: {
  id: AnatomyHotspot['view'];
  label: string;
  caption: string;
}[] = [
  {
    id: 'three_quarter',
    label: '1. Mặt cắt 3/4 & Bìa',
    caption: 'Minh họa các cạnh chính (Head, Foot, Fore-edge), phần bìa thừa Square, khối ruột sách và lớp bọc ngoài.',
  },
  {
    id: 'spine_cords',
    label: '2. Gáy & Gân khâu',
    caption: 'Cấu trúc gáy sách, dải đầu gáy Headband, gân nổi Raised Rib, sống gáy Backbone và vỏ bìa rời Case.',
  },
  {
    id: 'signatures_endpaper',
    label: '3. Tay sách & Tờ gác',
    caption: 'Mặt cắt mở phẳng thể hiện khớp gập Hinge, tờ gác Endpaper (paste-down & flyleaf) và lớp vải gạc Mull.',
  },
];

export const BookAnatomyMap: React.FC<BookAnatomyMapProps> = ({
  terms,
  highlightedHotspotId,
  onSelectTerm,
  onClearHighlight,
  quizMode,
}) => {
  const [activeView, setActiveView] = useState<AnatomyHotspot['view']>('three_quarter');
  const [selectedId, setSelectedId] = useState<string>(ANATOMY_HOTSPOTS[0].id);
  const [zoom, setZoom] = useState<number>(1);

  useEffect(() => {
    const targetId = quizMode ? quizMode.targetHotspotId : highlightedHotspotId;
    if (!targetId) return;
    const found = ANATOMY_HOTSPOTS.find((h) => h.id === targetId);
    if (found) {
      setActiveView(found.view);
      if (!quizMode) {
        setSelectedId(found.id);
      }
      setZoom(1);
    }
  }, [highlightedHotspotId, quizMode?.targetHotspotId]);

  const currentViewHotspots = ANATOMY_HOTSPOTS.filter((h) => h.view === activeView);
  const selectedHotspot =
    ANATOMY_HOTSPOTS.find((h) => h.id === selectedId) ?? currentViewHotspots[0];

  const primaryTerm = terms.find((t) => t.id === selectedHotspot.primaryTermId);
  const relatedTerms = selectedHotspot.relatedTermIds
    .map((id) => terms.find((t) => t.id === id))
    .filter((t): t is TermItem => Boolean(t));

  const currentViewMeta = VIEWS.find((v) => v.id === activeView) ?? VIEWS[0];

  const handleHotspotClick = (hotspot: AnatomyHotspot) => {
    if (quizMode) {
      quizMode.onPickHotspot(hotspot.id);
      return;
    }
    setSelectedId(hotspot.id);
    onClearHighlight?.();
  };

  return (
    <section aria-label="Bản đồ giải phẫu sách tương tác" className="space-y-5">
      {!quizMode && (
        <header className="space-y-2">
          <h1 className="wiki-heading text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
            Sơ đồ Giải phẫu Sách Tương tác
          </h1>
          <p className="text-sm sm:text-[15px] text-[var(--ink-muted)] max-w-3xl">
            Chọn góc nhìn kỹ thuật và nhấp vào từng điểm số để xem chú thích cấu trúc, liên kết trực tiếp đến mục tương ứng trong từ điển. Tổng cộng 16 bộ phận cốt lõi.
          </p>
        </header>
      )}

      {/* Toolbar: View Switcher + Zoom */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--rule)]">
        {!quizMode ? (
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[var(--surface-subtle)] border border-[var(--rule)]">
            {VIEWS.map((view) => {
              const isActive = activeView === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => {
                    setActiveView(view.id);
                    const first = ANATOMY_HOTSPOTS.find((h) => h.view === view.id);
                    if (first) setSelectedId(first.id);
                  }}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--surface)] text-[var(--accent)] border border-[var(--rule)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)] border border-transparent'
                  }`}
                >
                  {view.label}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
            <Compass className="w-4 h-4 text-[var(--accent)]" />
            <span>Nhấp trực tiếp vào chốt số trên sơ đồ ({currentViewMeta.label})</span>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
            aria-label="Thu nhỏ sơ đồ"
            className="p-2 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="w-12 text-center text-xs font-mono tabular-nums text-[var(--ink-muted)]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
            aria-label="Phóng to sơ đồ"
            className="p-2 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Đặt lại tỉ lệ"
            className="p-2 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Split Layout: SVG Plate + Inspector */}
      <div className={`grid gap-6 ${quizMode ? 'grid-cols-1' : 'lg:grid-cols-12 items-start'}`}>
        <div className={`${quizMode ? '' : 'lg:col-span-8'} space-y-2.5`}>
          <div className="border border-[var(--rule)] diagram-canvas overflow-auto">
            <div
              className="origin-center transition-transform duration-150 ease-out min-w-[580px]"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
            >
              <svg
                viewBox="0 0 740 420"
                className="w-full h-auto block"
                role="img"
                aria-label={currentViewMeta.label}
              >
                <defs>
                  <pattern
                    id="map-mull-weave"
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 6 0 L 0 0 0 6"
                      fill="none"
                      stroke="var(--bronze)"
                      strokeWidth="0.8"
                      strokeOpacity="0.65"
                    />
                  </pattern>
                </defs>
                {/* Plate Border */}
                <rect x="14" y="14" width="712" height="392" fill="none" stroke="var(--rule)" strokeWidth="1" />

                {/* Corner Engraving Marks */}
                <text x="26" y="34" fontSize="10" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
                  {currentViewMeta.label.toUpperCase()}
                </text>
                <text x="714" y="34" fontSize="10" textAnchor="end" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
                  TỈ LỆ MINH HỌA · SVG
                </text>

                {/* View-specific Technical Drawings */}
                {activeView === 'three_quarter' && (
                  <g>
                    {/* Back cover board extending slightly (Square) */}
                    <polygon
                      points="210,126 392,76 534,158 534,338 342,382 210,296"
                      fill="var(--surface-subtle)"
                      stroke="var(--ink)"
                      strokeWidth="1.4"
                    />
                    {/* Bookblock edges: Head */}
                    <polygon
                      points="222,126 392,84 510,152 340,198"
                      fill="var(--paper)"
                      stroke="var(--ink)"
                      strokeWidth="1.1"
                    />
                    {/* Head edge fine page lines */}
                    {[0.2, 0.4, 0.6, 0.8].map((t) => (
                      <line
                        key={t}
                        x1={222 + (392 - 222) * t}
                        y1={126 + (84 - 126) * t}
                        x2={340 + (510 - 340) * t}
                        y2={198 + (152 - 198) * t}
                        stroke="var(--ink-muted)"
                        strokeWidth="0.55"
                        strokeOpacity="0.45"
                      />
                    ))}
                    {/* Bookblock edges: Fore-edge */}
                    <polygon
                      points="340,198 510,152 510,320 340,368"
                      fill="var(--surface)"
                      stroke="var(--ink)"
                      strokeWidth="1.2"
                    />
                    {[0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84].map((t) => (
                      <line
                        key={t}
                        x1={340 + (510 - 340) * t}
                        y1={198 + (152 - 198) * t}
                        x2={340 + (510 - 340) * t}
                        y2={368 + (320 - 368) * t}
                        stroke="var(--ink-muted)"
                        strokeWidth="0.55"
                        strokeOpacity="0.42"
                      />
                    ))}
                    {/* Front Cover Board */}
                    <polygon
                      points="200,136 370,190 370,378 200,316"
                      fill="var(--accent)"
                      fillOpacity="0.14"
                      stroke="var(--ink)"
                      strokeWidth="1.6"
                    />
                    {/* Sidings inlaid paper panel on front board */}
                    <polygon
                      points="244,174 352,208 352,354 244,316"
                      fill="var(--bronze)"
                      fillOpacity="0.16"
                      stroke="var(--bronze)"
                      strokeWidth="1"
                    />
                    {/* Decorative rule lines inside sidings */}
                    <polygon
                      points="254,186 342,214 342,340 254,310"
                      fill="none"
                      stroke="var(--ink-muted)"
                      strokeWidth="0.6"
                      strokeDasharray="3 2"
                    />
                    {/* Spine cloth strip */}
                    <path
                      d="M 200 136 C 184 148, 184 302, 200 316 L 236 330 L 236 148 Z"
                      fill="var(--accent)"
                      fillOpacity="0.34"
                      stroke="var(--ink)"
                      strokeWidth="1.4"
                    />
                    {/* Corner tips */}
                    <polygon points="348,183 370,190 370,214" fill="var(--accent)" fillOpacity="0.3" stroke="var(--ink)" strokeWidth="0.85" />
                    <polygon points="348,370 370,378 370,352" fill="var(--accent)" fillOpacity="0.3" stroke="var(--ink)" strokeWidth="0.85" />
                    {/* Highlight square lip explicitly */}
                    <line x1="510" y1="320" x2="534" y2="338" stroke="var(--accent)" strokeWidth="1.8" />
                  </g>
                )}

                {activeView === 'spine_cords' && (
                  <g>
                    {/* Back cover & front cover wings (Case) */}
                    <rect x="218" y="88" width="68" height="270" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1.4" />
                    <rect x="434" y="88" width="68" height="270" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1.4" />
                    {/* Hinge grooves */}
                    <rect x="286" y="88" width="12" height="270" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.1" />
                    <rect x="422" y="88" width="12" height="270" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.1" />
                    {/* Central Spine */}
                    <rect x="298" y="84" width="124" height="278" rx="4" fill="var(--accent)" fillOpacity="0.16" stroke="var(--ink)" strokeWidth="1.6" />
                    {/* Headband & Footband */}
                    <rect x="304" y="92" width="112" height="16" rx="4" fill="var(--bronze)" fillOpacity="0.45" stroke="var(--ink)" strokeWidth="1.1" />
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                      <line key={`hb-${i}`} x1={310 + i * 10} y1="92" x2={316 + i * 10} y2="108" stroke="var(--accent)" strokeWidth="2.4" />
                    ))}
                    <rect x="304" y="338" width="112" height="16" rx="4" fill="var(--bronze)" fillOpacity="0.45" stroke="var(--ink)" strokeWidth="1.1" />
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                      <line key={`fb-${i}`} x1={310 + i * 10} y1="338" x2={316 + i * 10} y2="354" stroke="var(--accent)" strokeWidth="2.4" />
                    ))}
                    {/* 4 Raised Ribs / Cords */}
                    {[142, 186, 232, 278].map((y) => (
                      <g key={y}>
                        <rect x="292" y={y - 6} width="136" height="12" rx="5" fill="var(--bronze)" fillOpacity="0.38" stroke="var(--ink)" strokeWidth="1.2" />
                        <line x1="298" y1={y} x2="422" y2={y} stroke="var(--accent)" strokeWidth="0.95" strokeDasharray="4 3" />
                      </g>
                    ))}
                    {/* Backbone sewing chain cut-away window */}
                    <rect x="330" y="298" width="60" height="32" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1" strokeDasharray="3 2" />
                    <path d="M 338 314 C 348 304, 352 324, 360 314 C 368 304, 372 324, 382 314" fill="none" stroke="var(--accent)" strokeWidth="1.8" />
                    <text x="360" y="216" fontSize="9.5" textAnchor="middle" fill="var(--ink)" fontFamily="var(--font-serif)" fontWeight="600">
                      SPINE PANEL
                    </text>
                  </g>
                )}

                {activeView === 'signatures_endpaper' && (
                  <g>
                    {/* Open book boards cross section */}
                    <rect x="176" y="220" width="144" height="22" rx="2" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1.4" />
                    <rect x="420" y="220" width="144" height="22" rx="2" fill="var(--surface-subtle)" stroke="var(--ink)" strokeWidth="1.4" />
                    {/* Outer spine arch */}
                    <path d="M 320 242 Q 370 284 420 242" fill="none" stroke="var(--ink)" strokeWidth="2.8" />
                    {/* Mull / Super gauze lining weave strip */}
                    <path d="M 272 214 L 326 214 Q 370 250 414 214 L 468 214 L 468 224 L 414 224 Q 370 260 326 224 L 272 224 Z" fill="url(#map-mull-weave)" stroke="var(--bronze)" strokeWidth="1" />
                    {/* Stacked Signatures arc */}
                    {[0, 1, 2, 3, 4].map((i) => {
                      const spread = i * 9;
                      return (
                        <path
                          key={i}
                          d={`M ${206 + spread} ${194 - i * 16} C ${276 + spread} ${164 - i * 14}, ${336} ${198 - i * 12}, 370 ${228 - i * 12} C 404 ${198 - i * 12}, ${464 - spread} ${164 - i * 14}, ${534 - spread} ${194 - i * 16}`}
                          fill="none"
                          stroke="var(--ink)"
                          strokeWidth="1.15"
                          strokeOpacity={0.85 - i * 0.1}
                        />
                      );
                    })}
                    {/* Endpaper Paste-down & Flyleaf highlighted in crimson */}
                    <path
                      d="M 188 214 L 318 214 L 324 224 L 328 206 C 304 186, 260 172, 200 184"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 552 214 L 422 214 L 416 224 L 412 206 C 436 186, 480 172, 540 184"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    {/* Hinge joint indicator circles */}
                    <circle cx="325" cy="212" r="14" fill="var(--accent)" fillOpacity="0.1" stroke="var(--accent)" strokeWidth="1" strokeDasharray="3 2" />
                    <circle cx="415" cy="212" r="14" fill="var(--accent)" fillOpacity="0.1" stroke="var(--accent)" strokeWidth="1" strokeDasharray="3 2" />
                    {/* Labels inside cross section */}
                    <text x="370" y="102" fontSize="10" textAnchor="middle" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
                      CÁC TAY SÁCH MỞ PHẲNG (SIGNATURES)
                    </text>
                    <text x="370" y="302" fontSize="9.5" textAnchor="middle" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
                      MẶT CẮT NGANG KHỚP BẢN LỀ &amp; VẢI GẠC MULL
                    </text>
                  </g>
                )}

                {/* Callout lines & Interactive Hotspots */}
                {currentViewHotspots.map((hotspot) => {
                  const isSelected = !quizMode && selectedId === hotspot.id;
                  const isQuizPicked = quizMode && quizMode.selectedHotspotId === hotspot.id;
                  const isQuizCorrect = quizMode && quizMode.revealed && quizMode.targetHotspotId === hotspot.id;
                  const isQuizWrong = quizMode && quizMode.revealed && isQuizPicked && quizMode.targetHotspotId !== hotspot.id;

                  const pinFill = isQuizCorrect
                    ? '#2f6f44'
                    : isQuizWrong
                      ? '#b42318'
                      : isSelected || isQuizPicked
                        ? 'var(--accent)'
                        : 'var(--surface)';
                  const pinText =
                    isSelected || isQuizPicked || isQuizCorrect || isQuizWrong
                      ? '#fcfbf8'
                      : 'var(--ink)';
                  const lineStroke = isQuizCorrect
                    ? '#2f6f44'
                    : isQuizWrong
                      ? '#b42318'
                      : isSelected || isQuizPicked
                        ? 'var(--accent)'
                        : 'var(--ink-muted)';

                  return (
                    <g
                      key={hotspot.id}
                      onClick={() => handleHotspotClick(hotspot)}
                      className="cursor-pointer group"
                      role="button"
                      tabIndex={0}
                      aria-label={quizMode ? `Chọn chốt số ${hotspot.pinNumber}` : `${hotspot.label_en} (${hotspot.label_vi})`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleHotspotClick(hotspot);
                        }
                      }}
                    >
                      {/* Callout connector */}
                      <polyline
                        points={`${hotspot.x},${hotspot.y} ${hotspot.labelX + (hotspot.align === 'right' ? 8 : -8)},${hotspot.labelY} ${hotspot.labelX},${hotspot.labelY}`}
                        fill="none"
                        stroke={lineStroke}
                        strokeWidth={isSelected || isQuizPicked ? '1.8' : '1'}
                        strokeOpacity={isSelected || isQuizPicked ? '1' : '0.75'}
                      />
                      {/* Target pin dot */}
                      <circle
                        cx={hotspot.x}
                        cy={hotspot.y}
                        r={isSelected || isQuizPicked || isQuizCorrect ? 13 : 11}
                        fill={pinFill}
                        stroke={lineStroke}
                        strokeWidth={isSelected || isQuizPicked ? '2' : '1.4'}
                      />
                      <text
                        x={hotspot.x}
                        y={hotspot.y + 3.5}
                        fontSize="10"
                        fontWeight="600"
                        textAnchor="middle"
                        fill={pinText}
                        fontFamily="var(--font-mono)"
                      >
                        {hotspot.pinNumber}
                      </text>

                      {/* Label text (hidden during quiz before reveal) */}
                      {(!quizMode || quizMode.revealed) && (
                        <g>
                          <text
                            x={hotspot.labelX}
                            y={hotspot.labelY - 2}
                            fontSize="11.5"
                            fontWeight={isSelected ? '700' : '600'}
                            textAnchor={hotspot.align === 'right' ? 'end' : 'start'}
                            fill={isSelected ? 'var(--accent)' : 'var(--ink)'}
                            fontFamily="var(--font-serif)"
                          >
                            {hotspot.label_en}
                          </text>
                          <text
                            x={hotspot.labelX}
                            y={hotspot.labelY + 12}
                            fontSize="9.5"
                            textAnchor={hotspot.align === 'right' ? 'end' : 'start'}
                            fill="var(--ink-muted)"
                            fontFamily="var(--font-sans)"
                          >
                            {hotspot.label_vi}
                          </text>
                        </g>
                      )}
                      {quizMode && !quizMode.revealed && (
                        <text
                          x={hotspot.labelX}
                          y={hotspot.labelY + 3}
                          fontSize="10"
                          textAnchor={hotspot.align === 'right' ? 'end' : 'start'}
                          fill="var(--ink-muted)"
                          fontFamily="var(--font-mono)"
                        >
                          Vị trí #{hotspot.pinNumber}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
          <p className="text-xs italic font-serif text-[var(--ink-muted)]">
            {currentViewMeta.caption}
          </p>
        </div>

        {/* Side Summary Panel (hidden in quiz mode) */}
        {!quizMode && (
          <aside className="lg:col-span-4 border border-[var(--rule)] bg-[var(--surface)] p-5 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-mono tabular-nums text-[var(--ink-muted)] flex items-center gap-2">
                <span>Chốt #{selectedHotspot.pinNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{currentViewMeta.label.replace(/^\d+\.\s*/, '')}</span>
              </div>
              <h2 className="text-xl font-serif font-semibold text-[var(--ink)]">
                {selectedHotspot.label_en}
              </h2>
              <p className="text-sm font-medium text-[var(--accent)]">
                {selectedHotspot.label_vi}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[var(--ink)]">
              {selectedHotspot.summary}
            </p>

            {primaryTerm && (
              <div className="pt-3 border-t border-[var(--rule)] space-y-3">
                <div className="text-xs text-[var(--ink-muted)]">
                  Mục tương ứng trong từ điển:{' '}
                  <span className="font-medium text-[var(--ink)]">
                    #{primaryTerm.id} {primaryTerm.term_en}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTerm(primaryTerm.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[var(--accent)] text-[#fcfbf8] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
                >
                  <span>Mở trong từ điển</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {relatedTerms.length > 0 && (
              <div className="pt-3 border-t border-[var(--rule)] space-y-2">
                <div className="text-xs text-[var(--ink-muted)]">Thuật ngữ liên quan</div>
                <div className="flex flex-wrap gap-1.5">
                  {relatedTerms.map((rt) => (
                    <button
                      key={rt.id}
                      type="button"
                      onClick={() => onSelectTerm(rt.id)}
                      className="px-2.5 py-1 text-xs border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                    >
                      {rt.term_en}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Directory of all 16 hotspots */}
            <div className="pt-3 border-t border-[var(--rule)] space-y-2">
              <div className="text-xs text-[var(--ink-muted)]">Nhảy nhanh 16 bộ phận</div>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                {ANATOMY_HOTSPOTS.map((hs) => {
                  const isCurr = hs.id === selectedHotspot.id;
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => {
                        setActiveView(hs.view);
                        setSelectedId(hs.id);
                      }}
                      className={`text-left text-xs py-1 px-1.5 truncate transition-colors cursor-pointer ${
                        isCurr
                          ? 'text-[var(--accent)] font-semibold bg-[var(--accent-soft)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                      }`}
                    >
                      <span className="font-mono tabular-nums mr-1">{hs.pinNumber}.</span>
                      {hs.label_en}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        )}
      </div>
    </section>
  );
};
