import { QUESTIONS_PART_1 } from './questionsPart1';
import { QUESTIONS_PART_2 } from './questionsPart2';
import type { Question } from '../types/practice';

export const ALL_QUESTIONS: Question[] = [...QUESTIONS_PART_1, ...QUESTIONS_PART_2];

export const QUESTION_MAP: Record<number, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q]),
);
