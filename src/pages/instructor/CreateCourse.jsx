Scaler follow a very simple shit. We are not invested in that stable if tomorrow a better framework relevant focus on that's why we have made sure to go ahead with lecture so now that go ahead and start building this using Python I will now switch you guys back to testical model kind of spreadship and to last class lines where next on foreign sh department under government keep company shils secrets and I will pay by ticket will maintain department in the sir on research gest maker thinking automatic mindest handking share thinking merit or thinking where thinking markal no incondice walk marigon frank testing yes front and implement yes sir marimport React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { instructorApi } from '../../api/instructorApi';
import { courseApi } from '../../api/courseApi';
import { quizApi } from '../../api/quizApi';
import { useAuth } from '../../context/AuthContext';
import { CourseCreationHeader } from '../../components/instructor/course-builder/CourseCreationHeader';
import {
  CourseCreationSidebar,
  STUDIO_STEPS,
} from '../../components/instructor/course-builder/CourseCreationSidebar';
import { CourseOverviewForm } from '../../components/instructor/course-builder/CourseOverviewForm';
import { CourseDetailsForm } from '../../components/instructor/course-builder/CourseDetailsForm';
import { LearningOutcomesEditor } from '../../components/instructor/course-builder/LearningOutcomesEditor';
import { RequirementsEditor } from '../../components/instructor/course-builder/RequirementsEditor';
import { CoursePricingForm } from '../../components/instructor/course-builder/CoursePricingForm';
import { CurriculumBuilder } from '../../components/instructor/course-builder/CurriculumBuilder';
import { LearningMaterialsManager } from '../../components/instructor/course-builder/LearningMaterialsManager';
import { AssessmentBuilder } from '../../components/instructor/course-builder/AssessmentBuilder';
import { FAQManager } from '../../components/instructor/course-builder/FAQManager';
import { CoursePreview } from '../../components/instructor/course-builder/CoursePreview';
import { CourseSubmissionChecklist } from '../../components/instructor/course-builder/CourseSubmissionChecklist';
import {
  SessionExpirationDialog,
  SubmissionSuccessDialog,
  SubmitReviewDialog,
  UnsavedChangesDialog,
  UploadFailureDialog,
  ValidationErrorSummaryDialog,
} from '../../components/instructor/course-builder/CourseBuilderModals';
import {
  computeReadinessChecklist,
  extractApiErrorMessage,
  validateDetails,
  validateOverview,
  validatePricing,
} from '../../components/instructor/course-builder/courseValidation';

const INITIAL_COURSE = {
  title: '',
  subtitle: '',
  description: '',
  category: '',
  level: 'BEGINNER',
  language: 'English',
  price: 0,
  thumbnail: '',
  previewVideoUrl: '',
  status: 'DRAFT',
  premium: false,
  tags: [],
};

