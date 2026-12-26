import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, LogIn, Send, Sparkles } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import Modal from '../../../design-system/primitives/Modal';

export const SubmitReviewDialog = ({
  isOpen,
  onClose,
  onConfirm,
  courseTitle,
  sectionsCount,
  lecturesCount,
  price,
  isSubmitting,
  apiError,
}) => {
  const [acknowledged, setAcknowledged] = useState(false);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Course for Review"
      subtitle="Administrative approval is required before publication"
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            leftIcon={Send}
            isLoading={isSubmitting}
            disabled={!acknowledged || isSubmitting}
            onClick={onConfirm}
            data-testid="confirm-submit-review-btn"
          >
            Submit for Review
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-[#FAF7F2] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/[0.08] space-y-2">
          <div className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">
            {courseTitle || 'Untitled Course'}
          </div>
          <div className="text-xs text-[#635E56] dark:text-[#A69F94]">
            {sectionsCount} section{sectionsCount === 1 ? '' : 's'} • {lecturesCount} lecture
            {lecturesCount === 1 ? '' : 's'} •{' '}
            {Number(price || 0) === 0 ? 'Free' : `$${Number(price).toFixed(2)}`}
          </div>
        </div>

        <p className="text-xs text-[#635E56] dark:text-[#A69F94] leading-relaxed">
          Once submitted, your course status changes to <strong>PENDING_REVIEW</strong>. An ASIVO administrator will review your curriculum, media, and pricing before publishing to students.
        </p>

        <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-xl border border-[#E3DCD3] dark:border-white/[0.08]">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            data-testid="submit-review-ack-checkbox"
            className="mt-0.5 w-4 h-4 accent-[#5B3E57]"
          />
          <span className="text-xs text-[#282521] dark:text-[#EDE8E1]">
            I confirm that all course content is original or properly licensed and ready for review.
          </span>
        </label>

        {apiError && (
          <p className="text-xs text-[#9B3835]" role="alert">
            {apiError}
          </p>
        )}
      </div>
    </Modal>
  );
};

export const SubmissionSuccessDialog = ({
  isOpen,
  onClose,
  onGoToCourses,
  courseTitle,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title="Course Submitted for Review"
    maxWidth="max-w-md"
    footer={
      <>
        <Button type="button" variant="ghost" onClick={onClose}>
          Stay in Studio
        </Button>
        <Button type="button" variant="primary" onClick={onGoToCourses} data-testid="go-to-my-courses-btn">
          View My Courses
        </Button>
      </>
    }
  >
    <div className="text-center space-y-3 py-2" data-testid="submission-success-dialog">
      <div className="w-12 h-12 rounded-2xl bg-[#EEF6F1] dark:bg-[#192820] text-[#2B6747] dark:text-[#7AC49A] flex items-center justify-center mx-auto">
        <CheckCircle2 className="w-6 h-6" />
      </div>
      <h4 className="text-base font-bold text-[#282521] dark:text-[#EDE8E1]">
        {courseTitle} is now Pending Review
      </h4>
      <p className="text-xs text-[#635E56] dark:text-[#A69F94]">
        Your course status has been updated in the backend. You can track approval progress from your Instructor Courses dashboard.
      </p>
    </div>
  </Modal>
);

export const UnsavedChangesDialog = ({ isOpen, onCancel, onConfirmLeave }) => (
  <Modal
    isOpen={isOpen}
    onClose={onCancel}
    title="Unsaved Changes"
    subtitle="You have edits that have not been saved to the server yet."
    maxWidth="max-w-md"
    footer={
      <>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Stay & Save
        </Button>
        <Button type="button" variant="danger" onClick={onConfirmLeave}>
          Leave Without Saving
        </Button>
      </>
    }
  >
    <div className="flex items-start gap-3 text-xs text-[#635E56] dark:text-[#A69F94]">
      <AlertTriangle className="w-5 h-5 text-[#935E1E] shrink-0" />
      <span>Leaving now may discard recent changes that failed or have not finished autosaving.</span>
    </div>
  </Modal>
);

export const UploadFailureDialog = ({ errorInfo, onClose }) => {
  const [retrying, setRetrying] = useState(false);

  return (
    <Modal
      isOpen={Boolean(errorInfo)}
      onClose={retrying ? undefined : onClose}
      title="Media Upload Failed"
      subtitle={errorInfo?.file?.name}
      maxWidth="max-w-md"
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={retrying}>
            Dismiss
          </Button>
          {errorInfo?.retry && (
            <Button
              type="button"
              variant="primary"
              leftIcon={RefreshCw}
              isLoading={retrying}
              disabled={retrying}
              data-testid="retry-upload-btn"
              onClick={async () => {
                if (retrying) return;
                setRetrying(true);
                const retryFn = errorInfo.retry;
                onClose();
                try {
                  await retryFn();
                } finally {
                  setRetrying(false);
                }
              }}
            >
              Retry Upload
            </Button>
          )}
        </>
      }
    >
      <p className="text-sm text-[#9B3835] dark:text-[#E08986]">
        {errorInfo?.message || "We couldn't upload this file. Your course information has been preserved. Please try again."}
      </p>
    </Modal>
  );
};

export const SessionExpirationDialog = ({ isOpen, onLogin }) => (
  <Modal
    isOpen={isOpen}
    onClose={() => {}}
    title="Session Expired"
    subtitle="Authentication is required to continue saving"
    maxWidth="max-w-md"
    footer={
      <Button type="button" variant="primary" leftIcon={LogIn} onClick={onLogin}>
        Sign In Again
      </Button>
    }
  >
    <p className="text-sm text-[#635E56] dark:text-[#A69F94]">
      Your authentication session has expired. Please sign in again to continue editing and saving your course.
    </p>
  </Modal>
);

export const ValidationErrorSummaryDialog = ({ isOpen, errors = [], onClose, onJumpToStep }) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title="Validation Summary"
    subtitle="Resolve the following items before continuing"
    maxWidth="max-w-lg"
    footer={
      <Button type="button" variant="primary" onClick={onClose}>
        Got It
      </Button>
    }
  >
    <ul className="space-y-2">
      {errors.map((err, i) => (
        <li
          key={i}
          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FBF0F0] dark:bg-[#2B1B1B] text-xs text-[#9B3835] dark:text-[#E08986]"
        >
          <span>{err.message}</span>
          {typeof err.stepIndex === 'number' && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onJumpToStep(err.stepIndex);
              }}
              className="font-bold underline shrink-0"
            >
              Go to step
            </button>
          )}
        </li>
      ))}
    </ul>
  </Modal>
);

export const CreateCourseStarterModal = ({ isOpen, onClose, onStartBlank }) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title="Start a New Course"
    subtitle="ASIVO Course Authoring Studio"
    maxWidth="max-w-md"
    footer={
      <Button type="button" variant="primary" onClick={onStartBlank}>
        Start Authoring
      </Button>
    }
  >
    <div className="flex items-start gap-3 text-sm text-[#635E56] dark:text-[#A69F94]">
      <Sparkles className="w-5 h-5 text-[#5B3E57] dark:text-[#D1A7CC] shrink-0 mt-0.5" />
      <p>
        Enter your course title, description, category, and pricing in Step 1 to create your persisted draft in the LMS backend. You can save and return at any time.
      </p>
    </div>
  </Modal>
);
