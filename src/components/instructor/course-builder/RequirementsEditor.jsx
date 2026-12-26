import React, { useState } from 'react';
import { ListChecks, Plus, Pencil, Trash2, ArrowRight } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import Modal from '../../../design-system/primitives/Modal';
import { REQUIREMENT_TYPES } from './courseValidation';

export const RequirementsEditor = ({
  requirements = [],
  onAddRequirement,
  onUpdateRequirement,
  onDeleteRequirement,
  onContinue,
  disabled,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [requirementType, setRequirementType] = useState('PREREQUISITE');
  const [requirementText, setRequirementText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const openAdd = () => {
    setEditingItem(null);
    setRequirementType('PREREQUISITE');
    setRequirementText('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setRequirementType(item.requirementType || 'PREREQUISITE');
    setRequirementText(item.requirementText || '');
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!requirementText.trim()) {
      setError('Requirement text is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editingItem) {
        await onUpdateRequirement(editingItem.id, {
          requirementType,
          requirementText: requirementText.trim(),
        });
      } else {
        await onAddRequirement({
          requirementType,
          requirementText: requirementText.trim(),
        });
      }
      setModalOpen(false);
    } catch (err) {
      setError(err?.message || 'Failed to save requirement.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3DCD3] dark:border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A6B56] dark:text-[#D9A48F] mb-1.5">
            <ListChecks className="w-3.5 h-3.5" />
            <span>Step 4 • Prerequisites & Audience</span>
          </div>
          <h2 className="text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
            Requirements & Target Audience
          </h2>
          <p className="text-sm text-[#635E56] dark:text-[#A69F94] mt-1">
            Specify prerequisites, required tools, target audience, and key benefits.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          leftIcon={Plus}
          onClick={openAdd}
          disabled={disabled}
          data-testid="add-requirement-btn"
        >
          Add Requirement
        </Button>
      </div>

      {requirements.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D0C5] dark:border-white/[0.12] bg-[#FAF7F2] dark:bg-[#151413] p-10 text-center">
          <ListChecks className="w-8 h-8 text-[#5B3E57] dark:text-[#D1A7CC] mx-auto mb-3 opacity-80" />
          <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">
            No requirements configured yet
          </h3>
          <p className="text-xs text-[#756E64] dark:text-[#A69F94] mt-1 max-w-md mx-auto">
            Let students know what prior knowledge, software, or experience is helpful before enrolling.
          </p>
          <Button type="button" variant="secondary" size="sm" leftIcon={Plus} onClick={openAdd} className="mt-4">
            Add First Requirement
          </Button>
        </div>
      ) : (
        <ul className="space-y-3" data-testid="requirements-list">
          {requirements.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/[0.08]"
            >
              <div className="space-y-1 min-w-0">
                <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#F2ECF1] dark:bg-[#2B242A] text-[#5B3E57] dark:text-[#D1A7CC]">
                  {REQUIREMENT_TYPES.find((t) => t.id === item.requirementType)?.label || item.requirementType}
                </span>
                <p className="text-sm font-medium text-[#282521] dark:text-[#EDE8E1]">
                  {item.requirementText}
                </p>
              </div>

              {!disabled && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-2 rounded-lg text-[#635E56] hover:text-[#5B3E57] hover:bg-[#FAF7F2] dark:hover:bg-[#272523]"
                    aria-label="Edit requirement"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRequirement(item.id)}
                    className="p-2 rounded-lg text-[#635E56] hover:text-[#9B3835] hover:bg-[#FBF0F0] dark:hover:bg-[#2B1B1B]"
                    aria-label="Delete requirement"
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
          Continue to Pricing
        </Button>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Requirement' : 'Add Requirement'}
        subtitle="Specify a prerequisite, tool, target audience, or course benefit"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="requirement-modal-form"
              variant="primary"
              isLoading={saving}
              data-testid="save-requirement-btn"
            >
              {editingItem ? 'Save Changes' : 'Add Requirement'}
            </Button>
          </>
        }
      >
        <form id="requirement-modal-form" onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
              Type <span className="text-[#9B3835]">*</span>
            </label>
            <select
              value={requirementType}
              onChange={(e) => setRequirementType(e.target.value)}
              data-testid="requirement-type-select"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
            >
              {REQUIREMENT_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
              Description <span className="text-[#9B3835]">*</span>
            </label>
            <textarea
              rows={3}
              value={requirementText}
              onChange={(e) => setRequirementText(e.target.value)}
              data-testid="requirement-text-input"
              placeholder="e.g., Basic familiarity with Java 17+ and RESTful APIs"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
            />
          </div>

          {error && <p className="text-xs text-[#9B3835]">{error}</p>}
        </form>
      </Modal>
    </div>
  );
};

export default RequirementsEditor;
