export type QuickFilterKey =
  | 'all'
  | 'sewing_spine'
  | 'materials_adhesives'
  | 'pathology'
  | 'conservation'
  | 'styles'
  | 'bookmarked'
  | 'learned';

export type AppSection = 'dictionary' | 'anatomy' | 'workflows' | 'quiz';

export interface TermGroup {
  id: number;
  code: string;
  titleVi: string;
  titleEn: string;
  shortTitle: string;
  description: string;
}

export interface TermItem {
  id: number;
  group: number;
  groupTitle: string;
  term_en: string;
  term_vi: string;
  definition: string;
  context: string;
  steps: string[];
  aliases: string[];
  image_spec: string;
  anatomy_hotspot_id: string | null;
  quickTags: Exclude<QuickFilterKey, 'all' | 'bookmarked' | 'learned'>[];
  relatedIds: number[];
  diagramType: string;
  extraNotes?: string;
  imageUrl?: string;
}

export interface AnatomyHotspot {
  id: string;
  label_en: string;
  label_vi: string;
  view: 'three_quarter' | 'spine_cords' | 'signatures_endpaper';
  pinNumber: number;
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  align: 'left' | 'right' | 'center';
  summary: string;
  primaryTermId: number;
  relatedTermIds: number[];
}

export interface WorkflowDefinition {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  termIds: number[];
  stageTip: string;
}

export interface QuizHistoryEntry {
  id: string;
  date: string;
  mode: QuizMode;
  scopeLabel: string;
  score: number;
  total: number;
  bestStreak: number;
}

export type QuizMode =
  | 'definition'
  | 'pathology_materials'
  | 'anatomy'
  | 'workflow_order';

export interface PersistedState {
  bookmarks: number[];
  learned: number[];
  completedSteps: Record<string, boolean>;
  workflowChecked: Record<string, boolean>;
  customImages: Record<number, string>;
  highScore: number;
  quizHistory: QuizHistoryEntry[];
  lastFilter: QuickFilterKey;
  lastGroup: number | null;
  theme: 'light' | 'dark';
}
