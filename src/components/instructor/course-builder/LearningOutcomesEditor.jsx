import React, { useState } from 'react';
import { CheckCircle2, Plus, Pencil, Trash2, ArrowRight, Sparkles } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import Modal from '../../../design-system/primitives/Modal';

export const LearningOutcomesEditor = ({
  outcomes = [],
  onAddOutcome,
  onUpdateOutcome,
  onDeleteOutcome,
  onContinue,
  disabled,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [outcomeText, setOutcomeText] = useState('');
  const [skillCategory, setSkillCategory] = useState('Core Skill');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const openAdd = () => {
    setEditingItem(null);
    setOutcomeText('');
    setSkillCategory('Core Skill');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setOutcomeText(item.outcomeText || '');
    setSkillCategory(item.skillCategory || 'Core Skill');
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!outcomeText.trim()) {
      setError('Outcome text is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editingItem) {
        await onUpdateOutcome(editingItem.id, {
          outcomeText: outcomeText.trim(),
          skillCategory: skillCategory.trim() || 'Core Skill',
        });
      } else {
        await onAddOutcome({
          outcomeText: outcomeText.trim(),
          skillCategory: skillCategory.trim() || 'Core Skill',
        });
      }
      setModalOpen(false);
    } catch (err) {
      setError(err?.message || 'Failed to save learning outcome.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3DCD3] dark:border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A6B56] dark:text-[#D9A48F] mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Step 3 • Outcomes</span>
          </div>
          <h2 className="text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
            What Students Will Learn
          </h2>
          <p className="text-sm text-[#635E56] dark:text-[#A69F94] mt-1">
            Add concrete, measurable takeaways students will achieve by completing this course.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          leftIcon={Plus}
          onClick={openAdd}
          disabled={disabled}
          data-testid="add-outcome-btn"
        >
          Add Outcome
        </Button>
      </div>

      {outcomes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D0C5] dark:border-white/[0.12] bg-[#FAF7F2] dark:bg-[#151413] p-10 text-center">
          <CheckCircle2 className="w-8 h-8 text-[#5B3E57] dark:text-[#D1A7CC] mx-auto mb-3 opacity-80" />
          <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">
            No learning outcomes added yet
          </h3>
          <p className="text-xs text-[#756E64] dark:text-[#A69F94] mt-1 max-w-md mx-auto">
            Add at least one clear learning outcome (e.g., &ldquo;Design idempotent Kafka consumers&rdquo;) to help students evaluate your course.
          </p>
          <Button type="button" variant="secondary" size="sm" leftIcon={Plus} onClick={openAdd} className="mt-4">
            Add First Outcome
          </Button>
        </div>
      ) : (
        <ul className="space-y-3" data-testid="outcomes-list">
          {outcomes.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/[0.08]"
            >
              <div className="flex items-start gap-3 min-w-0">
                <CheckCircle2 className="w-5 h-5 text-[#2B6747] dark:text-[#7AC49A] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#282521] dark:text-[#EDE8E1]">
                    {item.outcomeText}
                  </p>
                  {item.skillCategory && (
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#FAF7F2] dark:bg-[#272523] text-[#635E56] dark:text-[#A69F94] border border-[#E3DCD3] dark:border-white/[0.06]">
                      {item.skillCategory}
                    </span>
                  )}
                </div>
              </div>

              {!disabled && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-2 rounded-lg text-[#635E56] hover:text-[#5B3E57] hover:bg-[#FAF7F2] dark:hover:bg-[#272523]"
                    aria-label="Edit outcome"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteOutcome(item.id)}
                    className="p-2 rounded-lg text-[#635E56] hover:text-[#9B3835] hover:bg-[#FBF0F0] dark:hover:bg-[#2B1B1B]"
                    aria-label="Delete outcome"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="pt-4 border-t border-[#E3DCD3] dark:border-white/[0.08] flex justify-end">
        <Button type="button" variant="primary" rightIcon={ArrowRight} onClick={onContinue}>
          Continue to Requirements
        </Button>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Learning Outcome' : 'Add Learning Outcome'}
        subtitle="Describe a specific skill or capability students will gain"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="outcome-modal-form"
              variant="primary"
              isLoading={saving}
              data-testid="save-outcome-btn"
            >
              {editingItem ? 'Save Changes' : 'Add Outcome'}
            </Button>
          </>
        }
      >
        <form id="outcome-modal-form" onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
              Learning Outcome <span className="text-[#9B3835]">*</span>
            </label>
            <textarea
              rows={3}
              value={outcomeText}
              onChange={(e) => setOutcomeText(e.target.value)}
              data-testid="outcome-text-input"
              placeholder="e.g., Build and deploy resilient Spring Boot microservices with distributed tracing"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
              Skill Category (Optional)
            </label>
            <input
              type="text"
              maxLength={50}
              value={skillCategory}
              onChange={(e) => setSkillCategory(e.target.value)}
              placeholder="e.g., Architecture, DevOps, Testing"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
            />
          </div>

          {error && <p className="text-xs text-[#9B3835]">{error}</p>}
        </form>
      </Modal>
    </div>
  );
};

export default LearningOutcomesEditor;
