import { BookOpen, CheckCircle2, Play, RotateCcw, Sparkles } from 'lucide-react';
import { PRACTICE_SETS } from '../data/sets';
import type { AppProgress, PracticeSet } from '../types/practice';

interface DashboardProps {
  progress: AppProgress;
  onSelectSet: (setId: string) => void;
  onResetSet: (setId: string) => void;
  onResetAll: () => void;
}

export function Dashboard({ progress, onSelectSet, onResetSet, onResetAll }: DashboardProps) {
  const totalQuestions = PRACTICE_SETS.reduce((acc, s) => acc + s.questionIds.length, 0);
  const totalMastered = PRACTICE_SETS.reduce(
    (acc, s) => acc + (progress.sets[s.id]?.masteredIds.length ?? 0),
    0,
  );
  const overallPercent = Math.round((totalMastered / totalQuestions) * 100);

  const activeSet: PracticeSet | undefined = progress.activeSetId
    ? PRACTICE_SETS.find((s) => s.id === progress.activeSetId)
    : undefined;
  const activeSetProgress = activeSet ? progress.sets[activeSet.id] : undefined;
  const hasActiveInProgress =
    activeSet && activeSetProgress && activeSetProgress.queue.length > 0 && activeSetProgress.attempts > 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <BookOpen className="h-3.5 w-3.5" />
            Đề cương ôn tập CK1 • 122 Câu
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Ôn Luyện Tiếng Anh CK1
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tiến độ được lưu tự động trên trình duyệt. Câu chưa thuộc hoặc chưa tự tin sẽ được xếp cuối hàng đợi để ôn lại.
          </p>
        </div>

        {totalMastered > 0 || PRACTICE_SETS.some((s) => (progress.sets[s.id]?.attempts ?? 0) > 0) ? (
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Bạn có chắc muốn đặt lại toàn bộ tiến độ của tất cả 10 bộ?')) {
                onResetAll();
              }
            }}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại tất cả
          </button>
        ) : null}
      </header>

      {/* Overall Progress Card */}
      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-slate-600">Tổng tiến độ đã thuộc</p>
            <p className="mt-0.5 text-2xl font-bold text-slate-900">
              {totalMastered} <span className="text-base font-normal text-slate-500">/ {totalQuestions} câu</span>
            </p>
          </div>
          <span className="rounded-xl bg-indigo-50 px-3.5 py-1.5 text-sm font-bold text-indigo-700">
            {overallPercent}%
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${overallPercent}%` }}
          />
        </div>
      </section>

      {/* Resume Banner */}
      {hasActiveInProgress && activeSet && activeSetProgress ? (
        <section className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-xl bg-indigo-600 p-2 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                Đang luyện tập dở
              </p>
              <h2 className="text-base font-bold text-slate-900">{activeSet.title}</h2>
              <p className="text-sm text-slate-600">
                Còn {activeSetProgress.queue.length} câu trong hàng đợi • Đã thuộc{' '}
                {activeSetProgress.masteredIds.length}/{activeSet.questionIds.length}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectSet(activeSet.id)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Play className="h-4 w-4 fill-current" />
            Tiếp tục ngay
          </button>
        </section>
      ) : null}

      {/* Practice Sets Grid */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {PRACTICE_SETS.map((set) => {
          const sp = progress.sets[set.id];
          const total = set.questionIds.length;
          const mastered = sp?.masteredIds.length ?? 0;
          const remaining = sp?.queue.length ?? total;
          const percent = Math.round((mastered / total) * 100);
          const isCompleted = remaining === 0;
          const hasStarted = (sp?.attempts ?? 0) > 0 || mastered > 0;

          return (
            <div
              key={set.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {set.sectionTag}
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Hoàn thành
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-slate-500">
                      Còn {remaining} câu
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-lg font-bold text-slate-900">{set.title}</h3>
                <p className="mt-0.5 text-sm font-medium text-indigo-600">{set.subtitle}</p>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">{set.instruction}</p>
              </div>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-600">
                    Đã thuộc: {mastered}/{total}
                  </span>
                  <span className="font-semibold text-slate-700">{percent}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isCompleted ? 'bg-emerald-500' : 'bg-indigo-600'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectSet(set.id)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                      isCompleted
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-slate-900 text-white hover:bg-indigo-600'
                    }`}
                  >
                    <Play className="h-4 w-4 fill-current" />
                    {isCompleted ? 'Xem kết quả' : hasStarted ? 'Tiếp tục luyện' : 'Bắt đầu luyện'}
                  </button>

                  {hasStarted ? (
                    <button
                      type="button"
                      title="Làm lại bộ này"
                      onClick={() => {
                        if (window.confirm(`Đặt lại tiến độ của "${set.title}"?`)) {
                          onResetSet(set.id);
                        }
                      }}
                      className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
