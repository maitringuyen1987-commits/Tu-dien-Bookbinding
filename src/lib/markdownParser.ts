import { TermItem } from '../types/bookbinding';
import {
  TERM_GROUPS,
  TERM_META_MAP,
  generateImagePromptForTerm,
} from './termEnrichment';

function stripMarkdownFormatting(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitEnglishVietnamese(rawTitle: string): { term_en: string; term_vi: string } {
  const clean = rawTitle.trim();
  const lastOpen = clean.lastIndexOf('(');
  if (lastOpen !== -1 && clean.endsWith(')')) {
    return {
      term_en: clean.slice(0, lastOpen).trim(),
      term_vi: clean.slice(lastOpen + 1, -1).trim(),
    };
  }
  return { term_en: clean, term_vi: clean };
}

function inferGroupFromSectionHeader(header: string): number {
  const match = header.match(/NHÓM\s+(\d+)/i);
  if (match) return parseInt(match[1], 10);
  if (/BỔ SUNG|TYPES OF BOOK-BINDING/i.test(header)) return 13;
  return 1;
}

function getGroupTitle(groupId: number): string {
  const found = TERM_GROUPS.find((g) => g.id === groupId);
  return found ? `${found.code}: ${found.titleVi}` : `Nhóm ${groupId}`;
}

export function parseGlossaryMarkdown(markdown: string): TermItem[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const terms: TermItem[] = [];

  let currentGroup = 1;
  let current: {
    id: number;
    group: number;
    term_en: string;
    term_vi: string;
    defLines: string[];
    contextLines: string[];
    extraLines: string[];
    steps: string[];
    activeField: 'def' | 'context' | 'steps' | 'extra' | null;
  } | null = null;

  const flushCurrent = () => {
    if (!current) return;
    const meta = TERM_META_MAP[current.id];
    const groupTitle = getGroupTitle(current.group);

    const definition = stripMarkdownFormatting(current.defLines.join(' '));
    const contextParts = [...current.contextLines, ...current.extraLines]
      .map((l) => l.trim())
      .filter(Boolean);
    const context = stripMarkdownFormatting(contextParts.join(' '));

    const inferredTags = (): TermItem['quickTags'] => {
      if (meta?.quickTags && meta.quickTags.length > 0) return meta.quickTags;
      const g = current!.group;
      if (g === 1 || g === 2 || g === 3 || g === 11) return ['sewing_spine'];
      if (g === 6) return ['materials_adhesives'];
      if (g === 7) return ['pathology'];
      if (g === 4 || g === 10 || g === 12) return ['conservation'];
      return ['styles'];
    };

    const item: TermItem = {
      id: current.id,
      group: current.group,
      groupTitle,
      term_en: current.term_en,
      term_vi: current.term_vi,
      definition,
      context,
      steps: current.steps.map((s) => stripMarkdownFormatting(s)),
      aliases: meta?.aliases ?? [],
      image_spec:
        meta?.image_spec ??
        generateImagePromptForTerm({
          term_en: current.term_en,
          term_vi: current.term_vi,
          groupTitle,
          definition,
        }),
      anatomy_hotspot_id: meta?.anatomy_hotspot_id ?? null,
      quickTags: inferredTags(),
      relatedIds: meta?.relatedIds ?? [],
      diagramType: meta?.diagramType ?? `group_${current.group}`,
    };

    terms.push(item);
    current = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (/^###\s+/.test(trimmed)) {
      flushCurrent();
      currentGroup = inferGroupFromSectionHeader(trimmed);
      continue;
    }

    const termHeader = trimmed.match(/^####\s+(\d+)\.\s+(.+)$/);
    if (termHeader) {
      flushCurrent();
      const id = parseInt(termHeader[1], 10);
      const { term_en, term_vi } = splitEnglishVietnamese(termHeader[2]);
      current = {
        id,
        group: currentGroup,
        term_en,
        term_vi,
        defLines: [],
        contextLines: [],
        extraLines: [],
        steps: [],
        activeField: null,
      };
      continue;
    }

    if (!current) continue;

    if (trimmed === '---' || /^\*Tài liệu được tổng hợp/.test(trimmed)) {
      flushCurrent();
      continue;
    }

    if (/^\*\s+\*\*Định nghĩa:\*\*/.test(trimmed)) {
      current.activeField = 'def';
      const rest = trimmed.replace(/^\*\s+\*\*Định nghĩa:\*\*\s*/, '').trim();
      if (rest) current.defLines.push(rest);
      continue;
    }

    if (/^\*\s+\*\*(Ngữ cảnh|Ngữ cảnh & Chức năng):\*\*/.test(trimmed)) {
      current.activeField = 'context';
      const rest = trimmed
        .replace(/^\*\s+\*\*(Ngữ cảnh & Chức năng|Ngữ cảnh):\*\*\s*/, '')
        .trim();
      if (rest) current.contextLines.push(rest);
      continue;
    }

    if (/^\*\s+\*\*Quy trình thực hành.*:\*\*/.test(trimmed)) {
      current.activeField = 'steps';
      continue;
    }

    if (/^\*\s+\*\*[^*]+:\*\*/.test(trimmed)) {
      current.activeField = 'extra';
      current.extraLines.push(trimmed.replace(/^\*\s+/, ''));
      continue;
    }

    const stepMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (current.activeField === 'steps' && stepMatch) {
      current.steps.push(stepMatch[1]);
      continue;
    }

    if (/^\*\s+/.test(trimmed)) {
      const subText = trimmed.replace(/^\*\s+/, '');
      if (current.activeField === 'def') {
        current.defLines.push(subText);
      } else if (current.activeField === 'context') {
        current.contextLines.push(subText);
      } else if (current.activeField === 'extra') {
        current.extraLines.push(subText);
      }
      continue;
    }

    if (trimmed.length > 0 && current.activeField) {
      if (current.activeField === 'def') current.defLines.push(trimmed);
      else if (current.activeField === 'context') current.contextLines.push(trimmed);
      else if (current.activeField === 'extra') current.extraLines.push(trimmed);
    }
  }

  flushCurrent();
  return terms.sort((a, b) => a.id - b.id);
}

export function normalizeImportedJson(rawJson: unknown): TermItem[] {
  if (!Array.isArray(rawJson)) {
    throw new Error('Dữ liệu JSON phải là một mảng danh sách thuật ngữ.');
  }
  return rawJson.map((item, idx) => {
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'number' ? obj.id : idx + 1;
    const group = typeof obj.group === 'number' ? obj.group : 1;
    const term_en = String(obj.term_en ?? obj.title_en ?? `Term ${id}`);
    const term_vi = String(obj.term_vi ?? obj.title_vi ?? term_en);
    const definition = String(obj.definition ?? '');
    const context = String(obj.context ?? '');
    const groupTitle = String(obj.groupTitle ?? getGroupTitle(group));
    const meta = TERM_META_MAP[id];

    return {
      id,
      group,
      groupTitle,
      term_en,
      term_vi,
      definition,
      context,
      steps: Array.isArray(obj.steps) ? obj.steps.map(String) : [],
      aliases: Array.isArray(obj.aliases)
        ? obj.aliases.map(String)
        : meta?.aliases ?? [],
      image_spec:
        typeof obj.image_spec === 'string' && obj.image_spec.trim()
          ? obj.image_spec
          : generateImagePromptForTerm({ term_en, term_vi, groupTitle, definition }),
      anatomy_hotspot_id:
        typeof obj.anatomy_hotspot_id === 'string'
          ? obj.anatomy_hotspot_id
          : meta?.anatomy_hotspot_id ?? null,
      quickTags: Array.isArray(obj.quickTags)
        ? (obj.quickTags as TermItem['quickTags'])
        : meta?.quickTags ?? ['styles'],
      relatedIds: Array.isArray(obj.relatedIds)
        ? obj.relatedIds.filter((n): n is number => typeof n === 'number')
        : meta?.relatedIds ?? [],
      diagramType:
        typeof obj.diagramType === 'string'
          ? obj.diagramType
          : meta?.diagramType ?? `group_${group}`,
      imageUrl: typeof obj.imageUrl === 'string' ? obj.imageUrl : undefined,
    };
  });
}
