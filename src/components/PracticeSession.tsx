import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { QUESTION_MAP } from '../data/questions';
import type { McqOption, PracticeSet, Question, SetProgress } from '../types/practice';
import { checkAnswer, formatDisplayAnswers } from '../utils/answerChecker';

interface PracticeSessionProps {
  practiceSet: PracticeSet;
  setProgress: SetProgress;
  onBack: () => void;
  onMarkMastered: (questionId: number, wasCorrect: boolean) => void;
  onSendToQueueEnd: (questionId: number, wasCorrect: boolean) => void;
  onResetSet: () => void;
}

type AnswerState =
  | { status: 'unanswered' }
  | { status: 'checked'; isCorrect: boolean; userAnswer: string };

function renderUnderlinedWord(opt: McqOption) {
  if (!opt.underlineRange) {
    return <span>{opt.text}</span>;
  }
  const [start, end] = opt.underlineRange;
  const before = opt.text.slice(0, start);
  const underlined = opt.text.slice(start, end);
  const after = opt.text.slice(end);
  return (
    <span>
      {before}
      <span className="font-bold text-indigo-700 underline decoration-indigo-600 decoration-2 underline-offset-4">
        {underlined}
      </span>
      {after}
    </span>
  );
}

export function PracticeSession({
  practiceSet,
  setProgress,
  onBack,
  onMarkMastered,
  onSendToQueueEnd,
  onResetSet,
}: PracticeSessionProps) {
  const [answerState, setAnswerState] = useState<AnswerState>({ status: 'unanswered' });
  const [textInput, setTextInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const currentQuestionId = setProgress.queue[0];
  const currentQuestion: Question | undefined =
    currentQuestionId !== undefined ? QUESTION_MAP[currentQuestionId] : undefined;

  const totalCount = practiceSet.questionIds.length;
  const masteredCount = setProgress.masteredIds.length;
  const remainingCount = setProgress.queue.length;
  const progressPercent = Math.round((masteredCount / totalCount) * 100);
  const isReviewItem =
    currentQuestionId !== undefined && setProgress.reviewAgainIds.includes(currentQuestionId);

  useEffect(() => {
    if (currentQuestion?.type === 'word_form' || currentQuestion?.type === 'rewrite') {
      const timer = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(timer);
    }
  }, [currentQuestionId, setProgress.attempts, currentQuestion?.type]);

  const resetLocalInput = () => {
    setAnswerState({ status: 'unanswered' });
    setTextInput('');
  };

  const handleMarkMasteredClick = () => {
    if (!currentQuestion || answerState.status !== 'checked') return;
    const wasCorrect = answerState.isCorrect;
    resetLocalInput();
    onMarkMastered(currentQuestion.id, wasCorrect);
  };

  const handleSendToQueueEndClick = () => {
    if (!currentQuestion || answerState.status !== 'checked') return;
    const wasCorrect = answerState.isCorrect;
    resetLocalInput();
    onSendToQueueEnd(currentQuestion.id, wasCorrect);
  };

  const handleMcqSelect = (label: string) => {
    if (!currentQuestion || answerState.status !== 'unanswered') return;
    const isCorrect = checkAnswer(currentQuestion, label);
    setAnswerState({ status: 'checked', isCorrect, userAnswer: label });
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || answerState.status !== 'unanswered') return;
    if (!textInput.trim()) return;
    const isCorrect = checkAnswer(currentQuestion, textInput);
    setAnswerState({ status: 'checked', isCorrect, userAnswer: textInput });
  };

  // Completion Screen
  if (!currentQuestion) {
    const accuracy =
      setProgress.attempts > 0
        ? Math.round((setProgress.correctCount / setProgress.attempts) * 100)
        : 100;

    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách bộ đề
        </button>

        <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <Award className="h-9 w-9" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">Hoàn thành xuất sắc!</h2>
          <p className="mt-2 text-sm text-slate-600">
            Bạn đã tự tin nắm vững toàn bộ <span className="font-semibold">{totalCount} câu</span> trong{' '}
            <span className="font-semibold text-slate-900">{practiceSet.title}</span>.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Tổng lượt trả lời</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{setProgress.attempts}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Độ chính xác</p>
              <p className="mt-1 text-xl font-bold text-emerald-600">{accuracy}%</p>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
            >
              Chọn bộ luyện tập khác
            </button>
            <button
              type="button"
              onClick={onResetSet}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Luyện lại bộ này
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayAnswers = formatDisplayAnswers(currentQuestion);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Top Navigation & Progress */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-200/60 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Danh sách bộ đề
        </button>

        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700">
            Đã thuộc: {masteredCount}/{totalCount}
          </span>
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-indigo-700">
            Hàng đợi: {remainingCount} câu
          </span>
        </div>
      </div>

      {/* Set Title & Bar */}
      <div className="mb-6">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-lg font-bold text-slate-900 sm:text-xl">{practiceSet.title}</h1>
          <span className="text-xs font-medium text-slate-500">{practiceSet.subtitle}</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Card (No Hints) */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white">
              Câu {currentQuestion.id}
            </span>
            {isReviewItem ? (
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                <RefreshCw className="h-3 w-3" />
                Câu ôn lại
              </span>
            ) : null}
          </div>
          <span className="text-xs font-medium text-slate-400">{practiceSet.sectionTag}</span>
        </div>

        {/* Instruction */}
        <p className="mb-4 text-xs font-medium uppercase tracking-wide text-slate-500">
          {practiceSet.instruction}
        </p>

        {/* Dialogue (if MCQ with dialogue) */}
        {currentQuestion.dialogue ? (
          <div className="mb-6 space-y-3 rounded-2xl bg-slate-50 p-4 sm:p-5">
            {currentQuestion.dialogue.map((line, idx) => (
              <div key={idx} className="text-base leading-relaxed text-slate-800">
                <span className="font-bold text-slate-900">{line.speaker}: </span>
                <span>{line.text}</span>
              </div>
            ))}
          </div>
        ) : null}

        {/* Word Form Prompt */}
        {currentQuestion.type === 'word_form' ? (
          <div className="mb-6 rounded-2xl bg-slate-50 p-5">
            <p className="text-lg leading-relaxed text-slate-900">
              {currentQuestion.prompt}{' '}
              <span className="ml-1 inline-block rounded-md bg-indigo-100 px-2 py-0.5 text-sm font-bold text-indigo-800">
                ({currentQuestion.rootWord})
              </span>
            </p>
          </div>
        ) : null}

        {/* Rewrite Prompt */}
        {currentQuestion.type === 'rewrite' ? (
          <div className="mb-6 space-y-4 rounded-2xl bg-slate-50 p-5">
            <p className="text-base leading-relaxed text-slate-900 sm:text-lg">
              {currentQuestion.prompt}
            </p>
            <div className="border-t border-slate-200 pt-3">
              <p className="text-sm font-medium text-slate-500">Viết tiếp câu sau:</p>
              <p className="mt-1 text-base font-semibold text-indigo-700 sm:text-lg">
                → {currentQuestion.starter} ______
              </p>
            </div>
          </div>
        ) : null}

        {/* MCQ Options */}
        {currentQuestion.options ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {currentQuestion.options.map((opt) => {
              const isChecked = answerState.status === 'checked';
              const isSelected = isChecked && answerState.userAnswer === opt.label;
              const isTrueOption = currentQuestion.correctAnswers.includes(opt.label);

              let buttonStyle =
                'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40';
              if (isChecked) {
                if (isTrueOption) {
                  buttonStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500';
                } else if (isSelected && !answerState.isCorrect) {
                  buttonStyle = 'border-rose-400 bg-rose-50 text-rose-950 ring-1 ring-rose-400';
                } else {
                  buttonStyle = 'border-slate-200 bg-slate-50 text-slate-400 opacity-75';
                }
              }

              return (
                <button
                  key={opt.label}
                  type="button"
                  disabled={isChecked}
                  onClick={() => handleMcqSelect(opt.label)}
                  className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition ${buttonStyle}`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                      isChecked && isTrueOption
                        ? 'bg-emerald-600 text-white'
                        : isChecked && isSelected && !answerState.isCorrect
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </span>
                  <span className="text-base font-medium">
                    {currentQuestion.type === 'pronunciation'
                      ? renderUnderlinedWord(opt)
                      : opt.text}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Text Input for Word Form & Rewrite */}
        {currentQuestion.type === 'word_form' || currentQuestion.type === 'rewrite' ? (
          <form onSubmit={handleTextSubmit} className="space-y-3">
            <div>
              <label htmlFor="answer-input" className="sr-only">
                Nhập đáp án của bạn
              </label>
              <input
                ref={inputRef}
                id="answer-input"
                type="text"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                disabled={answerState.status === 'checked'}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={
                  currentQuestion.type === 'word_form'
                    ? 'Nhập dạng đúng của từ...'
                    : 'Nhập phần tiếp theo của câu...'
                }
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-600"
              />
            </div>

            {answerState.status === 'unanswered' ? (
              <button
                type="submit"
                disabled={!textInput.trim()}
                className="w-full rounded-2xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
              >
                Kiểm tra đáp án
              </button>
            ) : null}
          </form>
        ) : null}

        {/* Feedback & Queue Decision Controls */}
        {answerState.status === 'checked' ? (
          <div
            className={`mt-6 rounded-2xl border p-5 ${
              answerState.isCorrect
                ? 'border-emerald-200 bg-emerald-50/70'
                : 'border-rose-200 bg-rose-50/70'
            }`}
          >
            <div className="flex items-start gap-3">
              {answerState.isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
              )}
              <div className="flex-1">
                <h3
                  className={`text-base font-bold ${
                    answerState.isCorrect ? 'text-emerald-900' : 'text-rose-900'
                  }`}
                >
                  {answerState.isCorrect ? 'Chính xác!' : 'Chưa chính xác!'}
                </h3>

                {/* Show accepted answer(s) when wrong, or when rewrite has multiple valid answers */}
                {!answerState.isCorrect || displayAnswers.length > 1 ? (
                  <div className="mt-2 space-y-1 text-sm">
                    <p className="font-medium text-slate-700">
                      {displayAnswers.length > 1 ? 'Các đáp án được chấp nhận:' : 'Đáp án đúng:'}
                    </p>
                    <ul className="list-inside list-disc space-y-1 text-slate-900">
                      {displayAnswers.map((ans, idx) => (
                        <li key={idx} className="font-semibold">
                          {ans}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              {answerState.isCorrect ? (
                <>
                  <button
                    type="button"
                    onClick={handleSendToQueueEndClick}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Ôn lại (Chưa tự tin)
                  </button>
                  <button
                    type="button"
                    onClick={handleMarkMasteredClick}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Tự tin (Đã thuộc)
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleSendToQueueEndClick}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700"
                >
                  Xếp cuối hàng đợi để ôn lại
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
