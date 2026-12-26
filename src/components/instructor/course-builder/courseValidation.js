/**
 * Backend-aligned validation & readiness rules for ASIVO Course Creation Studio.
 * Constraints match course-service CourseRequestDTO and instructor-service CourseRequestDTO.
 */

export const URL_REGEX = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;

export const COURSE_CONSTRAINTS = {
  TITLE_MIN: 3,
  TITLE_MAX: 100,
  SUBTITLE_MAX: 200,
  DESCRIPTION_MIN: 10,
  DESCRIPTION_MAX: 2000,
  CATEGORY_MAX: 50,
  LEVEL_MAX: 50,
  LANGUAGE_MAX: 50,
  PRICE_MIN: 0,
  MATERIAL_NAME_MAX: 255,
  MAX_UPLOAD_SIZE_BYTES: 500 * 1024 * 1024, // 500MB per course-service application.properties
};

export const CATEGORIES = [
  'Development',
  'Distributed Systems',
  'Cloud & DevOps',
  'Backend Architecture',
  'Frontend & Full-Stack',
  'Cybersecurity',
  'AI & Deep Learning',
  'Data Systems & Kafka',
  'Mobile & Edge Computing',
  'Product & Design',
];

export const LEVELS = [
  { id: 'BEGINNER', label: 'Beginner', desc: 'Foundations & core principles' },
  { id: 'INTERMEDIATE', label: 'Intermediate', desc: 'Applied production workflows' },
  { id: 'ADVANCED', label: 'Advanced', desc: 'High-scale & deep architecture' },
  { id: 'ALL_LEVELS', label: 'All Levels', desc: 'Structured from basics to mastery' },
];

export const LANGUAGES = [
  'English',
  'Spanish',
  'French',
  'German',
  'Hindi',
  'Japanese',
  'Portuguese',
];

export const LECTURE_TYPES = [
  { id: 'VIDEO', label: 'Video Lecture', desc: 'Streamed video lesson (MP4, WebM, MOV)' },
  { id: 'ARTICLE', label: 'Text Lesson', desc: 'Written lesson or technical guide' },
  { id: 'DOCUMENT', label: 'PDF / Document', desc: 'Downloadable or embedded document' },
  { id: 'QUIZ', label: 'Quiz Checkpoint', desc: 'Link to a course quiz assessment' },
  { id: 'ASSIGNMENT', label: 'Practical Assignment', desc: 'Hands-on graded submission' },
  { id: 'LIVE_CLASS', label: 'Live Session', desc: 'Scheduled live cohort session' },
];

export const REQUIREMENT_TYPES = [
  { id: 'PREREQUISITE', label: 'Prerequisite' },
  { id: 'TARGET_AUDIENCE', label: 'Target Audience' },
  { id: 'TOOL', label: 'Required Tool / Software' },
  { id: 'BENEFIT', label: 'Course Benefit' },
];

export function validateOverview(course) {
  const errors = {};
  const title = (course.title || '').trim();
  const subtitle = (course.subtitle || '').trim();
  const category = (course.category || '').trim();

  if (!title) {
    errors.title = 'Course title is required.';
  } else if (title.length < COURSE_CONSTRAINTS.TITLE_MIN || title.length > COURSE_CONSTRAINTS.TITLE_MAX) {
    errors.title = `Title must be between ${COURSE_CONSTRAINTS.TITLE_MIN} and ${COURSE_CONSTRAINTS.TITLE_MAX} characters.`;
  }

  if (subtitle.length > COURSE_CONSTRAINTS.SUBTITLE_MAX) {
    errors.subtitle = `Subtitle must not exceed ${COURSE_CONSTRAINTS.SUBTITLE_MAX} characters.`;
  }

  if (!category) {
    errors.category = 'Please select or enter a course category.';
  } else if (category.length > COURSE_CONSTRAINTS.CATEGORY_MAX) {
    errors.category = `Category must not exceed ${COURSE_CONSTRAINTS.CATEGORY_MAX} characters.`;
  }

  if ((course.level || '').length > COURSE_CONSTRAINTS.LEVEL_MAX) {
    errors.level = `Level must not exceed ${COURSE_CONSTRAINTS.LEVEL_MAX} characters.`;
  }

  if ((course.language || '').length > COURSE_CONSTRAINTS.LANGUAGE_MAX) {
    errors.language = `Language must not exceed ${COURSE_CONSTRAINTS.LANGUAGE_MAX} characters.`;
  }

  return errors;
}

export function validateDetails(course) {
  const errors = {};
  const desc = (course.description || '').trim();
  if (!desc) {
    errors.description = 'Course description is required.';
  } else if (desc.length < COURSE_CONSTRAINTS.DESCRIPTION_MIN || desc.length > COURSE_CONSTRAINTS.DESCRIPTION_MAX) {
    errors.description = `Description must be between ${COURSE_CONSTRAINTS.DESCRIPTION_MIN} and ${COURSE_CONSTRAINTS.DESCRIPTION_MAX} characters.`;
  }
  return errors;
}

export function validateMedia(course) {
  const errors = {};
  const thumb = (course.thumbnail || '').trim();
  const preview = (course.previewVideoUrl || '').trim();

  if (thumb && !URL_REGEX.test(thumb)) {
    errors.thumbnail = 'Thumbnail must be a valid http(s) URL.';
  }
  if (preview && !URL_REGEX.test(preview)) {
    errors.previewVideoUrl = 'Preview video must be a valid http(s) URL.';
  }
  return errors;
}

