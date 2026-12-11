export type ChapterId = 1 | 2 | 3;

export type LabId =
  | 'ruler-stopwatch'
  | 'relative-motion'
  | 'motion-graphs'
  | 'inclined-plane'
  | 'sound-wave'
  | 'soundproof-room'
  | 'thermometer'
  | 'melting-phase'
  | 'boiling-bubbles'
  | 'sublimation-fog';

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
}

export interface MisconceptionItem {
  id: string;
  wrong: string;
  right: string;
  explanation: string;
  example?: string;
  tag?: string;
}

export interface TrueFalseQuestion {
  id: string;
  statement: string;
  answer: boolean;
  explanation: string;
}

export interface ExamQuestion {
  id: string;
  source: string;
  priority: 1 | 2;
  questionType: '选择题' | '填空题' | '实验探究题' | '计算题';
  stem: string;
  options?: string[];
  table?: KnowledgeTable;
  image?: {
    src: string;
    alt: string;
    caption: string;
  };
  answer: string;
  steps: string[];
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
  knowledgeCards: KnowledgeCard[];
  misconceptions: MisconceptionItem[];
  trueFalse: TrueFalseQuestion[];
  examQuestions: ExamQuestion[];
}

export interface ClozeItem {
  id: string;
  sectionCode: string;
  sectionName: string;
  segments: (string | { blank: string })[];
}
