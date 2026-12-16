export type QuestionType = 'pronunciation' | 'stress' | 'mcq' | 'word_form' | 'rewrite';

export type OptionLabel = 'A' | 'B' | 'C' | 'D';

export interface McqOption {
  label: OptionLabel;
  text: string;
  /** Inclusive-exclusive character indices [start, end] for underlined part in pronunciation questions */
  underlineRange?: [number, number];
}

export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface Question {
  id: number;
  setId: string;
  type: QuestionType;
  prompt: string;
  dialogue?: DialogueLine[];
  options?: McqOption[];
  rootWord?: string;
  starter?: string;
  /** Primary + alternative accepted answers */
  correctAnswers: string[];
}

export interface PracticeSet {
  id: string;
  title: string;
  subtitle: string;
  sectionTag: string;
  instruction: string;
  questionIds: number[];
}

export interface SetProgress {
  queue: number[];
  masteredIds: number[];
  reviewAgainIds: number[];
  attempts: number;
  correctCount: number;
  lastUpdated: string;
}

export interface AppProgress {
  activeSetId: string | null;
  sets: Record<string, SetProgress>;
}