export function validatePricing(course) {
  const errors = {};
  const priceNum = Number(course.price);
  if (course.price === '' || course.price === null || course.price === undefined || Number.isNaN(priceNum)) {
    errors.price = 'Price is required (use 0 for a free course).';
  } else if (priceNum < 0) {
    errors.price = 'Price must be 0.00 or higher.';
  }
  return errors;
}

export function computeReadinessChecklist({
  course,
  outcomes = [],
  requirements = [],
  sections = [],
  materials = [],
  quizzes = [],
  faqs = [],
  previewChecked = false,
}) {
  const overviewErrors = validateOverview(course);
  const detailsErrors = validateDetails(course);
  const mediaErrors = validateMedia(course);
  const pricingErrors = validatePricing(course);

  const hasValidOverview = Object.keys(overviewErrors).length === 0;
  const hasValidDescription = Object.keys(detailsErrors).length === 0;
  const hasThumbnail = Boolean((course.thumbnail || '').trim()) && !mediaErrors.thumbnail;
  const hasOutcomes = outcomes.length > 0;
  const hasRequirements = requirements.length > 0;
  const hasSections = sections.length > 0;
  const totalLectures = sections.reduce((acc, s) => acc + (s.lectures?.length || 0), 0);
  const hasLectures = totalLectures > 0;
  const hasValidPricing = Object.keys(pricingErrors).length === 0;

  const items = [
    {
      id: 'overview',
      stepIndex: 0,
      label: 'Course overview completed',
      detail: hasValidOverview
        ? `${course.title} (${course.category})`
        : Object.values(overviewErrors)[0],
      completed: hasValidOverview,
      required: true,
    },
    {
      id: 'description',
      stepIndex: 1,
      label: 'Course description completed',
      detail: hasValidDescription
        ? `${(course.description || '').trim().length} characters`
        : Object.values(detailsErrors)[0],
      completed: hasValidDescription,
      required: true,
    },
    {
      id: 'outcomes',
      stepIndex: 2,
      label: 'Learning outcomes added',
      detail: hasOutcomes
        ? `${outcomes.length} outcome${outcomes.length === 1 ? '' : 's'} configured`
        : 'Add at least 1 learning outcome so students know what they will gain.',
      completed: hasOutcomes,
      required: true,
    },
    {
      id: 'requirements',
      stepIndex: 3,
      label: 'Prerequisites & requirements added',
      detail: hasRequirements
        ? `${requirements.length} requirement${requirements.length === 1 ? '' : 's'} added`
        : 'Specify prerequisites or target audience expectations.',
      completed: hasRequirements,
      required: true,
    },
    {
      id: 'thumbnail',
      stepIndex: 1,
      label: 'Course thumbnail uploaded',
      detail: hasThumbnail ? 'Thumbnail image ready' : 'Upload or provide a valid course thumbnail URL.',
      completed: hasThumbnail,
      required: false,
    },
    {
      id: 'pricing',
      stepIndex: 4,
      label: 'Pricing & access configured',
      detail: hasValidPricing
        ? Number(course.price) === 0
          ? 'Free open-access course'
          : `$${Number(course.price).toFixed(2)}${course.premium ? ' • Premium' : ''}`
        : Object.values(pricingErrors)[0],
      completed: hasValidPricing,
      required: true,
    },
    {
      id: 'curriculum',
      stepIndex: 5,
      label: 'Curriculum sections & lectures added',
      detail:
        hasSections && hasLectures
          ? `${sections.length} section${sections.length === 1 ? '' : 's'}, ${totalLectures} lecture${totalLectures === 1 ? '' : 's'}`
          : 'Add at least 1 section with 1 lecture before submitting for review.',
      completed: hasSections && hasLectures,
      required: true,
    },
    {
      id: 'materials',
      stepIndex: 6,
      label: 'Learning materials (optional)',
      detail:
        materials.length > 0
          ? `${materials.length} resource${materials.length === 1 ? '' : 's'} attached`
          : 'No downloadable materials attached yet.',
      completed: materials.length > 0,
      required: false,
    },
    {
      id: 'assessments',
      stepIndex: 7,
      label: 'Assessments & quizzes (optional)',
      detail:
        quizzes.length > 0
          ? `${quizzes.length} quiz${quizzes.length === 1 ? '' : 'zes'} configured`
          : 'No quizzes configured yet.',
      completed: quizzes.length > 0,
      required: false,
    },
    {
      id: 'faqs',
      stepIndex: 8,
      label: 'FAQs (optional)',
      detail:
        faqs.length > 0
          ? `${faqs.length} FAQ${faqs.length === 1 ? '' : 's'} added`
          : 'No FAQs added yet.',
      completed: faqs.length > 0,
      required: false,
    },
    {
      id: 'preview',
      stepIndex: 9,
      label: 'Course preview reviewed',
      detail: previewChecked
        ? 'Student-facing preview inspected'
        : 'Recommended: inspect your course in Course Preview before submitting.',
      completed: previewChecked,
      required: false,
    },
  ];

  const requiredItems = items.filter((i) => i.required);
  const completedRequired = requiredItems.filter((i) => i.completed).length;
  const allRequiredPassed = completedRequired === requiredItems.length;

  return {
    items,
    requiredCount: requiredItems.length,
    completedRequired,
    allRequiredPassed,
    percentComplete: Math.round((completedRequired / requiredItems.length) * 100),
  };
}

export function extractApiErrorMessage(err, fallback = 'An unexpected error occurred.') {
  if (!err) return fallback;
  const data = err.response?.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.message) return data.message;
  if (data?.error) return data.error;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.defaultMessage || e.message || String(e)).join(', ');
  }
  if (err.message) return err.message;
  return fallback;
}
