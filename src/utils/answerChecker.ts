import type { Question } from '../types/practice';

const CONTRACTION_PAIRS: [RegExp, string][] = [
  [/\bdo not\b/g, "don't"],
  [/\bdoes not\b/g, "doesn't"],
  [/\bdid not\b/g, "didn't"],
  [/\bhave not\b/g, "haven't"],
  [/\bhas not\b/g, "hasn't"],
  [/\bhad not\b/g, "hadn't"],
  [/\bwill not\b/g, "won't"],
  [/\bwould not\b/g, "wouldn't"],
  [/\bcannot\b/g, "can't"],
  [/\bcan not\b/g, "can't"],
  [/\bcould not\b/g, "couldn't"],
  [/\bshould not\b/g, "shouldn't"],
  [/\bwere not\b/g, "weren't"],
  [/\bwas not\b/g, "wasn't"],
  [/\bis not\b/g, "isn't"],
  [/\bare not\b/g, "aren't"],
  [/\bi am\b/g, "i'm"],
  [/\bhe is\b/g, "he's"],
  [/\bshe is\b/g, "she's"],
  [/\bit is\b/g, "it's"],
  [/\bwe are\b/g, "we're"],
  [/\bthey are\b/g, "they're"],
  [/\byou are\b/g, "you're"],
];

function normalizeBase(raw: string): string {
  return raw
    .trim()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/[.!?]+$/g, '')
    .trim()
    .toLowerCase();
}

function normalizeRewrite(raw: string): string {
  let text = normalizeBase(raw);
  for (const [pattern, replacement] of CONTRACTION_PAIRS) {
    text = text.replace(pattern, replacement);
  }
  return text.replace(/\s+/g, ' ').trim();
}

export function checkAnswer(question: Question, userAnswer: string): boolean {
  if (!userAnswer.trim()) return false;

  if (question.type === 'pronunciation' || question.type === 'stress' || question.type === 'mcq') {
    const normalized = userAnswer.trim().toUpperCase();
    return question.correctAnswers.some((ans) => ans.toUpperCase() === normalized);
  }

  if (question.type === 'word_form') {
    const normalized = normalizeBase(userAnswer);
    return question.correctAnswers.some((ans) => normalizeBase(ans) === normalized);
  }

  // Rewrite: accept either just the continuation after `starter`, or the full sentence (`starter` + continuation)
  const normalizedInput = normalizeRewrite(userAnswer);
  const normalizedStarter = question.starter ? normalizeRewrite(question.starter) : '';

  const candidateInputs = [normalizedInput];
  if (normalizedStarter && normalizedInput.startsWith(normalizedStarter)) {
    const stripped = normalizedInput.slice(normalizedStarter.length).trim();
    if (stripped) {
      candidateInputs.push(stripped);
    }
  }

  return question.correctAnswers.some((ans) => {
    const normalizedAns = normalizeRewrite(ans);
    return candidateInputs.some((candidate) => candidate === normalizedAns);
  });
}

export function formatDisplayAnswers(question: Question): string[] {
  if (question.type === 'pronunciation' || question.type === 'stress' || question.type === 'mcq') {
    return question.correctAnswers.map((label) => {
      const opt = question.options?.find((o) => o.label === label);
      return opt ? `${opt.label}. ${opt.text}` : label;
    });
  }
  if (question.type === 'rewrite' && question.starter) {
    return question.correctAnswers.map((ans) => `${question.starter} ${ans}`);
  }
  return question.correctAnswers;
}
