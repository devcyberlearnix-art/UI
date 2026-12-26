import React from 'react';
import { ArrowLeft, Eye, Save, Send, Menu, Check, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import { CourseStatusBadge } from './CourseStatusBadge';

export const CourseCreationHeader = ({
  courseTitle,
  courseStatus,
  saveState, // 'idle' | 'saving' | 'saved' | 'error' | 'unsaved'
  lastSavedAt,
  isSubmitting,
  canSubmit,
  onBack,
  onPreview,
  onSaveDraft,
  onSubmitForReview,
  onToggleMobileNav,
}) => {
  const renderSaveIndicator = () => {
    switch (saveState) {
      case 'saving':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#635E56] dark:text-[#A69F94]">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5B3E57] dark:text-[#D1A7CC]" />
            Saving...
          </span>
        );
      case 'saved':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2B6747] dark:text-[#7AC49A]">
            <Check className="w-3.5 h-3.5" />
            Saved{lastSavedAt ? ` at ${lastSavedAt}` : ''}
          </span>
        );
      case 'error':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9B3835] dark:text-[#E08986]">
            <AlertCircle className="w-3.5 h-3.5" />
            Save failed
          </span>
        );
      case 'unsaved':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#935E1E] dark:text-[#E5B87A]">
            Unsaved changes
          </span>
        );
      default:
        return (
          <span className="text-xs text-[#756E64] dark:text-[#A69F94]">
            Draft workspace
          </span>
        );
    }
  };

  const normalizedStatus = String(courseStatus || 'DRAFT').toUpperCase();
  const isPendingOrPublished = normalizedStatus === 'PENDING_REVIEW' || normalizedStatus === 'PUBLISHED';

  return (
    <header className="sticky top-0 z-30 border-b border-[#E3DCD3] dark:border-white/[0.08] bg-[#FFFEFA]/95 dark:bg-[#1D1C1A]/95 backdrop-blur-md">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand, Back, Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileNav}
            className="lg:hidden p-2 rounded-lg border border-[#E3DCD3] dark:border-white/[0.08] text-[#282521] dark:text-[#EDE8E1] hover:bg-[#FAF7F2] dark:hover:bg-[#272523]"
            aria-label="Toggle step navigation"
          >
            <Menu className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#635E56] dark:text-[#A69F94] hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">My Courses</span>
          </button>

          <div className="h-5 w-px bg-[#E3DCD3] dark:bg-white/[0.1] hidden sm:block" />

          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F2ECF1] dark:bg-[#2B242A] text-[#5B3E57] dark:text-[#D1A7CC] text-xs font-bold tracking-wider shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ASIVO STUDIO</span>
          </div>

          <div className="min-w-0 flex items-center gap-2.5">
            <h1 className="text-sm sm:text-base font-bold text-[#282521] dark:text-[#EDE8E1] truncate max-w-[180px] sm:max-w-[320px]">
              {courseTitle?.trim() || 'Untitled Course'}
            </h1>
            <CourseStatusBadge status={courseStatus} className="hidden sm:inline-flex" />
          </div>
        </div>

        {/* Right: Save Status & Primary Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden xl:block mr-2" data-testid="autosave-status">
            {renderSaveIndicator()}
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={onPreview}
            leftIcon={Eye}
            className="hidden sm:inline-flex"
            data-testid="header-preview-btn"
          >
            Preview
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={onSaveDraft}
            isLoading={saveState === 'saving'}
            leftIcon={Save}
            data-testid="header-save-draft-btn"
          >
            <span className="hidden sm:inline">Save Draft</span>
            <span className="sm:hidden">Save</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={onSubmitForReview}
            isLoading={isSubmitting}
            disabled={isPendingOrPublished || !canSubmit}
            leftIcon={Send}
            data-testid="header-submit-review-btn"
          >
            <span className="hidden md:inline">
              {normalizedStatus === 'PENDING_REVIEW'
                ? 'In Review'
                : normalizedStatus === 'PUBLISHED'
                ? 'Published'
                : 'Submit for Review'}
            </span>
            <span className="md:hidden">Submit</span>
          </Button>
        </div>
      </div>
    </header>
  );
};

export default CourseCreationHeader;
