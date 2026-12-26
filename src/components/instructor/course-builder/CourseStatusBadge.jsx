import React from 'react';
import { Clock, CheckCircle2, Archive, FileEdit } from 'lucide-react';

const STATUS_MAP = {
  DRAFT: {
    label: 'Draft',
    icon: FileEdit,
    classes:
      'bg-[#EAE5DC] text-[#4F4A43] border-[#D8D0C5] dark:bg-[#272523] dark:text-[#D8D0C5] dark:border-white/[0.1]',
  },
  PENDING_REVIEW: {
    label: 'Pending Review',
    icon: Clock,
    classes:
      'bg-[#FDF6EC] text-[#935E1E] border-[#EBD5B3] dark:bg-[#2D2418] dark:text-[#E5B87A] dark:border-[#935E1E]/40',
  },
  PUBLISHED: {
    label: 'Published',
    icon: CheckCircle2,
    classes:
      'bg-[#EEF6F1] text-[#2B6747] border-[#C5DFD0] dark:bg-[#192820] dark:text-[#7AC49A] dark:border-[#2B6747]/40',
  },
  ARCHIVED: {
    label: 'Archived / Returned',
    icon: Archive,
    classes:
      'bg-[#FBF0F0] text-[#9B3835] border-[#EAC8C7] dark:bg-[#2B1B1B] dark:text-[#E08986] dark:border-[#9B3835]/40',
  },
};

export const CourseStatusBadge = ({ status = 'DRAFT', className = '' }) => {
  const normalized = String(status || 'DRAFT').toUpperCase();
  const config = STATUS_MAP[normalized] || STATUS_MAP.DRAFT;
  const Icon = config.icon;

  return (
    <span
      data-testid="course-status-badge"
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border tracking-wide ${config.classes} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{config.label}</span>
    </span>
  );
};

export default CourseStatusBadge;
