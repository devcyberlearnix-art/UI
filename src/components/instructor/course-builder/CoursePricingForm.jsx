import React, { useState } from 'react';
import { DollarSign, Crown, ArrowRight, AlertCircle, Info } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import Modal from '../../../design-system/primitives/Modal';
import { validatePricing } from './courseValidation';

export const CoursePricingForm = ({
  course,
  onChange,
  onSaveAndContinue,
  isSaving,
  disabled,
}) => {
  const [confirmTierModal, setConfirmTierModal] = useState(null); // { nextFree: boolean }
  const isFree = Number(course.price || 0) === 0;
  const errors = validatePricing(course);

  const handleToggleTier = (wantFree) => {
    if (disabled) return;
    if (wantFree && !isFree) {
      setConfirmTierModal({ nextFree: true });
    } else if (!wantFree && isFree) {
      onChange({ price: 29.99 });
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E3DCD3] dark:border-white/[0.08] pb-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A6B56] dark:text-[#D9A48F] mb-1.5">
          <DollarSign className="w-3.5 h-3.5" />
          <span>Step 5 • Monetization</span>
        </div>
        <h2 className="text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
          Pricing & Access
        </h2>
        <p className="text-sm text-[#635E56] dark:text-[#A69F94] mt-1">
          Choose whether your course is free or paid. Promotional coupons are managed separately via the Coupon Service.
        </p>
      </div>

      {/* Access Mode */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleToggleTier(true)}
          data-testid="pricing-free-btn"
          className={`p-5 rounded-2xl border text-left transition-all ${
            isFree
              ? 'bg-[#F2ECF1] dark:bg-[#2B242A] border-[#5B3E57] dark:border-[#D1A7CC] ring-1 ring-[#5B3E57]'
              : 'bg-[#FFFEFA] dark:bg-[#151413] border-[#E3DCD3] dark:border-white/[0.08]'
          }`}
        >
          <div className="text-base font-bold text-[#282521] dark:text-[#EDE8E1]">Free Course</div>
          <p className="text-xs text-[#635E56] dark:text-[#A69F94] mt-1">
            Open enrollment for all students at $0.00.
          </p>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => handleToggleTier(false)}
          data-testid="pricing-paid-btn"
          className={`p-5 rounded-2xl border text-left transition-all ${
            !isFree
              ? 'bg-[#F2ECF1] dark:bg-[#2B242A] border-[#5B3E57] dark:border-[#D1A7CC] ring-1 ring-[#5B3E57]'
              : 'bg-[#FFFEFA] dark:bg-[#151413] border-[#E3DCD3] dark:border-white/[0.08]'
          }`}
        >
          <div className="text-base font-bold text-[#282521] dark:text-[#EDE8E1]">Paid Course</div>
          <p className="text-xs text-[#635E56] dark:text-[#A69F94] mt-1">
            Set a tuition price in USD processed through checkout.
          </p>
        </button>
      </div>

      {/* Price Input */}
      {!isFree && (
        <div className="space-y-2 max-w-sm">
          <label
            htmlFor="course-price-input"
            className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]"
          >
            Course Price (USD) <span className="text-[#9B3835]">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#635E56]">
              $
            </span>
            <input
              id="course-price-input"
              data-testid="course-price-input"
              type="number"
              min="0"
              step="0.01"
              value={course.price ?? ''}
              disabled={disabled}
              onChange={(e) => onChange({ price: e.target.value === '' ? '' : Number(e.target.value) })}
              className="w-full pl-8 pr-4 py-3 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm font-mono text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57]"
            />
          </div>
          {errors.price && (
            <p className="flex items-center gap-1 text-xs text-[#9B3835]" role="alert">
              <AlertCircle className="w-3.5 h-3.5" /> {errors.price}
            </p>
          )}
        </div>
      )}

      {/* Premium Toggle */}
      <div className="p-5 rounded-2xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FAF7F2] dark:bg-[#151413] flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F2ECF1] dark:bg-[#2B242A] text-[#5B3E57] dark:text-[#D1A7CC] flex items-center justify-center shrink-0">
            <Crown className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">
              Premium Catalog Tier
            </div>
            <p className="text-xs text-[#635E56] dark:text-[#A69F94] mt-0.5">
              Mark this course as a flagship Premium offering in catalog filters.
            </p>
          </div>
        </div>
        <input
          type="checkbox"
          checked={Boolean(course.premium)}
          disabled={disabled}
          onChange={(e) => onChange({ premium: e.target.checked })}
          data-testid="course-premium-checkbox"
          className="w-5 h-5 accent-[#5B3E57] rounded cursor-pointer"
          aria-label="Mark as Premium course"
        />
      </div>

      <div className="flex items-start gap-2.5 p-4 rounded-xl bg-[#FAF7F2] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/[0.08] text-xs text-[#635E56] dark:text-[#A69F94]">
        <Info className="w-4 h-4 text-[#5B3E57] dark:text-[#D1A7CC] shrink-0 mt-0.5" />
        <span>
          Discounts and promotional codes are enforced by the backend Coupon & Payment services and cannot be overridden here.
        </span>
      </div>

      <div className="pt-4 border-t border-[#E3DCD3] dark:border-white/[0.08] flex justify-end">
        <Button
          type="button"
          variant="primary"
          isLoading={isSaving}
          disabled={Object.keys(errors).length > 0}
          rightIcon={ArrowRight}
          onClick={onSaveAndContinue}
          data-testid="pricing-save-continue-btn"
        >
          Save & Continue
        </Button>
      </div>

      <Modal
        isOpen={Boolean(confirmTierModal)}
        onClose={() => setConfirmTierModal(null)}
        title="Switch to Free Course?"
        subtitle="Changing to Free will set the course price to $0.00."
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setConfirmTierModal(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                onChange({ price: 0 });
                setConfirmTierModal(null);
              }}
            >
              Confirm Free ($0.00)
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#635E56] dark:text-[#A69F94]">
          Any student will be able to enroll without checkout once published. You can switch back to a paid price at any time before publication.
        </p>
      </Modal>
    </div>
  );
};

export default CoursePricingForm;
