import React from 'react';
import {
  BookOpen,
  FileText,
  Image,
  DollarSign,
  Layers,
  FolderOpen,
  ClipboardCheck,
  HelpCircle,
  Eye,
  Send,
  CheckCircle2,
  X,
} from 'lucide-react';

export const STUDIO_STEPS = [
  { id: 'overview', label: 'Overview', desc: 'Title, category & level', icon: BookOpen },
  { id: 'details', label: 'Details & Media', desc: 'Description & cover media', icon: FileText },
  { id: 'outcomes', label: 'Learning Outcomes', desc: 'What students will master', icon: CheckCircle2 },
  { id: 'requirements', label: 'Requirements', desc: 'Prerequisites & audience', icon: Image },
  { id: 'pricing', label: 'Pricing & Access', desc: 'Free, paid & premium', icon: DollarSign },
  { id: 'curriculum', label: 'Curriculum', desc: 'Sections & lectures', icon: Layers },
  { id: 'materials', label: 'Learning Materials', desc: 'Downloads & references', icon: FolderOpen },
  { id: 'assessments', label: 'Assessments', desc: 'Quizzes & assignments', icon: ClipboardCheck },
  { id: 'faqs', label: 'FAQs', desc: 'Common student questions', icon: HelpCircle },
  { id: 'preview', label: 'Course Preview', desc: 'Student-facing view', icon: Eye },
  { id: 'publish', label: 'Review & Publish', desc: 'Readiness & submission', icon: Send },
];

export const CourseProgressIndicator = ({ percentComplete, completedRequired, requiredCount }) => (
  <div className="p-4 rounded-2xl bg-[#FAF7F2] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/[0.08]">
    <div className="flex items-center justify-between text-xs font-semibold mb-2">
      <span className="text-[#635E56] dark:text-[#A69F94]">Readiness Progress</span>
      <span className="text-[#5B3E57] dark:text-[#D1A7CC] font-mono">{percentComplete}%</span>
    </div>
    <div className="w-full h-2 rounded-full bg-[#E3DCD3] dark:bg-white/[0.08] overflow-hidden">
      <div
        className="h-full bg-[#5B3E57] dark:bg-[#D1A7CC] transition-all duration-300"
        style={{ width: `${percentComplete}%` }}
      />
    </div>
    <p className="text-[11px] text-[#756E64] dark:text-[#A69F94] mt-2">
      {completedRequired} of {requiredCount} required milestones completed
    </p>
  </div>
);

export const CourseCreationSidebar = ({
  activeStep,
  onSelectStep,
  stepCompletion = {},
  readiness,
  mobileOpen,
  onCloseMobile,
}) => {
  const navContent = (
    <div className="flex flex-col h-full gap-5">
      <CourseProgressIndicator
        percentComplete={readiness?.percentComplete ?? 0}
        completedRequired={readiness?.completedRequired ?? 0}
        requiredCount={readiness?.requiredCount ?? 0}
      />

      <nav aria-label="Course creation steps" className="space-y-1 flex-1 overflow-y-auto pr-1">
        {STUDIO_STEPS.map((step, index) => {
          const Icon = step.icon;
          const isActive = activeStep === index;
          const isCompleted = Boolean(stepCompletion[step.id]);

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => {
                onSelectStep(index);
                onCloseMobile?.();
              }}
              data-testid={`sidebar-step-${step.id}`}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all border ${
                isActive
                  ? 'bg-[#F2ECF1] dark:bg-[#2B242A] border-[#D5BFD2] dark:border-[#D1A7CC]/30 text-[#5B3E57] dark:text-[#D1A7CC]'
                  : 'bg-transparent border-transparent text-[#4F4A43] dark:text-[#A69F94] hover:bg-[#FAF7F2] dark:hover:bg-[#272523]'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                  isActive
                    ? 'bg-[#5B3E57] text-white dark:bg-[#D1A7CC] dark:text-[#151413]'
                    : isCompleted
                    ? 'bg-[#EEF6F1] text-[#2B6747] dark:bg-[#192820] dark:text-[#7AC49A]'
                    : 'bg-[#EAE5DC] text-[#635E56] dark:bg-[#272523] dark:text-[#A69F94]'
                }`}
              >
                {isCompleted && !isActive ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-3.5 h-3.5" />}
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold truncate">{step.label}</div>
                <div className="text-[11px] opacity-75 truncate">{step.desc}</div>
              </div>
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-72 shrink-0">
        <div className="sticky top-24">{navContent}</div>
      </aside>

      {/* Mobile / Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#282521]/45 dark:bg-black/75"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-80 max-w-[85vw] h-full bg-[#FFFEFA] dark:bg-[#1D1C1A] border-r border-[#E3DCD3] dark:border-white/[0.08] p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E3DCD3] dark:border-white/[0.08]">
              <span className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">
                Course Builder Steps
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg hover:bg-[#FAF7F2] dark:hover:bg-[#272523]"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};

export default CourseCreationSidebar;
