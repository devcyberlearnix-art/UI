import React, { useState } from 'react';
import { HelpCircle, Plus, Pencil, Trash2, ChevronUp, ChevronDown, ArrowRight } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import Modal from '../../../design-system/primitives/Modal';

export const FAQManager = ({
  faqs = [],
  onAddFAQ,
  onUpdateFAQ,
  onDeleteFAQ,
  onReorderFAQs,
  onContinue,
  disabled,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const openAdd = () => {
    setEditingItem(null);
    setQuestion('');
    setAnswer('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setQuestion(item.question || '');
    setAnswer(item.answer || '');
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) {
      setError('Both question and answer are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editingItem) {
        await onUpdateFAQ(editingItem.id, {
          question: question.trim(),
          answer: answer.trim(),
          displayOrder: editingItem.displayOrder ?? 1,
        });
      } else {
        await onAddFAQ({
          question: question.trim(),
          answer: answer.trim(),
          displayOrder: faqs.length + 1,
        });
      }
      setModalOpen(false);
    } catch (err) {
      setError(err?.message || 'Failed to save FAQ.');
    } finally {
      setSaving(false);
    }
  };

  const moveFAQ = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= faqs.length) return;
    const copy = [...faqs];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onReorderFAQs(copy);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3DCD3] dark:border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A6B56] dark:text-[#D9A48F] mb-1.5">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Step 9 • Student Clarity</span>
          </div>
          <h2 className="text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-[#635E56] dark:text-[#A69F94] mt-1">
            Answer common questions about prerequisites, certification, or tooling.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          leftIcon={Plus}
          onClick={openAdd}
          disabled={disabled}
          data-testid="add-faq-btn"
        >
          Add FAQ
        </Button>
      </div>

      {faqs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D0C5] dark:border-white/[0.12] bg-[#FAF7F2] dark:bg-[#151413] p-10 text-center">
          <HelpCircle className="w-8 h-8 text-[#5B3E57] dark:text-[#D1A7CC] mx-auto mb-3 opacity-80" />
          <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">No FAQs added yet</h3>
          <p className="text-xs text-[#756E64] dark:text-[#A69F94] mt-1">
            Proactively address student questions to improve enrollment confidence.
          </p>
          <Button type="button" variant="secondary" size="sm" leftIcon={Plus} onClick={openAdd} className="mt-4">
            Add First FAQ
          </Button>
        </div>
      ) : (
        <div className="space-y-3" data-testid="faqs-list">
          {faqs.map((faq, idx) => (
            <div
              key={faq.id}
              className="p-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/[0.08] flex items-start justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">
                  {faq.question}
                </h3>
                <p className="text-sm text-[#635E56] dark:text-[#A69F94]">{faq.answer}</p>
              </div>

              {!disabled && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveFAQ(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg text-[#635E56] hover:bg-[#FAF7F2] disabled:opacity-30"
                    aria-label="Move FAQ up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveFAQ(idx, 1)}
                    disabled={idx === faqs.length - 1}
                    className="p-1.5 rounded-lg text-[#635E56] hover:bg-[#FAF7F2] disabled:opacity-30"
                    aria-label="Move FAQ down"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(faq)}
                    className="p-1.5 rounded-lg text-[#635E56] hover:text-[#5B3E57] hover:bg-[#FAF7F2]"
                    aria-label="Edit FAQ"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteFAQ(faq.id)}
                    className="p-1.5 rounded-lg text-[#635E56] hover:text-[#9B3835] hover:bg-[#FBF0F0]"
                    aria-label="Delete FAQ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="pt-4 border-t border-[#E3DCD3] dark:border-white/[0.08] flex justify-end">
        <Button type="button" variant="primary" rightIcon={ArrowRight} onClick={onContinue}>
          Continue to Course Preview
        </Button>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit FAQ' : 'Add FAQ'}
        subtitle="Provide a clear question and helpful answer"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="faq-modal-form"
              variant="primary"
              isLoading={saving}
              data-testid="save-faq-btn"
            >
              {editingItem ? 'Save Changes' : 'Add FAQ'}
            </Button>
          </>
        }
      >
        <form id="faq-modal-form" onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold">Question *</label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              data-testid="faq-question-input"
              placeholder="e.g., Do I need prior Kubernetes experience?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold">Answer *</label>
            <textarea
              rows={4}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              data-testid="faq-answer-input"
              placeholder="Provide a concise, reassuring answer..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm"
            />
          </div>

          {error && <p className="text-xs text-[#9B3835]">{error}</p>}
        </form>
      </Modal>
    </div>
  );
};

export default FAQManager;
