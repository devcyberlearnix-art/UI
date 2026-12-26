import React, { useState } from 'react';
import { Sparkles, Tag, Plus, X, Grid, AlertCircle, ArrowRight } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import Modal from '../../../design-system/primitives/Modal';
import {
  CATEGORIES,
  COURSE_CONSTRAINTS,
  LANGUAGES,
  LEVELS,
  validateOverview,
} from './courseValidation';

export const CourseOverviewForm = ({
  course,
  onChange,
  onSaveAndContinue,
  isSaving,
  disabled,
}) => {
  const [touched, setTouched] = useState({});
  const [tagInput, setTagInput] = useState('');
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);

  const errors = validateOverview(course);

  const handleFieldChange = (field, value) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    onChange({ [field]: value });
  };

  const addTag = () => {
    const clean = tagInput.trim();
    if (!clean) return;
    const existing = course.tags || [];
    if (!existing.includes(clean) && existing.length < 10) {
      onChange({ tags: [...existing, clean] });
    }
    setTagInput('');
  };

  const removeTag = (tag) => {
    onChange({ tags: (course.tags || []).filter((t) => t !== tag) });
  };

  const handleContinue = (e) => {
    e.preventDefault();
    setTouched({ title: true, subtitle: true, category: true, level: true, language: true });
    if (Object.keys(errors).length > 0) return;
    onSaveAndContinue?.();
  };

  const titleLen = (course.title || '').length;
  const subtitleLen = (course.subtitle || '').length;

  return (
    <form onSubmit={handleContinue} className="space-y-8" noValidate>
      <div className="border-b border-[#E3DCD3] dark:border-white/[0.08] pb-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A6B56] dark:text-[#D9A48F] mb-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Step 1 • Foundation</span>
        </div>
        <h2 className="text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
          Course Overview
        </h2>
        <p className="text-sm text-[#635E56] dark:text-[#A69F94] mt-1">
          Define a clear, searchable identity for your course. You can refine these details anytime while in draft.
        </p>
      </div>

      {/* Course Title */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="course-title-input"
            className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]"
          >
            Course Title <span className="text-[#9B3835]">*</span>
          </label>
          <span
            className={`text-xs font-mono ${
              titleLen > COURSE_CONSTRAINTS.TITLE_MAX
                ? 'text-[#9B3835]'
                : 'text-[#756E64] dark:text-[#A69F94]'
            }`}
          >
            {titleLen}/{COURSE_CONSTRAINTS.TITLE_MAX}
          </span>
        </div>
        <input
          id="course-title-input"
          data-testid="course-title-input"
          type="text"
          value={course.title || ''}
          onChange={(e) => handleFieldChange('title', e.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, title: true }))}
          disabled={disabled}
          placeholder="e.g., Designing Fault-Tolerant Distributed Systems with Kafka"
          className={`w-full px-4 py-3 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border text-sm text-[#282521] dark:text-[#EDE8E1] placeholder-[#756E64]/60 focus:outline-none focus:ring-2 transition-all ${
            touched.title && errors.title
              ? 'border-[#9B3835] focus:ring-[#9B3835]/20'
              : 'border-[#D8D0C5] dark:border-white/[0.12] focus:border-[#5B3E57] focus:ring-[#5B3E57]/20'
          }`}
        />
        {touched.title && errors.title ? (
          <p className="flex items-center gap-1.5 text-xs text-[#9B3835]" role="alert">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errors.title}</span>
          </p>
        ) : (
          <p className="text-xs text-[#756E64] dark:text-[#A69F94]">
            Tip: Combine the core skill and concrete outcome (3–100 characters).
          </p>
        )}
      </div>

      {/* Subtitle */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="course-subtitle-input"
            className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]"
          >
            Course Subtitle
          </label>
          <span className="text-xs font-mono text-[#756E64] dark:text-[#A69F94]">
            {subtitleLen}/{COURSE_CONSTRAINTS.SUBTITLE_MAX}
          </span>
        </div>
        <input
          id="course-subtitle-input"
          data-testid="course-subtitle-input"
          type="text"
          value={course.subtitle || ''}
          onChange={(e) => handleFieldChange('subtitle', e.target.value)}
          disabled={disabled}
          placeholder="e.g., Master partitioning, consumer groups, idempotency, and production observability"
          className="w-full px-4 py-3 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1] placeholder-[#756E64]/60 focus:outline-none focus:border-[#5B3E57] focus:ring-2 focus:ring-[#5B3E57]/20 transition-all"
        />
        {errors.subtitle && (
          <p className="text-xs text-[#9B3835]" role="alert">
            {errors.subtitle}
          </p>
        )}
      </div>

      {/* Category & Language */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="course-category-select"
              className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]"
            >
              Category <span className="text-[#9B3835]">*</span>
            </label>
            <button
              type="button"
              onClick={() => setCategoryModalOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B3E57] dark:text-[#D1A7CC] hover:underline"
            >
              <Grid className="w-3 h-3" /> Browse categories
            </button>
          </div>
          <select
            id="course-category-select"
            data-testid="course-category-select"
            value={course.category || ''}
            onChange={(e) => handleFieldChange('category', e.target.value)}
            disabled={disabled}
            className="w-full px-4 py-3 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57] focus:ring-2 focus:ring-[#5B3E57]/20"
          >
            <option value="">Select a category...</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {touched.category && errors.category && (
            <p className="text-xs text-[#9B3835]" role="alert">
              {errors.category}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="course-language-select"
            className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]"
          >
            Primary Language
          </label>
          <select
            id="course-language-select"
            data-testid="course-language-select"
            value={course.language || 'English'}
            onChange={(e) => handleFieldChange('language', e.target.value)}
            disabled={disabled}
            className="w-full px-4 py-3 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57] focus:ring-2 focus:ring-[#5B3E57]/20"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Difficulty Level */}
      <div className="space-y-3">
        <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
          Difficulty Level
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LEVELS.map((lvl) => {
            const selected = (course.level || 'BEGINNER').toUpperCase() === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                disabled={disabled}
                onClick={() => handleFieldChange('level', lvl.id)}
                data-testid={`level-option-${lvl.id}`}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  selected
                    ? 'bg-[#F2ECF1] dark:bg-[#2B242A] border-[#5B3E57] dark:border-[#D1A7CC] ring-1 ring-[#5B3E57] dark:ring-[#D1A7CC]'
                    : 'bg-[#FFFEFA] dark:bg-[#151413] border-[#E3DCD3] dark:border-white/[0.08] hover:border-[#C8BFB2]'
                }`}
              >
                <div className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">
                  {lvl.label}
                </div>
                <div className="text-xs text-[#756E64] dark:text-[#A69F94] mt-0.5">
                  {lvl.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <label
          htmlFor="course-tag-input"
          className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]"
        >
          Topic Tags <span className="text-xs font-normal text-[#756E64]">(up to 10)</span>
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="w-4 h-4 text-[#756E64] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="course-tag-input"
              type="text"
              value={tagInput}
              disabled={disabled}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="Add a topic tag (e.g., Spring Boot, Docker) and press Enter"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57]"
            />
          </div>
          <Button type="button" variant="secondary" onClick={addTag} disabled={disabled} leftIcon={Plus}>
            Add
          </Button>
        </div>

        {(course.tags || []).length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {course.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#FAF7F2] dark:bg-[#272523] border border-[#E3DCD3] dark:border-white/[0.08] text-[#282521] dark:text-[#EDE8E1]"
              >
                <span>{tag}</span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="text-[#756E64] hover:text-[#9B3835]"
                    aria-label={`Remove tag ${tag}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Action */}
      <div className="pt-4 border-t border-[#E3DCD3] dark:border-white/[0.08] flex items-center justify-end gap-3">
        <Button
          type="submit"
          variant="primary"
          isLoading={isSaving}
          rightIcon={ArrowRight}
          data-testid="overview-save-continue-btn"
        >
          Save & Continue
        </Button>
      </div>

      {/* Category Selection Modal */}
      <Modal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        title="Select Course Category"
        subtitle="Choose the primary discipline that best fits your curriculum"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CATEGORIES.map((cat) => {
            const active = course.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  handleFieldChange('category', cat);
                  setCategoryModalOpen(false);
                }}
                className={`p-3.5 rounded-xl border text-left text-sm font-semibold transition-all ${
                  active
                    ? 'bg-[#F2ECF1] dark:bg-[#2B242A] border-[#5B3E57] text-[#5B3E57] dark:text-[#D1A7CC]'
                    : 'bg-[#FAF7F2] dark:bg-[#151413] border-[#E3DCD3] dark:border-white/[0.08] hover:border-[#5B3E57]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </Modal>
    </form>
  );
};

export default CourseOverviewForm;
