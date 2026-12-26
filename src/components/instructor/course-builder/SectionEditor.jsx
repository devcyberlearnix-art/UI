import React, { useEffect, useState } from 'react';
import Button from '../../../design-system/primitives/Button';
import Modal from '../../../design-system/primitives/Modal';

export const SectionEditor = ({
  isOpen,
  initialSection,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTitle(initialSection?.title || '');
      setDescription(initialSection?.description || '');
      setError('');
    }
  }, [isOpen, initialSection]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Section title is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
      });
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to save section.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialSection ? 'Edit Section' : 'Add Section'}
      subtitle="Organize your curriculum into clear thematic modules"
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="section-editor-form"
            variant="primary"
            isLoading={saving}
            data-testid="save-section-btn"
          >
            {initialSection ? 'Save Section' : 'Create Section'}
          </Button>
        </>
      }
    >
      <form id="section-editor-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
            Section Title <span className="text-[#9B3835]">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            data-testid="section-title-input"
            placeholder="e.g., Module 1: Event-Driven Architecture Foundations"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
            Section Description (Optional)
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            data-testid="section-description-input"
            placeholder="Briefly explain what students will learn in this section..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
          />
        </div>

        {error && <p className="text-xs text-[#9B3835]">{error}</p>}
      </form>
    </Modal>
  );
};

export default SectionEditor;
