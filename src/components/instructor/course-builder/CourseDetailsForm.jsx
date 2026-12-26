import React, { useRef, useState } from 'react';
import { Bold, Italic, List, ListOrdered, AlertCircle, ArrowRight, FileText } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import { CourseMediaUploader } from './CourseMediaUploader';
import { COURSE_CONSTRAINTS, validateDetails } from './courseValidation';

export const CourseDetailsForm = ({
  course,
  onChange,
  onUploadError,
  onSaveAndContinue,
  isSaving,
  disabled,
}) => {
  const [touched, setTouched] = useState(false);
  const textareaRef = useRef(null);
  const errors = validateDetails(course);

  const insertFormat = (prefix, suffix = '') => {
    const el = textareaRef.current;
    if (!el || disabled) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const current = course.description || '';
    const selected = current.slice(start, end) || 'text';
    const next = current.slice(0, start) + prefix + selected + suffix + current.slice(end);
    if (next.length <= COURSE_CONSTRAINTS.DESCRIPTION_MAX) {
      onChange({ description: next });
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
      });
    }
  };

  const descLen = (course.description || '').length;

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E3DCD3] dark:border-white/[0.08] pb-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A6B56] dark:text-[#D9A48F] mb-1.5">
          <FileText className="w-3.5 h-3.5" />
          <span>Step 2 • Narrative & Visuals</span>
        </div>
        <h2 className="text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
          Course Description & Cover Media
        </h2>
        <p className="text-sm text-[#635E56] dark:text-[#A69F94] mt-1">
          Write a compelling course overview and upload your course thumbnail and optional preview video.
        </p>
      </div>

      {/* Description Editor */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="course-description-input"
            className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]"
          >
            Course Description <span className="text-[#9B3835]">*</span>
          </label>
          <span
            className={`text-xs font-mono ${
              descLen > COURSE_CONSTRAINTS.DESCRIPTION_MAX
                ? 'text-[#9B3835]'
                : 'text-[#756E64] dark:text-[#A69F94]'
            }`}
          >
            {descLen}/{COURSE_CONSTRAINTS.DESCRIPTION_MAX}
          </span>
        </div>

        <div className="rounded-2xl border border-[#D8D0C5] dark:border-white/[0.12] bg-[#FFFEFA] dark:bg-[#151413] overflow-hidden focus-within:border-[#5B3E57] focus-within:ring-2 focus-within:ring-[#5B3E57]/20">
          {/* Clean Markdown Toolbar */}
          <div className="flex items-center gap-1 px-3 py-2 border-b border-[#E3DCD3] dark:border-white/[0.08] bg-[#FAF7F2] dark:bg-[#1D1C1A]">
            <button
              type="button"
              onClick={() => insertFormat('**', '**')}
              disabled={disabled}
              className="p-1.5 rounded-lg text-[#4F4A43] dark:text-[#A69F94] hover:bg-[#EAE5DC] dark:hover:bg-[#272523]"
              title="Bold"
              aria-label="Bold"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertFormat('_', '_')}
              disabled={disabled}
              className="p-1.5 rounded-lg text-[#4F4A43] dark:text-[#A69F94] hover:bg-[#EAE5DC] dark:hover:bg-[#272523]"
              title="Italic"
              aria-label="Italic"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertFormat('\n- ', '')}
              disabled={disabled}
              className="p-1.5 rounded-lg text-[#4F4A43] dark:text-[#A69F94] hover:bg-[#EAE5DC] dark:hover:bg-[#272523]"
              title="Bulleted list"
              aria-label="Bulleted list"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertFormat('\n1. ', '')}
              disabled={disabled}
              className="p-1.5 rounded-lg text-[#4F4A43] dark:text-[#A69F94] hover:bg-[#EAE5DC] dark:hover:bg-[#272523]"
              title="Numbered list"
              aria-label="Numbered list"
            >
              <ListOrdered className="w-4 h-4" />
            </button>
            <span className="ml-auto text-[11px] text-[#756E64] dark:text-[#A69F94]">
              Plain text / Markdown compatible
            </span>
          </div>

          <textarea
            ref={textareaRef}
            id="course-description-input"
            data-testid="course-description-input"
            rows={7}
            value={course.description || ''}
            onChange={(e) => {
              setTouched(true);
              onChange({ description: e.target.value });
            }}
            onBlur={() => setTouched(true)}
            disabled={disabled}
            placeholder="Describe what students will build, why this course matters, and how the curriculum is structured..."
            className="w-full p-4 bg-transparent text-sm text-[#282521] dark:text-[#EDE8E1] placeholder-[#756E64]/60 focus:outline-none resize-y"
          />
        </div>

        {touched && errors.description && (
          <p className="flex items-center gap-1.5 text-xs text-[#9B3835]" role="alert">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errors.description}</span>
          </p>
        )}
      </div>

      {/* Media Uploaders */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pt-2">
        <CourseMediaUploader
          type="image"
          label="Course Thumbnail"
          helperText="Displayed on course cards and the catalog page."
          value={course.thumbnail || ''}
          onChange={(url) => onChange({ thumbnail: url })}
          onUploadError={onUploadError}
          disabled={disabled}
          testIdPrefix="thumbnail"
        />

        <CourseMediaUploader
          type="video"
          label="Promotional Preview Video (Optional)"
          helperText="A 1–3 minute introduction shown on the course landing page."
          value={course.previewVideoUrl || ''}
          onChange={(url) => onChange({ previewVideoUrl: url })}
          onUploadError={onUploadError}
          disabled={disabled}
          testIdPrefix="preview-video"
        />
      </div>

      <div className="pt-4 border-t border-[#E3DCD3] dark:border-white/[0.08] flex items-center justify-end">
        <Button
          type="button"
          variant="primary"
          isLoading={isSaving}
          rightIcon={ArrowRight}
          onClick={() => {
            setTouched(true);
            if (Object.keys(errors).length === 0) onSaveAndContinue?.();
          }}
          data-testid="details-save-continue-btn"
        >
          Save & Continue
        </Button>
      </div>
    </div>
  );
};

export default CourseDetailsForm;
