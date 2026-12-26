import React, { useState } from 'react';
import { ClipboardCheck, Plus, Trash2, CheckCircle2, ArrowRight, Eye, HelpCircle } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import Modal from '../../../design-system/primitives/Modal';

export const AssessmentBuilder = ({
  quizzes = [],
  sections = [],
  onCreateQuiz,
  onDeleteQuiz,
  onAddQuestion,
  onDeleteQuestion,
  onPublishQuiz,
  onContinue,
  disabled,
}) => {
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [questionModalQuiz, setQuestionModalQuiz] = useState(null);
  const [previewQuiz, setPreviewQuiz] = useState(null);

  const [quizForm, setQuizForm] = useState({
    title: '',
    description: '',
    sectionId: '',
    timeLimitMinutes: 15,
    passingScore: 70,
    maxAttempts: 3,
  });

  const [qForm, setQForm] = useState({
    questionText: '',
    marks: 10,
    explanation: '',
    options: [
      { optionText: '', isCorrect: true },
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false },
    ],
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    if (!quizForm.title.trim()) {
      setError('Quiz title is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onCreateQuiz({
        title: quizForm.title.trim(),
        description: quizForm.description.trim(),
        sectionId: quizForm.sectionId ? Number(quizForm.sectionId) : null,
        timeLimitMinutes: Number(quizForm.timeLimitMinutes) || 15,
        passingScore: Number(quizForm.passingScore) || 70,
        maxAttempts: Number(quizForm.maxAttempts) || 3,
      });
      setQuizModalOpen(false);
      setQuizForm({
        title: '',
        description: '',
        sectionId: '',
        timeLimitMinutes: 15,
        passingScore: 70,
        maxAttempts: 3,
      });
    } catch (err) {
      setError(err?.message || 'Failed to create quiz.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!qForm.questionText.trim()) {
      setError('Question text is required.');
      return;
    }
    const validOptions = qForm.options.filter((o) => o.optionText.trim());
    if (validOptions.length < 2) {
      setError('Provide at least 2 answer options.');
      return;
    }
    if (!validOptions.some((o) => o.isCorrect)) {
      setError('Select at least 1 correct answer.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onAddQuestion(questionModalQuiz.id, {
        questionText: qForm.questionText.trim(),
        questionType: 'MULTIPLE_CHOICE',
        marks: Number(qForm.marks) || 10,
        orderIndex: (questionModalQuiz.questions?.length || 0) + 1,
        explanation: qForm.explanation.trim(),
        options: validOptions.map((o, idx) => ({
          optionText: o.optionText.trim(),
          isCorrect: Boolean(o.isCorrect),
          orderIndex: idx + 1,
        })),
      });
      setQuestionModalQuiz(null);
      setQForm({
        questionText: '',
        marks: 10,
        explanation: '',
        options: [
          { optionText: '', isCorrect: true },
          { optionText: '', isCorrect: false },
          { optionText: '', isCorrect: false },
          { optionText: '', isCorrect: false },
        ],
      });
    } catch (err) {
      setError(err?.message || 'Failed to add question.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3DCD3] dark:border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A6B56] dark:text-[#D9A48F] mb-1.5">
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Step 8 • Knowledge Checks</span>
          </div>
          <h2 className="text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
            Assessments & Quizzes
          </h2>
          <p className="text-sm text-[#635E56] dark:text-[#A69F94] mt-1">
            Create multiple-choice quizzes with time limits, passing scores, and answer explanations.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          leftIcon={Plus}
          disabled={disabled}
          onClick={() => {
            setError('');
            setQuizModalOpen(true);
          }}
          data-testid="create-quiz-btn"
        >
          Create Quiz
        </Button>
      </div>

      {quizzes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D0C5] dark:border-white/[0.12] bg-[#FAF7F2] dark:bg-[#151413] p-10 text-center">
          <HelpCircle className="w-8 h-8 text-[#5B3E57] dark:text-[#D1A7CC] mx-auto mb-3 opacity-80" />
          <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">
            No quizzes created yet
          </h3>
          <p className="text-xs text-[#756E64] dark:text-[#A69F94] mt-1 max-w-md mx-auto">
            Add checkpoint quizzes to test student understanding after key sections.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={Plus}
            disabled={disabled}
            onClick={() => setQuizModalOpen(true)}
            className="mt-4"
          >
            Create First Quiz
          </Button>
        </div>
      ) : (
        <div className="space-y-4" data-testid="quizzes-list">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="rounded-2xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FFFEFA] dark:bg-[#151413] p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[#282521] dark:text-[#EDE8E1]">
                      {quiz.title}
                    </h3>
                    {quiz.published && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF6F1] text-[#2B6747]">
                        PUBLISHED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#756E64] dark:text-[#A69F94] mt-0.5">
                    {quiz.timeLimitMinutes || 15} min • Pass: {quiz.passingScore || 70}% •{' '}
                    {quiz.questions?.length || 0} question{(quiz.questions?.length || 0) === 1 ? '' : 's'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    leftIcon={Eye}
                    onClick={() => setPreviewQuiz(quiz)}
                  >
                    Preview
                  </Button>
                  {!disabled && (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        leftIcon={Plus}
                        onClick={() => {
                          setError('');
                          setQuestionModalQuiz(quiz);
                        }}
                      >
                        Add Question
                      </Button>
                      {!quiz.published && (
                        <Button
                          type="button"
                          size="sm"
                          variant="primary"
                          leftIcon={CheckCircle2}
                          onClick={() => onPublishQuiz(quiz.id)}
                        >
                          Publish
                        </Button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteQuiz(quiz.id)}
                        className="p-2 rounded-lg text-[#635E56] hover:text-[#9B3835] hover:bg-[#FBF0F0]"
                        aria-label="Delete quiz"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {(quiz.questions || []).length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#E3DCD3] dark:border-white/[0.08]">
                  {quiz.questions.map((q, idx) => (
                    <div
                      key={q.id || idx}
                      className="flex items-start justify-between gap-3 p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1D1C1A] text-sm"
                    >
                      <div>
                        <span className="font-semibold text-[#282521] dark:text-[#EDE8E1]">
                          Q{idx + 1}. {q.questionText}
                        </span>
                        <span className="ml-2 text-xs text-[#756E64]">({q.marks || 10} pts)</span>
                      </div>
                      {!disabled && q.id && (
                        <button
                          type="button"
                          onClick={() => onDeleteQuestion(quiz.id, q.id)}
                          className="text-[#756E64] hover:text-[#9B3835]"
                          aria-label="Delete question"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="pt-4 border-t border-[#E3DCD3] dark:border-white/[0.08] flex justify-end">
        <Button type="button" variant="primary" rightIcon={ArrowRight} onClick={onContinue}>
          Continue to FAQs
        </Button>
      </div>

      {/* Create Quiz Modal */}
      <Modal
        isOpen={quizModalOpen}
        onClose={() => setQuizModalOpen(false)}
        title="Create Quiz"
        subtitle="Configure quiz rules and optional section linkage"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setQuizModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-quiz-form" variant="primary" isLoading={saving}>
              Create Quiz
            </Button>
          </>
        }
      >
        <form id="create-quiz-form" onSubmit={handleCreateQuiz} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold">Quiz Title *</label>
            <input
              type="text"
              value={quizForm.title}
              onChange={(e) => setQuizForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Module 1 Checkpoint Quiz"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold">Section (Optional)</label>
            <select
              value={quizForm.sectionId}
              onChange={(e) => setQuizForm((p) => ({ ...p, sectionId: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm"
            >
              <option value="">Course-level quiz</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold">Time Limit (min)</label>
              <input
                type="number"
                min="1"
                value={quizForm.timeLimitMinutes}
                onChange={(e) => setQuizForm((p) => ({ ...p, timeLimitMinutes: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold">Pass %</label>
              <input
                type="number"
                min="1"
                max="100"
                value={quizForm.passingScore}
                onChange={(e) => setQuizForm((p) => ({ ...p, passingScore: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold">Max Attempts</label>
              <input
                type="number"
                min="1"
                value={quizForm.maxAttempts}
                onChange={(e) => setQuizForm((p) => ({ ...p, maxAttempts: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] text-sm"
              />
            </div>
          </div>

          {error && <p className="text-xs text-[#9B3835]">{error}</p>}
        </form>
      </Modal>

      {/* Add Question Modal */}
      <Modal
        isOpen={Boolean(questionModalQuiz)}
        onClose={() => setQuestionModalQuiz(null)}
        title="Add Multiple-Choice Question"
        subtitle={questionModalQuiz?.title}
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setQuestionModalQuiz(null)}>
              Cancel
            </Button>
            <Button type="submit" form="add-question-form" variant="primary" isLoading={saving}>
              Save Question
            </Button>
          </>
        }
      >
        <form id="add-question-form" onSubmit={handleAddQuestion} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold">Question *</label>
            <textarea
              rows={2}
              value={qForm.questionText}
              onChange={(e) => setQForm((p) => ({ ...p, questionText: e.target.value }))}
              placeholder="Enter your question..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold">Answer Options (select correct answer)</label>
            {qForm.options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correctOption"
                  checked={opt.isCorrect}
                  onChange={() =>
                    setQForm((p) => ({
                      ...p,
                      options: p.options.map((o, i) => ({ ...o, isCorrect: i === idx })),
                    }))
                  }
                  aria-label={`Mark option ${idx + 1} as correct`}
                />
                <input
                  type="text"
                  value={opt.optionText}
                  onChange={(e) =>
                    setQForm((p) => ({
                      ...p,
                      options: p.options.map((o, i) =>
                        i === idx ? { ...o, optionText: e.target.value } : o
                      ),
                    }))
                  }
                  placeholder={`Option ${idx + 1}`}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] text-sm"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold">Marks</label>
              <input
                type="number"
                min="1"
                value={qForm.marks}
                onChange={(e) => setQForm((p) => ({ ...p, marks: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold">Explanation (Optional)</label>
              <input
                type="text"
                value={qForm.explanation}
                onChange={(e) => setQForm((p) => ({ ...p, explanation: e.target.value }))}
                placeholder="Why is this answer correct?"
                className="w-full px-3 py-2 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] text-sm"
              />
            </div>
          </div>

          {error && <p className="text-xs text-[#9B3835]">{error}</p>}
        </form>
      </Modal>

      {/* Preview Quiz Modal */}
      <Modal
        isOpen={Boolean(previewQuiz)}
        onClose={() => setPreviewQuiz(null)}
        title={`Quiz Preview: ${previewQuiz?.title || ''}`}
        subtitle={`${previewQuiz?.timeLimitMinutes || 15} min • Passing Score: ${previewQuiz?.passingScore || 70}%`}
      >
        {(previewQuiz?.questions || []).length === 0 ? (
          <p className="text-sm text-[#756E64]">No questions added to this quiz yet.</p>
        ) : (
          <div className="space-y-4">
            {previewQuiz.questions.map((q, idx) => (
              <div key={q.id || idx} className="p-4 rounded-xl bg-[#FAF7F2] dark:bg-[#151413] space-y-2">
                <p className="text-sm font-semibold">
                  {idx + 1}. {q.questionText}
                </p>
                <ul className="space-y-1 pl-4 text-xs text-[#635E56] dark:text-[#A69F94]">
                  {(q.options || []).map((o, oIdx) => (
                    <li key={o.id || oIdx} className={o.isCorrect ? 'text-[#2B6747] font-semibold' : ''}>
                      • {o.optionText} {o.isCorrect ? '(Correct)' : ''}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AssessmentBuilder;
