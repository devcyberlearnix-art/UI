import React, { useState } from 'react';
import { Monitor, Smartphone, CheckCircle2, Play, Lock, ArrowRight, Eye, HelpCircle } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import { CourseStatusBadge } from './CourseStatusBadge';

export const CoursePreview = ({
  course,
  instructorName,
  outcomes = [],
  requirements = [],
  sections = [],
  faqs = [],
  onContinue,
}) => {
  const [viewport, setViewport] = useState('desktop'); // 'desktop' | 'mobile'
  const totalLectures = sections.reduce((sum, s) => sum + (s.lectures?.length || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3DCD3] dark:border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A6B56] dark:text-[#D9A48F] mb-1.5">
            <Eye className="w-3.5 h-3.5" />
            <span>Step 10 • Student Experience</span>
          </div>
          <h2 className="text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
            Course Preview
          </h2>
          <p className="text-sm text-[#635E56] dark:text-[#A69F94] mt-1">
            Inspect how students will experience your course landing page before submitting for review.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-[#FAF7F2] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            data-testid="preview-desktop-btn"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewport === 'desktop'
                ? 'bg-[#5B3E57] text-white dark:bg-[#D1A7CC] dark:text-[#151413]'
                : 'text-[#635E56] dark:text-[#A69F94]'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" /> Desktop
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            data-testid="preview-mobile-btn"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewport === 'mobile'
                ? 'bg-[#5B3E57] text-white dark:bg-[#D1A7CC] dark:text-[#151413]'
                : 'text-[#635E56] dark:text-[#A69F94]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" /> Mobile
          </button>
        </div>
      </div>

      {/* Preview Frame */}
      <div className="flex justify-center">
        <div
          data-testid="course-preview-frame"
          className={`rounded-3xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#F5F2EC] dark:bg-[#151413] overflow-hidden shadow-sm transition-all ${
            viewport === 'mobile' ? 'w-full max-w-[390px]' : 'w-full'
          }`}
        >
          {/* Hero */}
          <div className="p-6 sm:p-8 bg-[#FFFEFA] dark:bg-[#1D1C1A] border-b border-[#E3DCD3] dark:border-white/[0.08]">
            <div className={`grid gap-6 ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'}`}>
              <div className={viewport === 'mobile' ? '' : 'lg:col-span-2 space-y-3'}>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F2ECF1] dark:bg-[#2B242A] text-[#5B3E57] dark:text-[#D1A7CC]">
                    {course.category || 'Uncategorized'}
                  </span>
                  <span className="text-xs text-[#756E64]">• {course.level || 'BEGINNER'}</span>
                  <span className="text-xs text-[#756E64]">• {course.language || 'English'}</span>
                  <CourseStatusBadge status={course.status} />
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-[#282521] dark:text-[#EDE8E1]">
                  {course.title || 'Untitled Course'}
                </h3>
                {course.subtitle && (
                  <p className="text-sm text-[#635E56] dark:text-[#A69F94]">{course.subtitle}</p>
                )}
                <p className="text-xs text-[#756E64] dark:text-[#A69F94]">
                  Created by <strong className="text-[#282521] dark:text-[#EDE8E1]">{instructorName}</strong>
                </p>
              </div>

              <div className="rounded-2xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FAF7F2] dark:bg-[#151413] overflow-hidden">
                <div className="aspect-video bg-[#EAE5DC] dark:bg-[#272523] flex items-center justify-center">
                  {course.thumbnail ? (
                    <img
                      src={
                        course.thumbnail.match(/drive\.google\.com\/uc\?id=([^&]+)/i)
                          ? `https://drive.google.com/thumbnail?id=${course.thumbnail.match(/drive\.google\.com\/uc\?id=([^&]+)/i)[1]}&sz=w1200`
                          : course.thumbnail
                      }
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-[#756E64]">No thumbnail uploaded</span>
                  )}
                </div>
                <div className="p-4 flex items-center justify-between">
                  <span className="text-xl font-bold text-[#282521] dark:text-[#EDE8E1]">
                    {Number(course.price || 0) === 0 ? 'Free' : `$${Number(course.price).toFixed(2)}`}
                  </span>
                  <span className="text-xs font-semibold text-[#5B3E57] dark:text-[#D1A7CC]">
                    {totalLectures} lecture{totalLectures === 1 ? '' : 's'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 sm:p-8 space-y-6">
            <div>
              <h4 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1] mb-2">
                About this course
              </h4>
              <p className="text-sm text-[#635E56] dark:text-[#A69F94] whitespace-pre-line">
                {course.description || 'No description provided yet.'}
              </p>
            </div>

            {outcomes.length > 0 && (
              <div className="p-5 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/[0.08]">
                <h4 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1] mb-3">
                  What you&apos;ll learn
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {outcomes.map((o) => (
                    <div key={o.id} className="flex items-start gap-2 text-xs text-[#4F4A43] dark:text-[#A69F94]">
                      <CheckCircle2 className="w-4 h-4 text-[#2B6747] shrink-0 mt-0.5" />
                      <span>{o.outcomeText}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {requirements.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1] mb-2">
                  Requirements
                </h4>
                <ul className="list-disc pl-5 space-y-1 text-xs text-[#635E56] dark:text-[#A69F94]">
                  {requirements.map((r) => (
                    <li key={r.id}>{r.requirementText}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h4 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1] mb-3">
                Curriculum ({sections.length} sections, {totalLectures} lectures)
              </h4>
              {sections.length === 0 ? (
                <p className="text-xs text-[#756E64]">No sections added yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {sections.map((s, idx) => (
                    <div
                      key={s.id}
                      className="rounded-xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FFFEFA] dark:bg-[#1D1C1A] p-4"
                    >
                      <div className="text-xs font-bold text-[#282521] dark:text-[#EDE8E1] mb-2">
                        {idx + 1}. {s.title}
                      </div>
                      <div className="space-y-1.5">
                        {(s.lectures || []).map((l) => (
                          <div
                            key={l.id}
                            className="flex items-center justify-between text-xs text-[#635E56] dark:text-[#A69F94]"
                          >
                            <span className="flex items-center gap-1.5">
                              {l.previewEnabled ? (
                                <Play className="w-3.5 h-3.5 text-[#5B3E57]" />
                              ) : (
                                <Lock className="w-3.5 h-3.5 opacity-50" />
                              )}
                              {l.title}
                            </span>
                            <span>{l.duration || 0}m</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {faqs.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1] mb-2 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-[#5B3E57]" /> FAQs
                </h4>
                <div className="space-y-2">
                  {faqs.map((f) => (
                    <div
                      key={f.id}
                      className="p-3 rounded-xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/[0.08]"
                    >
                      <div className="text-xs font-bold text-[#282521] dark:text-[#EDE8E1]">{f.question}</div>
                      <div className="text-xs text-[#635E56] dark:text-[#A69F94] mt-1">{f.answer}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#E3DCD3] dark:border-white/[0.08] flex justify-end">
        <Button type="button" variant="primary" rightIcon={ArrowRight} onClick={onContinue}>
          Proceed to Review & Publish
        </Button>
      </div>
    </div>
  );
};

export default CoursePreview;
