export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6;

export type LabId =
  | 'ruler-stopwatch'
  | 'relative-motion'
  | 'motion-graphs'
  | 'inclined-plane'
  | 'moving-echo-dual-medium'
  | 'sound-wave'
  | 'soundproof-room'
  | 'thermometer'
  | 'melting-phase'
  | 'boiling-bubbles'
  | 'sublimation-fog'
  | 'pinhole-imaging'
  | 'light-reflection'
  | 'plane-mirror'
  | 'light-refraction'
  | 'light-dispersion'
  | 'lens-rays'
  | 'convex-lens-imaging'
  | 'eye-telescope'
  | 'balance-density'
  | 'density-measurement';

export type QuestionDifficulty = '基础' | '进阶' | '压轴';

export interface KnowledgeBullet {
  label?: string;
  text: string;
  formula?: string;
  emphasis?: 'normal' | 'warning' | 'highlight';
}

export interface KnowledgeTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface KnowledgeCard {
  id: string;
  title: string;
  subtitle?: string;
  formulas?: { expr: string; note: string; wide?: boolean }[];
  bullets?: KnowledgeBullet[];
  table?: KnowledgeTable;
  tip?: string;
  isPatchNew?: boolean;
}

export interface MisconceptionItem {
  id: string;
  wrong: string;
  right: string;
  explanation: string;
  example?: string;
  tag?: string;
  isPatchNew?: boolean;
}

export interface TrueFalseQuestion {
  id: string;
  statement: string;
  answer: boolean;
  explanation: string;
  isPatchNew?: boolean;
}

export interface ExamQuestion {
  id: string;
  source: string;
  priority: 1 | 2;
  questionType: '选择题' | '填空题' | '作图题' | '实验探究题' | '计算题';
  difficulty?: QuestionDifficulty;
  hint?: string;
  pitfall?: string;
  stem: string;
  options?: string[];
  table?: KnowledgeTable;
  image?: {
    src: string;
    alt: string;
    caption: string;
  };
  images?: {
    src: string;
    alt: string;
    caption: string;
  }[];
  answer: string;
  steps: string[];
  isPatchNew?: boolean;
}

export interface PhysicsSection {
  id: string;
  chapterId: ChapterId;
  chapterTitle: string;
  code: string;
  title: string;
  subtitle: string;
  labId?: LabId;
  labTitle?: string;
  labSubtitle?: string;
  isLabPatchNew?: boolean;
  patchLabTag?: string;
  knowledgeCards: KnowledgeCard[];
  misconceptions: MisconceptionItem[];
  trueFalse: TrueFalseQuestion[];
  examQuestions: ExamQuestion[];
}

export interface ClozeItem {
  id: string;
  chapterId?: ChapterId;
  sectionCode: string;
  sectionName: string;
  segments: (string | { blank: string })[];
  isPatchNew?: boolean;
}
