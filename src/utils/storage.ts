import { PRACTICE_SETS } from '../data/sets';
import type { AppProgress, PracticeSet, SetProgress } from '../types/practice';

const STORAGE_KEY = 'ck1_english_practice_v1';

export function createInitialSetProgress(set: PracticeSet): SetProgress {
  return {
    queue: [...set.questionIds],
    masteredIds: [],
    reviewAgainIds: [],
    attempts: 0,
    correctCount: 0,
    lastUpdated: new Date().toISOString(),
  };
}

export function createInitialProgress(): AppProgress {
  const sets: Record<string, SetProgress> = {};
  for (const set of PRACTICE_SETS) {
    sets[set.id] = createInitialSetProgress(set);
  }
  return {
    activeSetId: null,
    sets,
  };
}

export function loadProgress(): AppProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();

    const parsed = JSON.parse(raw) as Partial<AppProgress>;
    const base = createInitialProgress();

    if (parsed.sets) {
      for (const set of PRACTICE_SETS) {
        const saved = parsed.sets[set.id];
        if (saved && Array.isArray(saved.queue) && Array.isArray(saved.masteredIds)) {
          const validIds = new Set(set.questionIds);
          const mastered = saved.masteredIds.filter((id) => validIds.has(id));
          const masteredSet = new Set(mastered);
          const queue = saved.queue.filter((id) => validIds.has(id) && !masteredSet.has(id));

          // Ensure any missing question IDs (not mastered and not in queue) are appended
          const queueSet = new Set(queue);
          for (const id of set.questionIds) {
            if (!masteredSet.has(id) && !queueSet.has(id)) {
              queue.push(id);
            }
          }

          base.sets[set.id] = {
            queue,
            masteredIds: mastered,
            reviewAgainIds: Array.isArray(saved.reviewAgainIds)
              ? saved.reviewAgainIds.filter((id) => queue.includes(id))
              : [],
            attempts: typeof saved.attempts === 'number' ? saved.attempts : 0,
            correctCount: typeof saved.correctCount === 'number' ? saved.correctCount : 0,
            lastUpdated: typeof saved.lastUpdated === 'string' ? saved.lastUpdated : new Date().toISOString(),
          };
        }
      }
    }

    if (parsed.activeSetId && base.sets[parsed.activeSetId]) {
      base.activeSetId = parsed.activeSetId;
    }

    return base;
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: AppProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}
