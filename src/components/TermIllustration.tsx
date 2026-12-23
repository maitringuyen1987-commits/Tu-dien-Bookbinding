import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ZoomIn } from 'lucide-react';
import imagesManifestRaw from '../data/images_manifest.json';
import { TermItem } from '../types/bookbinding';
import { MinimalTermSvg } from './termIllustrations';

export interface ImageManifestEntry {
  id: number;
  group: string;
  term_en: string;
  term_vi: string;
  image_file: string;
  public_path: string;
  keywords: string[];
  alt_text: string;
}

const IMAGES_MANIFEST = imagesManifestRaw as ImageManifestEntry[];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[()[\],.;:/&–—-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Resolve a term's manifest entry in strict priority order:
 * 1) id  2) term_en  3) term_vi  4) keywords
 */
export function findManifestImageForTerm(
  term: Pick<TermItem, 'id' | 'term_en' | 'term_vi' | 'aliases'>
): ImageManifestEntry | null {
  // 1. Exact ID match
  const byId = IMAGES_MANIFEST.find((entry) => entry.id === term.id);
  if (byId) return byId;

  const normEn = normalizeText(term.term_en);
  const normVi = normalizeText(term.term_vi);

  // 2. Normalized English term match
  const byEn = IMAGES_MANIFEST.find((entry) => {
    const entryEn = normalizeText(entry.term_en);
    return entryEn === normEn || (normEn.length >= 4 && entryEn.includes(normEn));
  });
  if (byEn) return byEn;

  // 3. Normalized Vietnamese term match
  const byVi = IMAGES_MANIFEST.find((entry) => {
    const entryVi = normalizeText(entry.term_vi);
    return entryVi === normVi || (normVi.length >= 4 && entryVi.includes(normVi));
  });
  if (byVi) return byVi;

  // 4. Keywords match against term_en, term_vi, and aliases
  const searchPool = [
    term.term_en,
    term.term_vi,
    ...(term.aliases ?? []),
  ].map(normalizeText);

  const byKeyword = IMAGES_MANIFEST.find((entry) =>
    entry.keywords.some((kw) => {
      const nkw = normalizeText(kw);
      return nkw.length >= 3 && searchPool.some((text) => text.includes(nkw) || nkw.includes(text));
    })
  );

  return byKeyword ?? null;
}

interface TermIllustrationProps {
  term: TermItem;
  className?: string;
  compact?: boolean;
  showPlateLabel?: boolean;
}

export const TermIllustration: React.FC<TermIllustrationProps> = ({
  term,
  className = '',
  compact = false,
  showPlateLabel = true,
}) => {
  const manifestEntry = useMemo(() => findManifestImageForTerm(term), [term.id, term.term_en, term.term_vi, term.aliases]);

  // Build ordered candidate URLs: custom user URL first, then manifest public_path
  const candidates = useMemo(() => {
    const list: { src: string; alt: string; source: 'custom' | 'manifest' }[] = [];
    const customUrl = term.imageUrl?.trim();
    if (customUrl) {
      list.push({
        src: customUrl,
        alt: manifestEntry?.alt_text ?? `${term.term_en} – ${term.term_vi}`,
        source: 'custom',
      });
    }
    if (manifestEntry?.public_path && manifestEntry.public_path !== customUrl) {
      list.push({
        src: manifestEntry.public_path,
        alt: manifestEntry.alt_text || `${term.term_en} – ${term.term_vi}`,
        source: 'manifest',
      });
    }
    return list;
  }, [term.imageUrl, term.term_en, term.term_vi, manifestEntry]);

  const [candidateIdx, setCandidateIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setCandidateIdx(0);
    setLightboxOpen(false);
  }, [term.id, term.imageUrl, manifestEntry?.public_path]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey, true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey, true);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxOpen]);

  const activeCandidate = candidateIdx < candidates.length ? candidates[candidateIdx] : null;
  const showingImg = Boolean(activeCandidate);

  const handleImgError = () => {
    setCandidateIdx((prev) => prev + 1);
  };

  const handleOpenLightbox = (e: React.MouseEvent) => {
    if (!activeCandidate) return;
    e.stopPropagation();
    setLightboxOpen(true);
  };

  return (
    <>
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden border border-[var(--rule)] ${
          showingImg ? 'bg-white' : 'diagram-canvas'
        } ${className}`}
      >
        {activeCandidate ? (
          <button
            type="button"
            onClick={handleOpenLightbox}
            aria-label={`Phóng to minh họa ${term.term_en}`}
            className="group/img relative block h-full w-full cursor-zoom-in bg-white p-1 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
          >
            <img
              src={activeCandidate.src}
              alt={activeCandidate.alt}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={handleImgError}
              className="h-full w-full object-contain bg-white"
            />
            <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 border border-[var(--rule)] bg-white/95 px-2 py-1 text-[10px] font-medium text-[#1e1c1a] opacity-0 shadow-sm transition-opacity duration-150 group-hover/img:opacity-100">
              <ZoomIn className="h-3 w-3 text-[#9e2a2b]" />
              {!compact && <span>Phóng to</span>}
            </span>
          </button>
        ) : (
          <MinimalTermSvg term={term} />
        )}

        {showPlateLabel && !compact && (
          <div className="pointer-events-none absolute top-2 left-2.5 flex items-center gap-1.5 border border-[var(--rule)] bg-[var(--surface)]/92 px-1.5 py-0.5 text-[10px] font-mono tabular-nums text-[var(--ink-muted)]">
            <span>Hình {String(term.id).padStart(2, '0')}</span>
            <span aria-hidden="true">·</span>
            <span>
              {activeCandidate
                ? activeCandidate.source === 'custom'
                  ? 'Ảnh tùy chỉnh'
                  : 'Ảnh minh họa'
                : 'SVG kỹ thuật'}
            </span>
          </div>
        )}
      </div>

      {lightboxOpen && activeCandidate &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Phóng to: ${activeCandidate.alt}`}
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(false);
            }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/82 p-4 sm:p-8 backdrop-blur-[2px]"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border border-[var(--rule)] bg-[var(--surface)] editorial-shadow"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[var(--rule)] bg-[var(--paper)] px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <h3 className="truncate font-serif text-base font-semibold text-[var(--ink)] sm:text-lg">
                    {activeCandidate.alt}
                  </h3>
                  <p className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                    {activeCandidate.src}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Đóng ảnh phóng to"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-1 items-center justify-center overflow-auto bg-white p-3 sm:p-6">
                <img
                  src={activeCandidate.src}
                  alt={activeCandidate.alt}
                  referrerPolicy="no-referrer"
                  className="max-h-[75vh] w-auto max-w-full object-contain bg-white"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
