import React from 'react';
import { CheckCircle2, AlertCircle, Send, ArrowRight, Clock, ShieldCheck } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import { CourseStatusBadge } from './CourseStatusBadge';

export const CourseSubmissionChecklist = ({
  course,
  readiness,
  onNavigateToStep,
  onOpenSubmitDialog,
  isSubmitting,
}) => {
  const normalizedStatus = String(course.status || 'DRAFT').toUpperCase();
  const isPending = normalizedStatus === 'PENDING_REVIEW';
  const isPublished = normalizedStatus === 'PUBLISHED';
  const isArchived = normalizedStatus === 'ARCHIVED';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3DCD3] dark:border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A6B56] dark:text-[#D9A48F] mb-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Step 11 • Final Verification</span>
          </div>
          <h2 className="text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
            Review & Submission
          </h2>
          <p className="text-sm text-[#635E56] dark:text-[#A69F94] mt-1">
            Verify all required milestones before submitting your course for administrative approval.
          </p>
        </div>

        <CourseStatusBadge status={course.status} />
      </div>

      {/* Status Banner */}
      {isPending && (
        <div
          data-testid="pending-review-banner"
          className="p-5 rounded-2xl border border-[#EBD5B3] bg-[#FDF6EC] dark:bg-[#2D2418] dark:border-[#935E1E]/40 flex items-start gap-3"
        >
          <Clock className="w-5 h-5 text-[#935E1E] dark:text-[#E5B87A] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">
              Course is Pending Admin Review
            </h3>
            <p className="text-xs text-[#635E56] dark:text-[#A69F94] mt-1">
              Your course has been submitted and is awaiting administrator approval before it goes live in the catalog.
            </p>
          </div>
        </div>
      )}

      {isPublished && (
        <div className="p-5 rounded-2xl border border-[#C5DFD0] bg-[#EEF6F1] dark:bg-[#192820] dark:border-[#2B6747]/40 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#2B6747] dark:text-[#7AC49A] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">
              Course is Published
            </h3>
            <p className="text-xs text-[#635E56] dark:text-[#A69F94] mt-1">
              This course is live and visible to students in the ASIVO catalog.
            </p>
          </div>
        </div>
      )}

      {isArchived && (
        <div className="p-5 rounded-2xl border border-[#EAC8C7] bg-[#FBF0F0] dark:bg-[#2B1B1B] dark:border-[#9B3835]/40 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#9B3835] dark:text-[#E08986] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">
              Course Returned / Archived
            </h3>
            <p className="text-xs text-[#635E56] dark:text-[#A69F94] mt-1">
              This course was archived or returned from review. You can make updates and resubmit for review.
            </p>
          </div>
        </div>
      )}

      {/* Checklist */}
      <div className="space-y-3" data-testid="readiness-checklist">
        {readiness.items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/[0.08]"
          >
            <div className="flex items-start gap-3 min-w-0">
              {item.completed ? (
                <CheckCircle2 className="w-5 h-5 text-[#2B6747] dark:text-[#7AC49A] shrink-0 mt-0.5" />
              ) : (
                <AlertCircle
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    item.required ? 'text-[#9B3835]' : 'text-[#935E1E]'
                  }`}
                />
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
                    {item.label}
                  </span>
                  {item.required && !item.completed && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FBF0F0] text-[#9B3835]">
                      REQUIRED
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#635E56] dark:text-[#A69F94] mt-0.5">{item.detail}</p>
              </div>
            </div>

            {!item.completed && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                rightIcon={ArrowRight}
                onClick={() => onNavigateToStep(item.stepIndex)}
                className="shrink-0 self-end sm:self-center"
              >
                Fix
              </Button>
            )}
          </div>
        ))}
      </div>

      {/* Submit Action */}
      <div className="pt-4 border-t border-[#E3DCD3] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[#635E56] dark:text-[#A69F94]">
          {readiness.allRequiredPassed
            ? 'All required milestones are complete. Ready to submit for admin review.'
            : 'Complete all required milestones above before submitting for review.'}
        </p>

        <Button
          type="button"
          variant="primary"
          size="lg"
          leftIcon={Send}
          isLoading={isSubmitting}
          disabled={!readiness.allRequiredPassed || isPending || isPublished}
          onClick={onOpenSubmitDialog}
          data-testid="open-submit-review-btn"
        >
          {isPending ? 'Submitted for Review' : isPublished ? 'Published' : 'Submit for Review'}
        </Button>
      </div>
    </div>
  );
};

export default CourseSubmissionChecklist;