export const CreateCourse = ({ isEditing: propIsEditing = false }) => {
  const { courseId: paramCourseId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const instructorId = useMemo(() => {
    if (user?.id || user?.userId) return user.id || user.userId;
    try {
      const stored = JSON.parse(localStorage.getItem('lms_user') || '{}');
      return stored.id || stored.userId || 'me';
    } catch {
      return 'me';
    }
  }, [user]);

  const instructorName = user?.name || user?.firstName || 'Instructor';

  const [courseServiceId, setCourseServiceId] = useState(
    paramCourseId && /^\d+$/.test(String(paramCourseId)) ? Number(paramCourseId) : null
  );
  const [course, setCourse] = useState(INITIAL_COURSE);
  const [outcomes, setOutcomes] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [sections, setSections] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [faqs, setFaqs] = useState([]);

  const [activeStep, setActiveStep] = useState(
    typeof location.state?.initialStep === 'number' ? location.state.initialStep : 0
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loadingCourse, setLoadingCourse] = useState(Boolean(paramCourseId));
  const [loadError, setLoadError] = useState('');

  const [saveState, setSaveState] = useState('idle'); // idle | unsaved | saving | saved | error
  const [lastSavedAt, setLastSavedAt] = useState('');
  const [previewChecked, setPreviewChecked] = useState(false);

  // Dialog states
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [submissionSuccessOpen, setSubmissionSuccessOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [unsavedLeaveOpen, setUnsavedLeaveOpen] = useState(false);
  const [uploadErrorInfo, setUploadErrorInfo] = useState(null);
  const [sessionExpiredOpen, setSessionExpiredOpen] = useState(false);
  const [validationSummary, setValidationSummary] = useState({ open: false, errors: [] });

  const saveSeqRef = useRef(0);
  const autosaveTimerRef = useRef(null);
  const creatingPromiseRef = useRef(null);
  const nextStepRef = useRef(null);
  const activeStepRef = useRef(activeStep);
  activeStepRef.current = activeStep;
  const courseServiceIdRef = useRef(
    paramCourseId && /^\d+$/.test(String(paramCourseId)) ? Number(paramCourseId) : null
  );

  const normalizedStatus = String(course.status || 'DRAFT').toUpperCase();
  const isReadOnly = normalizedStatus === 'PENDING_REVIEW';

  // Load existing course from backend
  useEffect(() => {
    if (!paramCourseId) return;
    let active = true;

    const loadAll = async () => {
      setLoadingCourse(true);
      setLoadError('');
      try {
        const numericId = Number(paramCourseId);
        const courseRes = await courseApi.getCourseById(numericId);
        const raw = courseRes?.data || courseRes;
        if (!active) return;

        setCourseServiceId(raw.id || numericId);
        setCourse({
          title: raw.title || '',
          subtitle: raw.subtitle || '',
          description: raw.description || '',
          category: raw.category || '',
          level: raw.level || 'BEGINNER',
          language: raw.language || 'English',
          price: raw.price ?? 0,
          thumbnail: raw.thumbnail || '',
          previewVideoUrl: raw.previewVideoUrl || '',
          status: raw.status || 'DRAFT',
          premium: Boolean(raw.premium),
          tags: Array.isArray(raw.tags) ? raw.tags : [],
        });

        // Fetch child collections in parallel
        const [secRes, outRes, reqRes, matRes, faqRes, quizRes] = await Promise.allSettled([
          courseApi.getSections(numericId),
          courseApi.getLearningOutcomes(numericId),
          courseApi.getCourseRequirements(numericId),
          courseApi.getCourseMaterials(numericId),
          courseApi.getCourseFAQs(numericId),
          quizApi.getQuizzesByCourse ? quizApi.getQuizzesByCourse(numericId) : Promise.resolve([]),
        ]);

        if (!active) return;

        if (secRes.status === 'fulfilled') {
          const secList = Array.isArray(secRes.value) ? secRes.value : secRes.value?.data || [];
          const enriched = await Promise.all(
            secList.map(async (sec) => {
              try {
                const lecs = await courseApi.getLectures(sec.id);
                const lecList = Array.isArray(lecs) ? lecs : lecs?.data || [];
                return { ...sec, lectures: lecList };
              } catch {
                return { ...sec, lectures: [] };
              }
            })
          );
          if (active) setSections(enriched);
        }

        if (outRes.status === 'fulfilled') {
          setOutcomes(Array.isArray(outRes.value) ? outRes.value : outRes.value?.data || []);
        }
        if (reqRes.status === 'fulfilled') {
          setRequirements(Array.isArray(reqRes.value) ? reqRes.value : reqRes.value?.data || []);
        }
        if (matRes.status === 'fulfilled') {
          setMaterials(Array.isArray(matRes.value) ? matRes.value : matRes.value?.data || []);
        }
        if (faqRes.status === 'fulfilled') {
          setFaqs(Array.isArray(faqRes.value) ? faqRes.value : faqRes.value?.data || []);
        }
        if (quizRes.status === 'fulfilled') {
          const qData = quizRes.value?.data || quizRes.value;
          setQuizzes(Array.isArray(qData) ? qData : []);
        }

        setSaveState('saved');
      } catch (err) {
        if (!active) return;
        if (err?.response?.status === 401) {
          setSessionExpiredOpen(true);
        } else {
          setLoadError(extractApiErrorMessage(err, 'Failed to load course details.'));
        }
      } finally {
        if (active) setLoadingCourse(false);
      }
    };

    loadAll();
    return () => {
      active = false;
    };
  }, [paramCourseId]);

  // Warn before browser tab close with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (saveState === 'unsaved' || saveState === 'saving') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [saveState]);

  const handleApiError = useCallback((err, fallbackMsg) => {
    if (err?.response?.status === 401) {
      setSessionExpiredOpen(true);
      return;
    }
    const msg = extractApiErrorMessage(err, fallbackMsg);
    toast.error(msg);
  }, []);

  // Persist base course (create if no courseServiceId yet, otherwise update)
  const persistCourse = useCallback(
    async (courseSnapshot = course, { silent = false } = {}) => {
      const overviewErrs = validateOverview(courseSnapshot);
      const detailsErrs = validateDetails(courseSnapshot);
      const pricingErrs = validatePricing(courseSnapshot);

      if (
        Object.keys(overviewErrs).length > 0 ||
        Object.keys(detailsErrs).length > 0 ||
        Object.keys(pricingErrs).length > 0
      ) {
        if (!silent) {
          const list = [
            ...Object.values(overviewErrs).map((m) => ({ message: m, stepIndex: 0 })),
            ...Object.values(detailsErrs).map((m) => ({ message: m, stepIndex: 1 })),
            ...Object.values(pricingErrs).map((m) => ({ message: m, stepIndex: 4 })),
          ];
          setValidationSummary({ open: true, errors: list });
        }
        return null;
      }

      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
      const seq = ++saveSeqRef.current;
      setSaveState('saving');

      try {
        let resolvedId = courseServiceId || courseServiceIdRef.current;

        if (!resolvedId) {
          if (creatingPromiseRef.current) {
            resolvedId = await creatingPromiseRef.current;
          } else {
            const createTask = (async () => {
              const createPayload = {
                title: courseSnapshot.title.trim(),
                subtitle: (courseSnapshot.subtitle || '').trim(),
                description: courseSnapshot.description.trim(),
                category: courseSnapshot.category.trim(),
                level: courseSnapshot.level || 'BEGINNER',
                language: courseSnapshot.language || 'English',
                price: Number(courseSnapshot.price || 0),
                thumbnailUrl: (courseSnapshot.thumbnail || '').trim() || undefined,
                thumbnail: (courseSnapshot.thumbnail || '').trim() || undefined,
                previewVideoUrl: (courseSnapshot.previewVideoUrl || '').trim() || undefined,
                tags: courseSnapshot.tags || [],
                status: 'DRAFT',
                premium: Boolean(courseSnapshot.premium),
              };

              const res = await instructorApi.createCourse(instructorId, createPayload);
              const syncedId =
                res?.data?.data?.identity?.courseServiceId ||
                res?.data?.identity?.courseServiceId ||
                res?.identity?.courseServiceId ||
                res?.data?.id ||
                res?.id;

              if (!syncedId) {
                throw new Error('Course created in instructor-service but courseServiceId was not returned.');
              }
              return Number(syncedId);
            })();

            creatingPromiseRef.current = createTask;
            try {
              resolvedId = await createTask;
            } finally {
              creatingPromiseRef.current = null;
            }

            courseServiceIdRef.current = resolvedId;
            setCourseServiceId(resolvedId);
            if (!paramCourseId && resolvedId) {
              window.history.replaceState(
                window.history.state,
                '',
                `/instructor/edit-course/${resolvedId}`
              );
            }
          }
        } else {
          await courseApi.updateCourse(resolvedId, {
            title: courseSnapshot.title.trim(),
            subtitle: (courseSnapshot.subtitle || '').trim(),
            description: courseSnapshot.description.trim(),
            category: courseSnapshot.category.trim(),
            level: courseSnapshot.level || 'BEGINNER',
            language: courseSnapshot.language || 'English',
            price: Number(courseSnapshot.price || 0),
            thumbnail: (courseSnapshot.thumbnail || '').trim() || null,
            premium: Boolean(courseSnapshot.premium),
          });
        }

        if (seq === saveSeqRef.current) {
          setSaveState('saved');
          setLastSavedAt(
            new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          );
          if (!silent) toast.success('Draft saved');
        }
        return resolvedId;
      } catch (err) {
        if (seq === saveSeqRef.current) {
          setSaveState('error');
        }
        if (!silent) handleApiError(err, 'Failed to save course draft.');
        return null;
      }
    },
    [course, courseServiceId, instructorId, paramCourseId, navigate, handleApiError]
  );

  // Update course fields + schedule debounced autosave
  const updateCourseFields = useCallback(
    (patch) => {
      setCourse((prev) => {
        const next = { ...prev, ...patch };
        setSaveState('unsaved');

        if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = setTimeout(() => {
          // Only autosave if course already exists OR all required create fields are valid
          const canAutoCreate =
            Object.keys(validateOverview(next)).length === 0 &&
            Object.keys(validateDetails(next)).length === 0;
          if (courseServiceId || canAutoCreate) {
            persistCourse(next, { silent: true });
          }
        }, 1800);

        return next;
      });
    },
    [courseServiceId, persistCourse]
  );

  // Ensure course exists before adding child items (outcomes, requirements, sections, materials, quizzes, FAQs)
  const ensureCourseCreated = useCallback(async () => {
    if (courseServiceId) return courseServiceId;
    const id = await persistCourse(course, { silent: true });
    if (!id) {
      toast.error('Complete Title, Category, and Description first to save your draft.');
      return null;
    }
    return id;
  }, [courseServiceId, course, persistCourse]);

  // Step 3: Outcomes handlers
  const handleAddOutcome = async (dto) => {
    const cid = await ensureCourseCreated();
    if (!cid) throw new Error('Course draft must be created first.');
    const res = await courseApi.createOutcome(cid, dto);
    const created = res?.data || res;
    setOutcomes((prev) => [...prev, created]);
    toast.success('Learning outcome added');
  };

  const handleUpdateOutcome = async (outcomeId, dto) => {
    const res = await courseApi.updateOutcome(outcomeId, { ...dto, courseId: courseServiceId });
    const updated = res?.data || res;
    setOutcomes((prev) => prev.map((o) => (o.id === outcomeId ? updated : o)));
    toast.success('Learning outcome updated');
  };

  const handleDeleteOutcome = async (outcomeId) => {
    await courseApi.deleteOutcome(outcomeId);
    setOutcomes((prev) => prev.filter((o) => o.id !== outcomeId));
    toast.success('Learning outcome removed');
  };

  // Step 4: Requirements handlers
  const handleAddRequirement = async (dto) => {
    const cid = await ensureCourseCreated();
    if (!cid) throw new Error('Course draft must be created first.');
    const res = await courseApi.createRequirement(cid, dto);
    const created = res?.data || res;
    setRequirements((prev) => [...prev, created]);
    toast.success('Requirement added');
  };

  const handleUpdateRequirement = async (reqId, dto) => {
    const res = await courseApi.updateRequirement(reqId, { ...dto, courseId: courseServiceId });
    const updated = res?.data || res;
    setRequirements((prev) => prev.map((r) => (r.id === reqId ? updated : r)));
    toast.success('Requirement updated');
  };

  const handleDeleteRequirement = async (reqId) => {
    await courseApi.deleteRequirement(reqId);
    setRequirements((prev) => prev.filter((r) => r.id !== reqId));
    toast.success('Requirement removed');
  };

  // Step 6: Curriculum (Sections & Lectures)
  const handleCreateSection = async (payload) => {
    const cid = await ensureCourseCreated();
    if (!cid) throw new Error('Course draft must be created first.');
    const res = await courseApi.createSection(cid, {
      ...payload,
      orderIndex: sections.length + 1,
    });
    const info = res?.data || res;
    setSections((prev) => [
      ...prev,
      { ...info, id: info.id || info.sectionId, lectures: [] },
    ]);
    toast.success('Section created');
  };

  const handleUpdateSection = async (sectionId, payload) => {
    const updated = await courseApi.updateSection(sectionId, payload);
    setSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, ...updated, lectures: s.lectures } : s))
    );
    toast.success('Section updated');
  };

  const handleDeleteSection = async (sectionId) => {
    await courseApi.deleteSection(sectionId);
    setSections((prev) => prev.filter((s) => s.id !== sectionId));
    toast.success('Section deleted');
  };

  const handleReorderSections = async (reordered) => {
    const withOrder = reordered.map((s, idx) => ({ ...s, orderIndex: idx + 1 }));
    setSections(withOrder);
    try {
      await Promise.all(
        withOrder.map((s) => courseApi.updateSection(s.id, { orderIndex: s.orderIndex }))
      );
    } catch (err) {
      handleApiError(err, 'Failed to persist section order.');
    }
  };

  const handleCreateLecture = async (sectionId, payload) => {
    const section = sections.find((s) => s.id === sectionId);
    const res = await courseApi.createLecture(sectionId, {
      ...payload,
      orderIndex: (section?.lectures?.length || 0) + 1,
    });
    const info = res?.data || res;
    const normalized = { ...info, id: info.id || info.lectureId };
    setSections((prev) =>
      prev.map((s) =>
        s.id === sectionId ? { ...s, lectures: [...(s.lectures || []), normalized] } : s
      )
    );
    toast.success('Lecture created');
  };

  const handleUpdateLecture = async (sectionId, lectureId, payload) => {
    const updated = await courseApi.updateLecture(sectionId, lectureId, payload);
    setSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              lectures: (s.lectures || []).map((l) =>
                l.id === lectureId ? { ...l, ...updated } : l
              ),
            }
          : s
      )
    );
    toast.success('Lecture updated');
  };

  const handleDeleteLecture = async (sectionId, lectureId) => {
    await courseApi.deleteLecture(sectionId, lectureId);
    setSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? { ...s, lectures: (s.lectures || []).filter((l) => l.id !== lectureId) }
          : s
      )
    );
    toast.success('Lecture deleted');
  };

  const handleDuplicateLecture = async (sectionId, lecture) => {
    await handleCreateLecture(sectionId, {
      title: `${lecture.title} (Copy)`,
      description: lecture.description,
      type: lecture.type,
      videoUrl: lecture.videoUrl,
      duration: lecture.duration,
      previewEnabled: lecture.previewEnabled,
      resources: lecture.resources,
    });
  };

  const handleReorderLectures = async (sectionId, reordered) => {
    const withOrder = reordered.map((l, idx) => ({ ...l, orderIndex: idx + 1 }));
    setSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, lectures: withOrder } : s))
    );
    try {
      await Promise.all(
        withOrder.map((l) =>
          courseApi.updateLecture(sectionId, l.id, { orderIndex: l.orderIndex })
        )
      );
    } catch (err) {
      handleApiError(err, 'Failed to persist lecture order.');
    }
  };

  // Step 7: Materials
  const handleAddMaterial = async (dto) => {
    const cid = await ensureCourseCreated();
    if (!cid) throw new Error('Course draft must be created first.');
    const res = await courseApi.createMaterial(cid, dto);
    const created = res?.data || res;
    setMaterials((prev) => [...prev, created]);
    toast.success('Learning material added');
  };

  const handleUpdateMaterial = async (materialId, dto) => {
    const res = await courseApi.updateMaterial(materialId, { ...dto, courseId: courseServiceId });
    const updated = res?.data || res;
    setMaterials((prev) => prev.map((m) => (m.id === materialId ? updated : m)));
    toast.success('Learning material updated');
  };

  const handleDeleteMaterial = async (materialId) => {
    await courseApi.deleteMaterial(materialId);
    setMaterials((prev) => prev.filter((m) => m.id !== materialId));
    toast.success('Learning material removed');
  };

  // Step 8: Quizzes
  const handleCreateQuiz = async (dto) => {
    const cid = await ensureCourseCreated();
    if (!cid) throw new Error('Course draft must be created first.');
    const res = await quizApi.createQuiz({ ...dto, courseId: cid });
    const created = res?.data || res;
    setQuizzes((prev) => [...prev, { ...created, questions: created.questions || [] }]);
    toast.success('Quiz created');
  };

  const handleDeleteQuiz = async (quizId) => {
    await quizApi.deleteQuiz(quizId);
    setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
    toast.success('Quiz deleted');
  };

  const handleAddQuestion = async (quizId, questionDto) => {
    const res = await quizApi.addQuestion(quizId, questionDto);
    const created = res?.data || res;
    setQuizzes((prev) =>
      prev.map((q) =>
        q.id === quizId ? { ...q, questions: [...(q.questions || []), created] } : q
      )
    );
    toast.success('Question added');
  };

  const handleDeleteQuestion = async (quizId, questionId) => {
    if (quizApi.deleteQuestion) {
      await quizApi.deleteQuestion(questionId);
    }
    setQuizzes((prev) =>
      prev.map((q) =>
        q.id === quizId
          ? { ...q, questions: (q.questions || []).filter((item) => item.id !== questionId) }
          : q
      )
    );
    toast.success('Question deleted');
  };

  const handlePublishQuiz = async (quizId) => {
    const res = await quizApi.publishQuiz(quizId);
    const updated = res?.data || res;
    setQuizzes((prev) => prev.map((q) => (q.id === quizId ? { ...q, ...updated, published: true } : q)));
    toast.success('Quiz published');
  };

  // Step 9: FAQs
  const handleAddFAQ = async (dto) => {
    const cid = await ensureCourseCreated();
    if (!cid) throw new Error('Course draft must be created first.');
    const res = await courseApi.createFAQ(cid, dto);
    const created = res?.data || res;
    setFaqs((prev) => [...prev, created]);
    toast.success('FAQ added');
  };

  const handleUpdateFAQ = async (faqId, dto) => {
    const res = await courseApi.updateFAQ(faqId, { ...dto, courseId: courseServiceId });
    const updated = res?.data || res;
    setFaqs((prev) => prev.map((f) => (f.id === faqId ? updated : f)));
    toast.success('FAQ updated');
  };

  const handleDeleteFAQ = async (faqId) => {
    await courseApi.deleteFAQ(faqId);
    setFaqs((prev) => prev.filter((f) => f.id !== faqId));
    toast.success('FAQ deleted');
  };

  const handleReorderFAQs = async (reordered) => {
    const withOrder = reordered.map((f, idx) => ({ ...f, displayOrder: idx + 1 }));
    setFaqs(withOrder);
    try {
      await Promise.all(
        withOrder.map((f) =>
          courseApi.updateFAQ(f.id, {
            courseId: courseServiceId,
            question: f.question,
            answer: f.answer,
            displayOrder: f.displayOrder,
          })
        )
      );
    } catch (err) {
      handleApiError(err, 'Failed to save FAQ order.');
    }
  };

  // Step 11: Submit for Review
  const handleSubmitForReview = async () => {
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const savedId = await persistCourse(course, { silent: true });
      if (!savedId) {
        setSubmitError('Please fix validation errors before submitting.');
        setIsSubmitting(false);
        return;
      }
      const updated = await courseApi.updateCourseStatus(savedId, 'PENDING_REVIEW');
      setCourse((prev) => ({
        ...prev,
        status: updated?.status || 'PENDING_REVIEW',
      }));
      setSubmitDialogOpen(false);
      setSubmissionSuccessOpen(true);
      toast.success('Course submitted for admin review!');
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to submit course for review.');
      setSubmitError(msg);
      if (err?.response?.status === 401) {
        setSubmitDialogOpen(false);
        setSessionExpiredOpen(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const readiness = useMemo(
    () =>
      computeReadinessChecklist({
        course,
        outcomes,
        requirements,
        sections,
        materials,
        quizzes,
        faqs,
        previewChecked,
      }),
    [course, outcomes, requirements, sections, materials, quizzes, faqs, previewChecked]
  );

  const stepCompletion = useMemo(
    () => ({
      overview: Object.keys(validateOverview(course)).length === 0,
      details: Object.keys(validateDetails(course)).length === 0,
      outcomes: outcomes.length > 0,
      requirements: requirements.length > 0,
      pricing: Object.keys(validatePricing(course)).length === 0,
      curriculum:
        sections.length > 0 && sections.some((s) => (s.lectures?.length || 0) > 0),
      materials: materials.length > 0,
      assessments: quizzes.length > 0,
      faqs: faqs.length > 0,
      preview: previewChecked,
      publish: normalizedStatus === 'PENDING_REVIEW' || normalizedStatus === 'PUBLISHED',
    }),
    [course, outcomes, requirements, sections, materials, quizzes, faqs, previewChecked, normalizedStatus]
  );

  const handleSelectStep = (idx) => {
    if (STUDIO_STEPS[idx]?.id === 'preview') {
      setPreviewChecked(true);
    }
    setActiveStep(idx);
  };

  const handleBackNavigation = () => {
    if (saveState === 'unsaved' || saveState === 'saving') {
      setUnsavedLeaveOpen(true);
    } else {
      navigate('/instructor/my-courses');
    }
  };

  if (loadingCourse) {
    return (
      <div className="min-h-screen bg-[#F5F2EC] dark:bg-[#151413] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 rounded-full border-2 border-[#5B3E57] border-t-transparent animate-spin mx-auto" />
          <p className="text-sm font-medium text-[#635E56] dark:text-[#A69F94]">
            Loading course studio...
          </p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#F5F2EC] dark:bg-[#151413] flex items-center justify-center p-6">
        <div className="max-w-md w-full p-6 rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/[0.08] text-center space-y-4">
          <h2 className="text-lg font-bold text-[#282521] dark:text-[#EDE8E1]">
            Unable to Load Course
          </h2>
          <p className="text-sm text-[#9B3835]">{loadError}</p>
          <button
            type="button"
            onClick={() => navigate('/instructor/my-courses')}
            className="px-4 py-2 rounded-xl bg-[#5B3E57] text-white text-sm font-semibold"
          >
            Back to My Courses
          </button>
        </div>
      </div>
    );
  }

  const currentStepId = STUDIO_STEPS[activeStep]?.id;
  const totalLectures = sections.reduce((sum, s) => sum + (s.lectures?.length || 0), 0);

  return (
    <div className="min-h-screen bg-[#F5F2EC] dark:bg-[#151413] text-[#282521] dark:text-[#EDE8E1] flex flex-col">
      <CourseCreationHeader
        courseTitle={course.title}
        courseStatus={course.status}
        saveState={saveState}
        lastSavedAt={lastSavedAt}
        isSubmitting={isSubmitting}
        canSubmit={readiness.allRequiredPassed}
        onBack={handleBackNavigation}
        onPreview={() => {
          setPreviewChecked(true);
          setActiveStep(STUDIO_STEPS.findIndex((s) => s.id === 'preview'));
        }}
        onSaveDraft={() => persistCourse(course, { silent: false })}
        onSubmitForReview={() => {
          setSubmitError('');
          setSubmitDialogOpen(true);
        }}
        onToggleMobileNav={() => setMobileNavOpen(true)}
      />

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex gap-8">
        <CourseCreationSidebar
          activeStep={activeStep}
          onSelectStep={handleSelectStep}
          stepCompletion={stepCompletion}
          readiness={readiness}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
        />

        <section className="flex-1 min-w-0">
          <div className="rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/[0.08] p-5 sm:p-8 shadow-sm">
            {currentStepId === 'overview' && (
              <CourseOverviewForm
                course={course}
                onChange={updateCourseFields}
                isSaving={saveState === 'saving'}
                disabled={isReadOnly}
                onSaveAndContinue={() => handleSelectStep(1)}
              />
            )}

            {currentStepId === 'details' && (
              <CourseDetailsForm
                course={course}
                onChange={updateCourseFields}
                onUploadError={(info) => setUploadErrorInfo(info)}
                isSaving={saveState === 'saving'}
                disabled={isReadOnly}
                onSaveAndContinue={async () => {
                  nextStepRef.current = 2;
                  const id = await persistCourse(course, { silent: false });
                  nextStepRef.current = null;
                  if (id) handleSelectStep(2);
                }}
              />
            )}

            {currentStepId === 'outcomes' && (
              <LearningOutcomesEditor
                outcomes={outcomes}
                onAddOutcome={handleAddOutcome}
                onUpdateOutcome={handleUpdateOutcome}
                onDeleteOutcome={handleDeleteOutcome}
                disabled={isReadOnly}
                onContinue={() => handleSelectStep(3)}
              />
            )}

            {currentStepId === 'requirements' && (
              <RequirementsEditor
                requirements={requirements}
                onAddRequirement={handleAddRequirement}
                onUpdateRequirement={handleUpdateRequirement}
                onDeleteRequirement={handleDeleteRequirement}
                disabled={isReadOnly}
                onContinue={() => handleSelectStep(4)}
              />
            )}

            {currentStepId === 'pricing' && (
              <CoursePricingForm
                course={course}
                onChange={updateCourseFields}
                isSaving={saveState === 'saving'}
                disabled={isReadOnly}
                onSaveAndContinue={async () => {
                  const id = await persistCourse(course, { silent: false });
                  if (id) handleSelectStep(5);
                }}
              />
            )}

            {currentStepId === 'curriculum' && (
              <CurriculumBuilder
                sections={sections}
                onCreateSection={handleCreateSection}
                onUpdateSection={handleUpdateSection}
                onDeleteSection={handleDeleteSection}
                onReorderSections={handleReorderSections}
                onCreateLecture={handleCreateLecture}
                onUpdateLecture={handleUpdateLecture}
                onDeleteLecture={handleDeleteLecture}
                onDuplicateLecture={handleDuplicateLecture}
                onReorderLectures={handleReorderLectures}
                onUploadError={(info) => setUploadErrorInfo(info)}
                disabled={isReadOnly}
                onContinue={() => handleSelectStep(6)}
              />
            )}

            {currentStepId === 'materials' && (
              <LearningMaterialsManager
                materials={materials}
                onAddMaterial={handleAddMaterial}
                onUpdateMaterial={handleUpdateMaterial}
                onDeleteMaterial={handleDeleteMaterial}
                onUploadError={(info) => setUploadErrorInfo(info)}
                disabled={isReadOnly}
                onContinue={() => handleSelectStep(7)}
              />
            )}

            {currentStepId === 'assessments' && (
              <AssessmentBuilder
                quizzes={quizzes}
                sections={sections}
                onCreateQuiz={handleCreateQuiz}
                onDeleteQuiz={handleDeleteQuiz}
                onAddQuestion={handleAddQuestion}
                onDeleteQuestion={handleDeleteQuestion}
                onPublishQuiz={handlePublishQuiz}
                disabled={isReadOnly}
                onContinue={() => handleSelectStep(8)}
              />
            )}

            {currentStepId === 'faqs' && (
              <FAQManager
                faqs={faqs}
                onAddFAQ={handleAddFAQ}
                onUpdateFAQ={handleUpdateFAQ}
                onDeleteFAQ={handleDeleteFAQ}
                onReorderFAQs={handleReorderFAQs}
                disabled={isReadOnly}
                onContinue={() => handleSelectStep(9)}
              />
            )}

            {currentStepId === 'preview' && (
              <CoursePreview
                course={course}
                instructorName={instructorName}
                outcomes={outcomes}
                requirements={requirements}
                sections={sections}
                faqs={faqs}
                onContinue={() => handleSelectStep(10)}
              />
            )}

            {currentStepId === 'publish' && (
              <CourseSubmissionChecklist
                course={course}
                readiness={readiness}
                onNavigateToStep={handleSelectStep}
                onOpenSubmitDialog={() => {
                  setSubmitError('');
                  setSubmitDialogOpen(true);
                }}
                isSubmitting={isSubmitting}
              />
            )}
          </div>
        </section>
      </main>

      {/* Modals */}
      <SubmitReviewDialog
        isOpen={submitDialogOpen}
        onClose={() => setSubmitDialogOpen(false)}
        onConfirm={handleSubmitForReview}
        courseTitle={course.title}
        sectionsCount={sections.length}
        lecturesCount={totalLectures}
        price={course.price}
        isSubmitting={isSubmitting}
        apiError={submitError}
      />

      <SubmissionSuccessDialog
        isOpen={submissionSuccessOpen}
        onClose={() => setSubmissionSuccessOpen(false)}
        onGoToCourses={() => navigate('/instructor/my-courses')}
        courseTitle={course.title}
      />

      <UnsavedChangesDialog
        isOpen={unsavedLeaveOpen}
        onCancel={() => setUnsavedLeaveOpen(false)}
        onConfirmLeave={() => navigate('/instructor/my-courses')}
      />

      <UploadFailureDialog
        errorInfo={uploadErrorInfo}
        onClose={() => setUploadErrorInfo(null)}
      />

      <SessionExpirationDialog
        isOpen={sessionExpiredOpen}
        onLogin={() => navigate('/login')}
      />

      <ValidationErrorSummaryDialog
        isOpen={validationSummary.open}
        errors={validationSummary.errors}
        onClose={() => setValidationSummary({ open: false, errors: [] })}
        onJumpToStep={(stepIdx) => handleSelectStep(stepIdx)}
      />
    </div>
  );
};

export default CreateCourse;
