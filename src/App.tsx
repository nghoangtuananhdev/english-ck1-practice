import { useEffect, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { PracticeSession } from './components/PracticeSession';
import { PRACTICE_SETS } from './data/sets';
import type { AppProgress } from './types/practice';
import {
  createInitialProgress,
  createInitialSetProgress,
  loadProgress,
  saveProgress,
} from './utils/storage';

export function App() {
  const [progress, setProgress] = useState<AppProgress>(() => loadProgress());
  const [view, setView] = useState<'dashboard' | 'practice'>(() => {
    const initial = loadProgress();
    return initial.activeSetId ? 'practice' : 'dashboard';
  });

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const activeSet = progress.activeSetId
    ? PRACTICE_SETS.find((s) => s.id === progress.activeSetId)
    : undefined;

  const handleSelectSet = (setId: string) => {
    setProgress((prev) => ({
      ...prev,
      activeSetId: setId,
    }));
    setView('practice');
  };

  const handleBack = () => {
    setView('dashboard');
  };

  const handleMarkMastered = (setId: string, questionId: number, wasCorrect: boolean) => {
    setProgress((prev) => {
      const sp = prev.sets[setId];
      if (!sp) return prev;
      const nextQueue = sp.queue.filter((id) => id !== questionId);
      const nextMastered = sp.masteredIds.includes(questionId)
        ? sp.masteredIds
        : [...sp.masteredIds, questionId];
      const nextReviewAgain = sp.reviewAgainIds.filter((id) => id !== questionId);

      return {
        ...prev,
        sets: {
          ...prev.sets,
          [setId]: {
            queue: nextQueue,
            masteredIds: nextMastered,
            reviewAgainIds: nextReviewAgain,
            attempts: sp.attempts + 1,
            correctCount: sp.correctCount + (wasCorrect ? 1 : 0),
            lastUpdated: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleSendToQueueEnd = (setId: string, questionId: number, wasCorrect: boolean) => {
    setProgress((prev) => {
      const sp = prev.sets[setId];
      if (!sp) return prev;
      const withoutCurrent = sp.queue.filter((id) => id !== questionId);
      const nextQueue = [...withoutCurrent, questionId];
      const nextReviewAgain = sp.reviewAgainIds.includes(questionId)
        ? sp.reviewAgainIds
        : [...sp.reviewAgainIds, questionId];

      return {
        ...prev,
        sets: {
          ...prev.sets,
          [setId]: {
            ...sp,
            queue: nextQueue,
            reviewAgainIds: nextReviewAgain,
            attempts: sp.attempts + 1,
            correctCount: sp.correctCount + (wasCorrect ? 1 : 0),
            lastUpdated: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleResetSet = (setId: string) => {
    const targetSet = PRACTICE_SETS.find((s) => s.id === setId);
    if (!targetSet) return;
    setProgress((prev) => ({
      ...prev,
      sets: {
        ...prev.sets,
        [setId]: createInitialSetProgress(targetSet),
      },
    }));
  };

  const handleResetAll = () => {
    setProgress(createInitialProgress());
    setView('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {view === 'practice' && activeSet ? (
        <PracticeSession
          practiceSet={activeSet}
          setProgress={progress.sets[activeSet.id]}
          onBack={handleBack}
          onMarkMastered={(qId, ok) => handleMarkMastered(activeSet.id, qId, ok)}
          onSendToQueueEnd={(qId, ok) => handleSendToQueueEnd(activeSet.id, qId, ok)}
          onResetSet={() => handleResetSet(activeSet.id)}
        />
      ) : (
        <Dashboard
          progress={progress}
          onSelectSet={handleSelectSet}
          onResetSet={handleResetSet}
          onResetAll={handleResetAll}
        />
      )}
    </div>
  );
}

export default App;
