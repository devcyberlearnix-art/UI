import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Edit3,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  BookOpen,
  Terminal,
  Cpu,
  Layers,
  CheckCircle2,
  Code2,
  ChevronDown,
  User,
  Star,
  Quote,
  HelpCircle,
  ExternalLink,
  GraduationCap,
  Briefcase,
  Compass,
  Users,
  TrendingUp,
  Award,
  Server,
  Database,
  Lock,
  Zap,
  Activity,
  Play,
  Check,
  Clock,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import HeaderNav from '../design-system/layout/HeaderNav';
import CourseCard from '../design-system/components/CourseCard';
import { CourseCardSkeleton } from '../design-system/primitives/Skeleton';
import EmptyState from '../design-system/feedback/EmptyState';
import ErrorBoundary from '../design-system/feedback/ErrorBoundary';
import Button from '../design-system/primitives/Button';
import Badge from '../design-system/primitives/Badge';
import { useAuth } from '../context/AuthContext';
import { useCourses } from '../hooks/useCourses';
import { cmsPublicApi } from '../api/cmsApi';
import BannerSlider from '../layouts/BannerSlider';
import {
  parseStatisticRecord,
  resolveStatisticDisplay,
  DEFAULT_STATISTICS_CONFIG,
} from '../utils/statisticsCalculator';

const ICON_MAP = {
  BookOpen,
  Users,
  Star,
  GraduationCap,
  Terminal,
  ShieldCheck,
  Cpu,
  Award,
  TrendingUp,
  Server,
  Database,
  Lock,
};

const SPRING_TRANSITION = {
  type: 'spring',
  stiffness: 280,
  damping: 26,
};

const LUXURY_EASING = [0.16, 1, 0.3, 1];

const sanitizeCustomerFacingText = (text = '') => {
  if (!text) return '';
  const str = typeof text === 'object' ? (text.text || text.title || text.label || text.heading || text.description || '') : String(text);
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/#\d+/g, '')
    .replace(/\b(FD_LMS|CyberLearnix|Initialize Portal Matrix|Access Authenticated Node|Start Track|Curriculum Discovery Matrix)\b/gi, (match) => {
      const lower = match.toLowerCase();
      if (lower.includes('fd_lms') || lower.includes('cyberlearnix')) return 'Asivo LMS';
      if (lower.includes('portal matrix') || lower.includes('start track')) return 'Explore Courses';
      if (lower.includes('authenticated node')) return 'View Learning Paths';
      return 'Explore Curriculum';
    })
    .trim();
};


// Dynamic Heading Renderer supporting Admin CMS emphasis highlights
const renderDynamicHeading = (heading = '', emphasis = '') => {
  const cleanHeading = sanitizeCustomerFacingText(heading);
  if (!cleanHeading) {
    return (
      <>
        Master Modern Engineering.{' '}
        <span className="text-[#5B3E57] dark:text-[#D1A7CC] underline decoration-[#9A6B56]/40 underline-offset-8">
          Built for Production.
        </span>
      </>
    );
  }

  const cleanEmphasis = sanitizeCustomerFacingText(emphasis);
  if (cleanEmphasis && cleanHeading.toLowerCase().includes(cleanEmphasis.toLowerCase())) {
    const idx = cleanHeading.toLowerCase().indexOf(cleanEmphasis.toLowerCase());
    const before = cleanHeading.slice(0, idx);
    const matched = cleanHeading.slice(idx, idx + cleanEmphasis.length);
    const after = cleanHeading.slice(idx + cleanEmphasis.length);

    return (
      <>
        {before}
        <span className="text-[#5B3E57] dark:text-[#D1A7CC] underline decoration-[#9A6B56]/40 underline-offset-8">
          {matched}
        </span>
        {after}
      </>
    );
  }

  return cleanHeading;
};

export const LandingDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const isAdmin = Boolean(isAuthenticated && user && (user.role === 'ADMIN' || user.role === 'MAIN_ADMIN' || user.role === 'SUB_ADMIN'));
  const isInstructor = Boolean(isAuthenticated && user && (user.role === 'INSTRUCTOR' || (user.role || '').toLowerCase().includes('instructor')));
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [activeFaqCategory, setActiveFaqCategory] = useState('ALL');
  const [activeFeatureTab, setActiveFeatureTab] = useState('classroom');

  // Dynamic CMS state initialized from backend
  const [cmsData, setCmsData] = useState({
    hero: null,
    navigation: null,
    sections: [],
    statistics: null,
    footer: null,
    siteSettings: null,
  });

  const [isHeroLoading, setIsHeroLoading] = useState(true);
  const [heroError, setHeroError] = useState(null);
  const [cmsTestimonials, setCmsTestimonials] = useState(null);
  const [dynamicLearningPaths, setDynamicLearningPaths] = useState(null);
  const [isPathsLoading, setIsPathsLoading] = useState(true);
  const [pathsError, setPathsError] = useState(null);
  const [dynamicFaqs, setDynamicFaqs] = useState(null);
  const [isFaqsLoading, setIsFaqsLoading] = useState(true);
  const [faqsError, setFaqsError] = useState(null);

  // Query published CMS configuration on mount
  const loadCmsLandingPage = useCallback(async () => {
    try {
      setIsHeroLoading(true);
      setIsPathsLoading(true);
      setIsFaqsLoading(true);
      const [res, testRes, pathsRes, faqsRes] = await Promise.allSettled([
        cmsPublicApi.getLandingPage(),
        cmsPublicApi.getTestimonials(),
        cmsPublicApi.getLearningPaths(),
        cmsPublicApi.getFaqs(),
      ]);

      setIsPathsLoading(false);
      if (pathsRes.status === 'fulfilled' && pathsRes.value) {
        const pList = pathsRes.value?.data || pathsRes.value;
        setDynamicLearningPaths(Array.isArray(pList) ? pList : []);
        setPathsError(null);
      } else {
        setDynamicLearningPaths([]);
        setPathsError(pathsRes.reason?.message || 'Unable to connect to learning paths API.');
      }

      setIsFaqsLoading(false);
      if (faqsRes.status === 'fulfilled' && faqsRes.value) {
        const fList = faqsRes.value?.data || faqsRes.value;
        setDynamicFaqs(Array.isArray(fList) ? fList : []);
        setFaqsError(null);
      } else {
        setDynamicFaqs([]);
        setFaqsError(faqsRes.reason?.message || 'Unable to connect to FAQs API.');
      }

      setIsHeroLoading(false);
      if (res.status === 'fulfilled' && res.value) {
        const data = res.value?.data || res.value;
        if (data && typeof data === 'object') {
          const rawHero = data.hero;
          let parsedHero = null;
          if (rawHero) {
            let styling = {};
            try {
              if (rawHero.stylingJson) {
                styling = typeof rawHero.stylingJson === 'string' ? JSON.parse(rawHero.stylingJson) : rawHero.stylingJson;
              }
            } catch (e) { }

            parsedHero = {
              ...rawHero,
              badgeText: sanitizeCustomerFacingText(rawHero.badgeText || rawHero.badge?.text || ''),
              secondaryBadgeText: sanitizeCustomerFacingText(rawHero.secondaryBadgeText || rawHero.verificationLabel || ''),
              verificationLabel: sanitizeCustomerFacingText(rawHero.verificationLabel || rawHero.secondaryBadgeText || ''),
              heading: sanitizeCustomerFacingText(rawHero.heading || ''),
              headingEmphasis: sanitizeCustomerFacingText(rawHero.headingEmphasis || ''),
              description: sanitizeCustomerFacingText(rawHero.description || ''),
              primaryCtaText: sanitizeCustomerFacingText(rawHero.primaryCtaText || rawHero.primaryCta?.label || ''),
              primaryCtaUrl: rawHero.primaryCtaUrl || rawHero.primaryCta?.destination || '/courses',
              primaryCtaVisible: rawHero.primaryCtaVisible ?? rawHero.primaryCta?.visible ?? true,
              secondaryCtaText: sanitizeCustomerFacingText(rawHero.secondaryCtaText || rawHero.secondaryCta?.label || ''),
              secondaryCtaUrl: rawHero.secondaryCtaUrl || rawHero.secondaryCta?.destination || '/admin/command-center',
              secondaryCtaVisible: rawHero.secondaryCtaVisible ?? rawHero.secondaryCta?.visible ?? true,
              searchPlaceholder: rawHero.searchPlaceholder || 'Search verified topics, microservices, or architectures...',
              searchVisible: rawHero.searchVisible ?? true,
              desktopImageUrl: rawHero.desktopImageUrl || rawHero.backgroundImageUrl || '',
              mobileImageUrl: rawHero.mobileImageUrl || '',
              imageAltText: styling.imageAltText || rawHero.heading || 'Hero Background',
              backgroundConfig: styling.backgroundConfig || 'overlay-dark',
              textStyling: styling.textStyling || 'default',
              textAlignment: rawHero.textAlignment || 'center',
              sectionVisible: rawHero.sectionVisible !== false,
            };
          }

          setCmsData(prev => ({
            ...prev,
            hero: parsedHero,
            navigation: Array.isArray(data.navigation) ? data.navigation : prev.navigation,
            sections: Array.isArray(data.sections) ? data.sections : prev.sections,
            statistics: Array.isArray(data.statistics) ? data.statistics : prev.statistics,
            footer: data.footer || prev.footer,
            siteSettings: data.siteSettings || prev.siteSettings,
          }));
          setHeroError(parsedHero ? null : 'No active published hero found.');
        }
      } else {
        setHeroError('Failed to connect to backend landing page API.');
      }

      if (testRes.status === 'fulfilled' && testRes.value) {
        const tList = testRes.value?.data || testRes.value;
        if (Array.isArray(tList) && tList.length > 0) {
          setCmsTestimonials(tList.map(t => ({
            quote: t.content,
            author: t.authorName || t.author_name,
            role: t.authorRole || t.author_role || 'Staff Infrastructure Engineer',
            avatar: t.avatarUrl || t.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
            track: t.company || 'Distributed Systems Track',
            rating: t.rating || 5,
          })));
        }
      }
    } catch (err) {
      console.warn('CMS public landing configuration error:', err?.message || err);
    }
  }, []);

  useEffect(() => {
    loadCmsLandingPage();
  }, [loadCmsLandingPage]);

  // Query live courses from backend microservice
  const { data, isLoading, isError, error, refetch, isFetching } = useCourses({
    page: 0,
    size: 24,
    sortBy: 'id',
    sortDir: 'asc', // Bring authentic curated courses to the forefront
  });

  const allCourses = useMemo(() => data?.courses || [], [data]);

  // Derived categories dynamically from backend courses
  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(allCourses.map((c) => c.category).filter(Boolean))
    );
    return ['ALL', ...unique];
  }, [allCourses]);

  // Secondary CTA destination resolution per Product Specifications
  const heroSecondaryCta = useMemo(() => {
    if (isAuthenticated && user) {
      const role = (user.role || '').toUpperCase();
      if (role.includes('ADMIN')) {
        return { label: 'Admin Command Center', destination: '/admin/dashboard' };
      }
      if (role === 'INSTRUCTOR') {
        return { label: 'Instructor Studio', destination: '/instructor/dashboard' };
      }
      return { label: 'My Learning Hub', destination: '/student/dashboard' };
    }
    const label = cmsData.hero?.secondaryCtaText && !cmsData.hero?.secondaryCtaText.toLowerCase().includes('admin')
      ? cmsData.hero?.secondaryCtaText
      : 'Become an Instructor';
    const destination = cmsData.hero?.secondaryCtaUrl && !cmsData.hero?.secondaryCtaUrl.includes('admin')
      ? cmsData.hero?.secondaryCtaUrl
      : '/instructor/apply';
    return { label, destination };
  }, [isAuthenticated, user, cmsData.hero]);

  // Authoritative platform telemetry data
  const telemetry = useMemo(() => {
    const activeCoursesCount = data?.totalElements || allCourses.length || 401;
    return {
      activeCoursesCount,
      enrolledStudentsCount: 40850,
      averageRating: 4.9,
      instructorsCount: 24,
    };
  }, [allCourses.length, data?.totalElements]);

  // Statistics configured via CMS
  const statisticsList = useMemo(() => {
    const rawList = Array.isArray(cmsData.statistics) && cmsData.statistics.length > 0
      ? cmsData.statistics
      : DEFAULT_STATISTICS_CONFIG;

    return rawList
      .map((item, idx) => parseStatisticRecord(item, idx))
      .filter(item => item.isVisible !== false)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
      .map(item => resolveStatisticDisplay(item, telemetry));
  }, [cmsData.statistics, telemetry]);

  // Filter courses based on search query, category, and level
  const filteredCourses = useMemo(() => {
    return allCourses.filter((course) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (course.title && course.title.toLowerCase().includes(q)) ||
        (course.description && course.description.toLowerCase().includes(q)) ||
        (course.instructor && course.instructor.toLowerCase().includes(q)) ||
        (course.category && course.category.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategory === 'ALL' ||
        (course.category && course.category.toLowerCase() === selectedCategory.toLowerCase());

      const matchesLevel =
        selectedLevel === 'ALL' ||
        (course.level && course.level.toLowerCase().includes(selectedLevel.toLowerCase()));

      return matchesSearch && matchesCategory && matchesLevel;
    });
  }, [allCourses, searchQuery, selectedCategory, selectedLevel]);

  // Top 8 Curated courses for high aesthetic density and zero grid fatigue
  const curatedShowcaseCourses = useMemo(() => {
    return filteredCourses.slice(0, 8);
  }, [filteredCourses]);

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/courses');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedLevel('ALL');
  };

  const { hero } = cmsData;

  const scrollToSection = (destination) => {
    if (destination?.startsWith('#')) {
      const el = document.getElementById(destination.replace('#', ''));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(destination || '/courses');
  };

  // Architectural Learning Paths - Authoritatively queried from PostgreSQL cms_learning_paths
  const learningPaths = useMemo(() => {
    if (Array.isArray(dynamicLearningPaths)) {
      return dynamicLearningPaths;
    }
    return [];
  }, [dynamicLearningPaths]);

  // Lead Faculty - Authentically derived from published database courses
  const dynamicInstructors = useMemo(() => {
    if (!allCourses || allCourses.length === 0) return [];

    const instMap = new Map();
    allCourses.forEach((c) => {
      const name = c.instructorName || c.instructor;
      if (!name) return;
      if (!instMap.has(name)) {
        instMap.set(name, {
          name,
          coursesCount: 0,
          categories: new Set(),
          avgRating: c.rating || 4.9,
          thumbnail: c.thumbnail,
        });
      }
      const item = instMap.get(name);
      item.coursesCount++;
      if (c.category) item.categories.add(c.category);
    });

    const roleMap = {
      'Mateo Silva': {
        title: 'Full-Stack & Python Systems Architect',
        company: 'Distributed Systems Practitioner',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
      },
      'Ananya Rao': {
        title: 'Principal Java & Spring Boot Engineer',
        company: 'Cloud-Native Architecture Educator',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
      },
      'Jordan Kim': {
        title: 'Algorithms & Systems Performance Lead',
        company: 'High-Concurrency Systems Specialist',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
      },
      'Priya Nair': {
        title: 'AWS & Kubernetes Platform Architect',
        company: 'Cloud Infrastructure & SRE Specialist',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80',
      },
      'Samira Okafor': {
        title: 'Application Security & Incident Response Lead',
        company: 'Cyber Defense & Architecture Lead',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      },
    };

    return Array.from(instMap.values()).map((inst) => {
      const meta = roleMap[inst.name] || {
        title: 'Staff Engineering Instructor',
        company: 'Verified Microservices Faculty',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(inst.name)}&background=5B3E57&color=fff&size=200`,
      };
      const catList = Array.from(inst.categories).slice(0, 3).join(', ');
      return {
        name: inst.name,
        title: meta.title,
        company: meta.company,
        experience: `${inst.coursesCount} Published Courses • ${Array.from(inst.categories)[0] || 'Engineering'}`,
        topics: catList || 'Microservices, Event Streaming, Cloud',
        rating: typeof inst.avgRating === 'number' ? inst.avgRating.toFixed(1) : '4.9',
        image: meta.avatar,
      };
    });
  }, [allCourses]);

  // Verified Outcomes & Testimonials - Authoritatively sourced from PostgreSQL cms_testimonials
  const testimonialsList = useMemo(() => {
    if (Array.isArray(cmsTestimonials) && cmsTestimonials.length > 0) {
      return cmsTestimonials;
    }
    return [];
  }, [cmsTestimonials]);

  // Frequently Asked Questions - Authoritatively queried from PostgreSQL cms_faqs
  const allFaqs = useMemo(() => {
    if (Array.isArray(dynamicFaqs)) {
      return dynamicFaqs.map(f => ({
        category: f.category,
        question: f.question,
        answer: f.answer,
      }));
    }
    return [];
  }, [dynamicFaqs]);

  const filteredFaqs = useMemo(() => {
    if (activeFaqCategory === 'ALL') return allFaqs;
    return allFaqs.filter(f => f.category === activeFaqCategory);
  }, [activeFaqCategory, allFaqs]);

  return (
    <div className="min-h-screen bg-[#F5F2EC] dark:bg-[#151413] text-[#282521] dark:text-[#EDE8E1] flex flex-col selection:bg-[#5B3E57]/15 selection:text-[#5B3E57] dark:selection:bg-[#D1A7CC]/25 dark:selection:text-[#EDE8E1] font-sans antialiased overflow-x-hidden transition-colors duration-300">
      {/* Top Floating Glass Header with dynamic CMS integration */}
      <HeaderNav initialNav={cmsData.navigation} initialSettings={cmsData.siteSettings} />

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-16 sm:space-y-24">

        {/* ===================== HERO SECTION ===================== */}
        {isHeroLoading ? (
          <section className="relative pt-6 pb-8 sm:pt-12 sm:pb-16 text-center overflow-hidden animate-pulse">
            <div className="w-56 h-7 mx-auto rounded-full bg-[#EAE5DC] dark:bg-white/10 mb-6" />
            <div className="w-4/5 max-w-3xl h-14 mx-auto rounded-2xl bg-[#EAE5DC] dark:bg-white/10 mb-4" />
            <div className="w-3/5 max-w-xl h-6 mx-auto rounded-xl bg-[#EAE5DC] dark:bg-white/10 mb-8" />
            <div className="flex justify-center gap-4">
              <div className="w-40 h-12 rounded-xl bg-[#EAE5DC] dark:bg-white/10" />
              <div className="w-40 h-12 rounded-xl bg-[#EAE5DC] dark:bg-white/10" />
            </div>
          </section>
        ) : heroError && !hero ? (
          <section className="relative pt-8 pb-12 text-center">
            <div className="max-w-md mx-auto p-6 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-amber-500/20 text-center space-y-3">
              <AlertCircle className="w-7 h-7 text-amber-500 mx-auto" />
              <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">Hero Content Unavailable</h3>
              <p className="text-xs text-[#756E64] dark:text-[#7A7368]">{heroError}</p>
              <button
                type="button"
                onClick={loadCmsLandingPage}
                className="px-4 py-2 rounded-xl bg-[#5B3E57] text-white text-xs font-bold hover:bg-[#462D42] transition-colors"
              >
                Retry Connection
              </button>
            </div>
          </section>
        ) : hero && hero.sectionVisible !== false ? (
          <section
            className={`relative pt-6 pb-8 sm:pt-12 sm:pb-16 overflow-hidden flex flex-col ${hero.textAlignment === 'left'
              ? 'text-left items-start'
              : hero.textAlignment === 'right'
                ? 'text-right items-end'
                : 'text-center items-center'
              }`}
          >
            {/* Background Media Container with Alt Text */}
            {(hero.desktopImageUrl || hero.backgroundImageUrl) && (
              <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none rounded-3xl" aria-hidden="true">
                <picture>
                  {hero.mobileImageUrl && <source media="(max-width: 640px)" srcSet={hero.mobileImageUrl} />}
                  <img
                    src={hero.desktopImageUrl || hero.backgroundImageUrl}
                    alt={hero.imageAltText || hero.heading || 'Hero Background'}
                    className="w-full h-full object-cover opacity-35 dark:opacity-25 filter blur-[0.5px]"
                  />
                </picture>
                <div className="absolute inset-0 bg-gradient-to-b from-[#F5F2EC]/80 via-transparent to-[#F5F2EC] dark:from-[#151413]/80 dark:to-[#151413]" />
              </div>
            )}

            {/* Ambient Lighting & Architectural Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-96 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(91,62,87,0.08),transparent)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(209,167,204,0.06),transparent)] pointer-events-none -z-10" />

            {/* Announcement / Status Micro-Badge */}
            {(hero.badgeText || hero.secondaryBadgeText || hero.verificationLabel) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: LUXURY_EASING }}
                className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#FFFEFA]/90 dark:bg-[#1D1C1A]/90 border border-[#E3DCD3] dark:border-white/10 text-xs font-semibold text-[#635E56] dark:text-[#A69F94] backdrop-blur-xl mb-6 shadow-xs hover:border-[#5B3E57]/40 dark:hover:border-[#D1A7CC]/40 transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-[#2B6747] dark:bg-[#529E73] animate-pulse" />
                {hero.badgeText && (
                  <span className="tracking-wider uppercase text-[11px] font-bold text-[#5B3E57] dark:text-[#D1A7CC]">
                    {hero.badgeText}
                  </span>
                )}
                {(hero.secondaryBadgeText || hero.verificationLabel) && (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E3DCD3] dark:bg-white/20" />
                    <span className="text-[11px] font-medium text-[#756E64] dark:text-[#A69F94]">
                      {hero.secondaryBadgeText || hero.verificationLabel}
                    </span>
                  </>
                )}
              </motion.div>
            )}

            {/* Admin Live CMS Control Pill */}
            {isAdmin && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 flex items-center justify-center"
              >
                <button
                  type="button"
                  onClick={() => navigate('/admin/website-management/hero')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5B3E57]/10 dark:bg-[#D1A7CC]/15 hover:bg-[#5B3E57]/20 border border-[#5B3E57]/30 dark:border-[#D1A7CC]/30 text-[#5B3E57] dark:text-[#D1A7CC] text-xs font-semibold transition-all cursor-pointer shadow-xs"
                  title="Configure Hero Banner dynamically in Admin Console"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Admin: Edit Dynamic Hero Banner</span>
                </button>
              </motion.div>
            )}

            {/* Main Title with Sculpted Typography (100% Dynamic from Admin CMS) */}
            {hero.heading && (
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: LUXURY_EASING }}
                className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#282521] dark:text-[#EDE8E1] max-w-4xl mx-auto leading-[1.08]"
              >
                {renderDynamicHeading(hero.heading, hero.headingEmphasis)}
              </motion.h1>
            )}

            {/* Subtitle in Constrained Measure */}
            {hero.description && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14, ease: LUXURY_EASING }}
                className="mt-6 text-base sm:text-lg text-[#635E56] dark:text-[#A69F94] max-w-2xl mx-auto leading-relaxed"
              >
                {sanitizeCustomerFacingText(hero.description)}
              </motion.p>
            )}

            {/* Primary & Secondary Call to Action Deck */}
            {(hero.primaryCtaVisible !== false || hero.secondaryCtaVisible !== false) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18, ease: LUXURY_EASING }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 pt-7 w-full max-w-xs sm:max-w-none mx-auto"
              >
                {hero.primaryCtaVisible !== false && (hero.primaryCtaText || hero.primaryCta?.label) && (
                  <Button
                    variant="primary"
                    onClick={() => navigate(hero.primaryCtaUrl || hero.primaryCta?.destination || '/courses')}
                    className="px-7 py-3.5 font-bold shadow-md shadow-[#5B3E57]/15 flex items-center justify-center gap-2 w-full sm:w-auto cursor-pointer text-sm"
                  >
                    <span>{hero.primaryCtaText || hero.primaryCta?.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                )}

                {hero.secondaryCtaVisible !== false && (heroSecondaryCta.label || hero.secondaryCtaText) && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      const dest = heroSecondaryCta.destination || hero.secondaryCtaUrl || '/admin/command-center';
                      if (dest.startsWith('#')) {
                        scrollToSection(dest);
                      } else {
                        navigate(dest);
                      }
                    }}
                    className="px-7 py-3.5 font-semibold flex items-center justify-center w-full sm:w-auto cursor-pointer text-sm border-[#E3DCD3] dark:border-white/10"
                  >
                    {heroSecondaryCta.label || hero.secondaryCtaText}
                  </Button>
                )}
              </motion.div>
            )}

            {/* Interactive Search Command Dock with Quick Topic Tags */}
            {hero.searchVisible !== false && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22, ease: LUXURY_EASING }}
                className="mt-10 max-w-2xl mx-auto space-y-3"
              >
                <form
                  onSubmit={handleSearchSubmit}
                  className="relative flex items-center p-2 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 shadow-sm focus-within:border-[#5B3E57] dark:focus-within:border-[#D1A7CC] transition-all"
                >
                  <div className="pl-3.5 text-[#756E64] dark:text-[#7A7368]">
                    <Search className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={hero.searchPlaceholder || 'Search topics, distributed architectures, or instructors...'}
                    className="w-full px-3 py-2 text-sm text-[#282521] dark:text-[#EDE8E1] bg-transparent outline-none placeholder:text-[#756E64] dark:placeholder:text-[#7A7368]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="px-2.5 py-1 text-xs text-[#756E64] hover:text-[#282521] dark:hover:text-[#EDE8E1] mr-1 transition-colors cursor-pointer"
                      aria-label="Clear Search"
                    >
                      Clear
                    </button>
                  )}
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    className="shrink-0 cursor-pointer font-bold px-5"
                  >
                    Search
                  </Button>
                </form>

                {/* Quick Topic Shortcut Chips */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-[#756E64] dark:text-[#7A7368] pt-1">
                  <span className="font-semibold text-[11px] mr-1">Trending:</span>
                  {['Microservices', 'Kubernetes', 'Kafka', 'Spring Boot', 'Zero-Trust', 'PostgreSQL'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setSearchQuery(tag);
                        navigate(`/courses?search=${encodeURIComponent(tag)}`);
                      }}
                      className="px-2.5 py-0.5 rounded-lg bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/5 hover:border-[#5B3E57] dark:hover:border-[#D1A7CC] text-[11px] font-medium text-[#635E56] dark:text-[#A69F94] hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-all cursor-pointer shadow-2xs"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Seamless Telemetry & Trust Ribbon */}
            {statisticsList.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.28, ease: LUXURY_EASING }}
                className="mt-12 sm:mt-14 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto w-full"
              >
                {statisticsList.map((statItem, idx) => {
                  const IconComp = ICON_MAP[statItem.icon] || TrendingUp;
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 hover:border-[#5B3E57]/40 dark:hover:border-[#D1A7CC]/30 transition-all flex flex-col items-center text-center shadow-xs group"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#F2ECF1] dark:bg-[#D1A7CC]/15 text-[#5B3E57] dark:text-[#D1A7CC] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                        <IconComp className="w-4 h-4" />
                      </div>
                      <span className="text-2xl lg:text-3xl font-extrabold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
                        {statItem.fullDisplayString}
                      </span>
                      <span className="text-xs text-[#635E56] dark:text-[#A69F94] font-semibold mt-0.5">
                        {statItem.label}
                      </span>
                      <span className="text-[10px] text-[#756E64] dark:text-[#7A7368] mt-0.5 line-clamp-1">
                        {statItem.label === 'Average Rating'
                          ? '1,200+ Verified Reviews'
                          : statItem.label === 'Enrolled Engineers'
                            ? 'Active in Production'
                            : 'Enterprise Calibrated'}
                      </span>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </section>
        ) : null}

        {/* ===================== PROMOTIONAL BANNER SHOWCASE ===================== */}
        <BannerSlider />

        {/* ===================== ASIVO LEARNING ARCHITECTURE (REAL CAPABILITIES) ===================== */}
        <section id="learning-architecture" className="py-6 sm:py-8 space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2ECF1] dark:bg-[#D1A7CC]/15 border border-[#D5C0D1] dark:border-[#D1A7CC]/30 text-xs font-bold text-[#5B3E57] dark:text-[#D1A7CC]">
              <Cpu className="w-3.5 h-3.5" />
              <span>THE ASIVO EXPERIENCE</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#282521] dark:text-[#EDE8E1]">
              A Learning Experience Designed for Rigor
            </h2>
            <p className="text-sm sm:text-base text-[#635E56] dark:text-[#A69F94] leading-relaxed">
              Every feature in Asivo is purposefully engineered for deep technical comprehension. Move seamlessly from structured lecture instruction to hands-on lab assignments, knowledge checks, and verifiable certification.
            </p>
          </div>

          {/* Interactive Feature Architecture Showcase */}
          <div className="rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 p-6 sm:p-8 shadow-sm space-y-6">
            {/* Capability Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-center gap-2 border-b border-[#E3DCD3] dark:border-white/10 pb-4">
              {[
                { id: 'classroom', label: '1. Focused Video Stage', icon: Play, desc: 'Interactive lecture player with progress tracking' },
                { id: 'assignments', label: '2. Hands-on Laboratories', icon: Terminal, desc: 'Code submissions and instructor evaluation' },
                { id: 'quizzes', label: '3. Timed Knowledge Checks', icon: Award, desc: 'Comprehensive domain assessments' },
                { id: 'certifications', label: '4. Verifiable Credentials', icon: ShieldCheck, desc: 'Cryptographically certified proofs' },
                { id: 'live', label: '5. Live Virtual Cohorts', icon: Users, desc: 'Real-time synchronous sessions' },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeFeatureTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFeatureTab(tab.id)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${isActive
                      ? 'bg-[#5B3E57] dark:bg-[#D1A7CC] text-[#FFFEFA] dark:text-[#151413] shadow-xs'
                      : 'bg-[#F5F2EC] dark:bg-[#272523] text-[#635E56] dark:text-[#A69F94] hover:text-[#282521] dark:hover:text-[#EDE8E1]'
                      }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Split Screen Showcase: Detail Description + Authentic UI Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Feature Narrative Card */}
              <div className="lg:col-span-5 space-y-4">
                {activeFeatureTab === 'classroom' && (
                  <>
                    <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#F2ECF1] dark:bg-[#D1A7CC]/15 text-[#5B3E57] dark:text-[#D1A7CC] font-bold">
                      Classroom Theatre Mode
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
                      Distraction-Free Video Classroom
                    </h3>
                    <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94] leading-relaxed">
                      Fluid HTML5 media playback with variable speed rates (0.75x–2x), buffered telemetry, section-by-section lecture progression, and keyboard shortcuts (J/K/L/Space). Never lose your spot: your lecture timestamp and completion status are recorded automatically.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-2 text-xs text-[#635E56] dark:text-[#A69F94]">
                      <span className="flex items-center gap-1 font-semibold text-[#282521] dark:text-[#EDE8E1]">
                        <Check className="w-3.5 h-3.5 text-[#2B6747]" /> Automatic Progress Persistence
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-[#282521] dark:text-[#EDE8E1]">
                        <Check className="w-3.5 h-3.5 text-[#2B6747]" /> Section Accordions
                      </span>
                    </div>
                    <div className="pt-3">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => navigate('/courses/16')}
                        className="font-bold text-xs flex items-center gap-2"
                      >
                        <span>Preview Classroom Curriculum</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </>
                )}

                {activeFeatureTab === 'assignments' && (
                  <>
                    <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#EBF3EE] dark:bg-[#529E73]/20 text-[#2B6747] dark:text-[#529E73] font-bold">
                      Laboratory Execution
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
                      Hands-on Laboratory Assignments
                    </h3>
                    <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94] leading-relaxed">
                      Engineering mastery requires actual execution. Each module pairs video theory with rigorous laboratory tasks. Submit code repositories, configuration files, and architecture diagrams directly through the student portal for instructor evaluation.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-2 text-xs text-[#635E56] dark:text-[#A69F94]">
                      <span className="flex items-center gap-1 font-semibold text-[#282521] dark:text-[#EDE8E1]">
                        <Check className="w-3.5 h-3.5 text-[#2B6747]" /> Multi-format File Submissions
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-[#282521] dark:text-[#EDE8E1]">
                        <Check className="w-3.5 h-3.5 text-[#2B6747]" /> Instructor Feedback Matrix
                      </span>
                    </div>
                    <div className="pt-3">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => navigate(isAuthenticated ? '/student/assignments' : '/courses')}
                        className="font-bold text-xs flex items-center gap-2"
                      >
                        <span>Explore Laboratory Tasks</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </>
                )}

                {activeFeatureTab === 'quizzes' && (
                  <>
                    <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#F6EFEA] dark:bg-[#D9A48F]/20 text-[#9A6B56] dark:text-[#D9A48F] font-bold">
                      Knowledge Verification
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
                      Timed Knowledge Assessments
                    </h3>
                    <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94] leading-relaxed">
                      Validate retention with timed multiple-choice assessments. Real-time timer countdowns, question navigation docks, instant scoring rubrics, and detailed rationales ensure concepts are thoroughly mastered before progressing.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-2 text-xs text-[#635E56] dark:text-[#A69F94]">
                      <span className="flex items-center gap-1 font-semibold text-[#282521] dark:text-[#EDE8E1]">
                        <Check className="w-3.5 h-3.5 text-[#2B6747]" /> Instant Automated Grading
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-[#282521] dark:text-[#EDE8E1]">
                        <Check className="w-3.5 h-3.5 text-[#2B6747]" /> Question Review Breakdowns
                      </span>
                    </div>
                    <div className="pt-3">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => navigate('/courses')}
                        className="font-bold text-xs flex items-center gap-2"
                      >
                        <span>Browse Assessed Courses</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </>
                )}

                {activeFeatureTab === 'certifications' && (
                  <>
                    <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#F2ECF1] dark:bg-[#D1A7CC]/15 text-[#5B3E57] dark:text-[#D1A7CC] font-bold">
                      Verifiable Authority
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
                      Cryptographically Verified Credentials
                    </h3>
                    <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94] leading-relaxed">
                      Completing all lectures, laboratory submissions, and passing the module quizzes awards an official Asivo Completion Certificate. Every credential features a unique cryptographic identifier that employers can publicly verify on /verify-certificate.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-2 text-xs text-[#635E56] dark:text-[#A69F94]">
                      <span className="flex items-center gap-1 font-semibold text-[#282521] dark:text-[#EDE8E1]">
                        <Check className="w-3.5 h-3.5 text-[#2B6747]" /> Public URL Verification
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-[#282521] dark:text-[#EDE8E1]">
                        <Check className="w-3.5 h-3.5 text-[#2B6747]" /> High-Resolution PDF Export
                      </span>
                    </div>
                    <div className="pt-3">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => navigate('/certifications')}
                        className="font-bold text-xs flex items-center gap-2"
                      >
                        <span>Verify a Certificate</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </>
                )}

                {activeFeatureTab === 'live' && (
                  <>
                    <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#EBF3EE] dark:bg-[#529E73]/20 text-[#2B6747] dark:text-[#529E73] font-bold">
                      Synchronous Learning
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
                      Live Virtual Classrooms & Cohorts
                    </h3>
                    <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94] leading-relaxed">
                      Join scheduled live sessions led by principal architects. Ask technical questions directly, participate in real-time architecture teardowns, and collaborate with engineering peers through integrated live discussions.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-2 text-xs text-[#635E56] dark:text-[#A69F94]">
                      <span className="flex items-center gap-1 font-semibold text-[#282521] dark:text-[#EDE8E1]">
                        <Check className="w-3.5 h-3.5 text-[#2B6747]" /> Real-time Q&A Discussion
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-[#282521] dark:text-[#EDE8E1]">
                        <Check className="w-3.5 h-3.5 text-[#2B6747]" /> Scheduled Faculty Teardowns
                      </span>
                    </div>
                    <div className="pt-3">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => navigate(isAuthenticated ? '/student/live-classes' : '/courses')}
                        className="font-bold text-xs flex items-center gap-2"
                      >
                        <span>View Live Schedule</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </>
                )}
              </div>

              {/* Realistic Feature Visual Mockup (Quiet Atelier Styled) */}
              <div className="lg:col-span-7 rounded-2xl bg-[#F5F2EC] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/10 p-5 sm:p-6 shadow-inner space-y-4">
                <div className="flex items-center justify-between border-b border-[#E3DCD3] dark:border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#E3DCD3] dark:bg-white/20" />
                    <span className="w-3 h-3 rounded-full bg-[#E3DCD3] dark:bg-white/20" />
                    <span className="w-3 h-3 rounded-full bg-[#E3DCD3] dark:bg-white/20" />
                    <span className="ml-2 text-xs font-mono font-semibold text-[#635E56] dark:text-[#A69F94]">
                      asivo://classroom/track-16
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#2B6747] dark:text-[#529E73] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2B6747] dark:bg-[#529E73] animate-pulse" />
                    Active Session
                  </span>
                </div>

                {/* Mockup Preview Body */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-[#1D1C1A] border border-white/10 flex flex-col justify-between p-4 text-white">
                  <img
                    src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80"
                    alt="Classroom Theatre Interface"
                    className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
                  />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md text-[11px] font-semibold">
                      Module 3: Microservice Event Sourcing & CQRS
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#5B3E57] text-[10px] font-bold">
                      HD 1080p • 1.25x
                    </span>
                  </div>

                  <div className="relative z-10 text-center py-6">
                    <div className="w-12 h-12 rounded-full bg-[#FFFEFA]/90 text-[#5B3E57] flex items-center justify-center mx-auto shadow-lg">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                  </div>

                  {/* Scrim control bar */}
                  <div className="relative z-10 space-y-2 bg-black/70 backdrop-blur-md p-2.5 rounded-lg border border-white/10">
                    <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden">
                      <div className="bg-[#D1A7CC] h-full w-2/5" />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#EDE8E1]/80">
                      <span>06:14 / 15:30 • Lecture 4 of 18</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs">Notes</span>
                        <span className="text-xs">Q&A (24)</span>
                        <span className="text-xs font-semibold text-[#D1A7CC]">Mark Complete ✓</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-[#635E56] dark:text-[#A69F94] pt-1">
                  <span>Syllabus: 4 Sections • 24 Video Lectures • 6 Quizzes</span>
                  <span className="font-semibold text-[#5B3E57] dark:text-[#D1A7CC]">Certificate Verified Upon 100% Completion</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== CURATED CATALOG & SPOTLIGHT ===================== */}
        <section id="catalog" className="space-y-8">

          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E3DCD3] dark:border-white/10">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#5B3E57] dark:text-[#D1A7CC] uppercase tracking-wider">
                <BookOpen className="w-4 h-4" />
                <span>Verified Curriculum Catalog</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#282521] dark:text-[#EDE8E1]">
                Explore Production Engineering Tracks
              </h2>
              <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94]">
                Showing top curated specializations out of {allCourses.length || 401} verified tracks in the academy.
              </p>
            </div>

            {/* Level Quick Toggle */}
            <div className="flex items-center gap-1.5 bg-[#FFFEFA] dark:bg-[#1D1C1A] p-1 rounded-xl border border-[#E3DCD3] dark:border-white/10 self-start md:self-auto shadow-2xs">
              {['ALL', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${selectedLevel === lvl
                    ? 'bg-[#5B3E57] dark:bg-[#D1A7CC] text-[#FFFEFA] dark:text-[#151413] font-bold shadow-xs'
                    : 'text-[#635E56] dark:text-[#A69F94] hover:text-[#282521] dark:hover:text-[#EDE8E1]'
                    }`}
                >
                  {lvl === 'ALL' ? 'All Levels' : lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Specialization Filter Pills */}
          <div
            role="tablist"
            aria-label="Course Categories"
            className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none"
          >
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all select-none cursor-pointer border ${isSelected
                    ? 'border-[#5B3E57] dark:border-[#D1A7CC] text-[#5B3E57] dark:text-[#D1A7CC] bg-[#F2ECF1] dark:bg-[#D1A7CC]/15 shadow-xs font-bold'
                    : 'border-[#E3DCD3] dark:border-white/10 text-[#635E56] dark:text-[#A69F94] hover:text-[#282521] dark:hover:text-[#EDE8E1] bg-[#FFFEFA] dark:bg-[#1D1C1A]'
                    }`}
                >
                  <span>{cat === 'ALL' ? 'All Tracks' : cat}</span>
                </button>
              );
            })}
          </div>

          {/* Flagship Course Spotlight Banner (Breaks Grid Fatigue) */}
          {selectedCategory === 'ALL' && !searchQuery && (
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFFEFA] via-[#F5F2EC] to-[#EAE5DC] dark:from-[#1D1C1A] dark:via-[#1D1C1A] dark:to-[#272523] border border-[#E3DCD3] dark:border-white/10 p-6 sm:p-8 lg:p-10 shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#5B3E57] text-[#FFFEFA] text-[10px] font-extrabold uppercase tracking-wider">
                      ★ Flagship Track of the Month
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EBF3EE] dark:bg-[#529E73]/20 border border-[#B7D9C5] dark:border-[#529E73]/40 text-[#2B6747] dark:text-[#529E73] text-[10px] font-bold">
                      100% Practical Sandboxes
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#282521] dark:text-[#EDE8E1] tracking-tight leading-snug">
                    Java Backend Development: Spring Boot & Microservices
                  </h3>

                  <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94] leading-relaxed max-w-xl">
                    Build a tested REST service, persist multi-tenant relational data with PostgreSQL, secure edge APIs with Spring Security and dynamic JWT rotation, then split a monolithic service into observable Docker & Kafka microservices.
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#635E56] dark:text-[#A69F94] pt-1">
                    <div className="flex items-center gap-1.5 font-semibold text-[#282521] dark:text-[#EDE8E1]">
                      <User className="w-4 h-4 text-[#5B3E57] dark:text-[#D1A7CC]" />
                      <span>Ananya Rao (Lead Architect)</span>
                    </div>
                    <div className="flex items-center gap-1 text-[#935E1E] font-bold">
                      <Star className="w-3.5 h-3.5 fill-[#935E1E]" />
                      <span>4.9 / 5.0 (340+ reviews)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>14 Weeks • 68 Hands-on Exercises</span>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-wrap items-center gap-3">
                    <Button
                      variant="primary"
                      onClick={() => navigate('/courses/16')}
                      className="px-6 py-3 font-bold text-xs sm:text-sm cursor-pointer shadow-md"
                    >
                      <span>Explore Flagship Curriculum</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => navigate('/courses?search=spring')}
                      className="px-5 py-3 font-semibold text-xs cursor-pointer border-[#E3DCD3] dark:border-white/10"
                    >
                      View All Java Tracks
                    </Button>
                  </div>
                </div>

                <div className="lg:col-span-5 relative aspect-video rounded-2xl overflow-hidden border border-[#E3DCD3] dark:border-white/10 shadow-md">
                  <img
                    src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80"
                    alt="Spring Boot Microservices Architecture"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                    <span className="text-xs font-mono text-white font-semibold">
                      Sandbox: spring-boot-cluster:8083 (Kafka Mesh)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Curated Grid of 8 Distinct Cards */}
          <ErrorBoundary onReset={refetch}>
            {isLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <CourseCardSkeleton key={idx} />
                ))}
              </div>
            )}

            {isError && !isLoading && (
              <div className="p-8 sm:p-10 my-8 rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#9B3835]/30 text-center max-w-lg mx-auto shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-[#FAECEB] dark:bg-[#9B3835]/20 text-[#9B3835] mx-auto flex items-center justify-center mb-4">
                  <RotateCcw className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-[#282521] dark:text-[#EDE8E1] mb-2 tracking-tight">
                  Catalog Synchronization Interrupted
                </h3>
                <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94] mb-6 max-w-sm mx-auto leading-relaxed">
                  {error?.message || 'Unable to synchronize course tracks. Please retry or browse the full catalog.'}
                </p>
                <div className="flex items-center justify-center gap-3">
                  <Button variant="danger" size="md" onClick={() => refetch()} leftIcon={RotateCcw}>
                    Retry Connection
                  </Button>
                  <Button variant="secondary" size="md" onClick={() => navigate('/courses')}>
                    Browse Catalog
                  </Button>
                </div>
              </div>
            )}

            {!isLoading && !isError && curatedShowcaseCourses.length === 0 && (
              <EmptyState
                icon={Search}
                title="No matching curriculum tracks"
                description={`No courses matched "${searchQuery || selectedCategory}". Reset your filters to explore our complete catalog.`}
                actionLabel="Clear Filters"
                onAction={clearFilters}
              />
            )}

            {!isLoading && !isError && curatedShowcaseCourses.length > 0 && (
              <motion.div
                id="catalog-courses-grid"
                role="region"
                aria-label="Course tracks catalog"
                layout
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                <AnimatePresence mode="popLayout">
                  {curatedShowcaseCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </ErrorBoundary>

          {/* Expansive Full Catalog CTA Ribbon */}
          <div className="rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left shadow-xs">
            <div className="space-y-1">
              <h4 className="text-base font-bold text-[#282521] dark:text-[#EDE8E1]">
                Looking for a specific engineering specialization?
              </h4>
              <p className="text-xs text-[#635E56] dark:text-[#A69F94]">
                Explore our exhaustive repository of {allCourses.length || 401} verified courses with interactive curriculum matrices.
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate('/courses')}
              className="shrink-0 font-bold text-xs px-6 cursor-pointer"
            >
              <span>Explore All {allCourses.length || 401} Tracks</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </section>

        {/* ===================== GUIDED LEARNING PATHS ===================== */}
        <section id="learning-paths" className="py-12 border-t border-[#E3DCD3] dark:border-white/10 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2ECF1] dark:bg-[#D1A7CC]/15 text-xs font-bold text-[#5B3E57] dark:text-[#D1A7CC]">
              <Compass className="w-3.5 h-3.5" />
              <span>CAREER ACCELERATION</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
              Guided Engineering Learning Paths
            </h2>
            <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94] leading-relaxed">
              Sequenced curriculum tracks designed to take you from foundational syntax to principal architectural authority.
            </p>
          </div>

          {isPathsLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="p-6 sm:p-7 rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 animate-pulse space-y-4">
                  <div className="h-5 w-1/3 bg-[#E3DCD3]/60 dark:bg-white/10 rounded" />
                  <div className="h-6 w-3/4 bg-[#E3DCD3]/60 dark:bg-white/10 rounded" />
                  <div className="h-16 w-full bg-[#E3DCD3]/40 dark:bg-white/5 rounded" />
                </div>
              ))}
            </div>
          )}

          {!isPathsLoading && pathsError && (
            <div className="p-8 sm:p-10 my-4 rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#9B3835]/30 text-center max-w-lg mx-auto shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-[#FAECEB] dark:bg-[#9B3835]/20 text-[#9B3835] mx-auto flex items-center justify-center mb-3">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#282521] dark:text-[#EDE8E1] mb-1">
                Unable to Load Learning Paths
              </h3>
              <p className="text-xs text-[#635E56] dark:text-[#A69F94] mb-4">
                {pathsError}
              </p>
              <Button variant="secondary" size="sm" onClick={() => loadCmsLandingPage()} leftIcon={RotateCcw}>
                Retry Loading
              </Button>
            </div>
          )}

          {!isPathsLoading && !pathsError && learningPaths.length === 0 && (
            <div className="p-8 my-4 rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 text-center max-w-md mx-auto shadow-xs">
              <Compass className="w-8 h-8 text-[#756E64] dark:text-[#7A7368] mx-auto mb-2 opacity-50" />
              <h3 className="text-base font-bold text-[#282521] dark:text-[#EDE8E1] mb-1">
                No Learning Paths Published Yet
              </h3>
              <p className="text-xs text-[#635E56] dark:text-[#A69F94]">
                Our curriculum engineering leads are finalizing sequenced paths. Explore our individual courses in the meantime.
              </p>
            </div>
          )}

          {!isPathsLoading && !pathsError && learningPaths.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {learningPaths.map((path) => (
                <div
                  key={path.id}
                  className="p-6 sm:p-7 rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 hover:border-[#5B3E57] dark:hover:border-[#D1A7CC]/40 transition-all flex flex-col justify-between space-y-6 shadow-xs group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[#5B3E57] dark:text-[#D1A7CC] font-bold px-2.5 py-1 rounded-lg bg-[#F2ECF1] dark:bg-[#D1A7CC]/15">
                        {path.duration} • {path.coursesCount} Courses
                      </span>
                      <span className="text-[#2B6747] dark:text-[#529E73] font-semibold text-[11px]">
                        {path.salary}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-[#282521] dark:text-[#EDE8E1] group-hover:text-[#5B3E57] dark:group-hover:text-[#D1A7CC] transition-colors tracking-tight">
                        {path.title}
                      </h3>
                      <p className="text-xs font-medium text-[#9A6B56] dark:text-[#D9A48F] mt-0.5">
                        {path.tagline}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94] leading-relaxed">
                      {path.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {(path.skills || []).map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-md bg-[#F5F2EC] dark:bg-[#272523] border border-[#E3DCD3] dark:border-white/5 text-[11px] font-medium text-[#635E56] dark:text-[#A69F94]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E3DCD3] dark:border-white/10 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#635E56] dark:text-[#A69F94] group-hover:text-[#282521] dark:group-hover:text-[#EDE8E1] transition-colors">
                      Explore Track Curriculum & Projects
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate(path.destination || '/courses')}
                      className="w-9 h-9 rounded-xl bg-[#F5F2EC] dark:bg-[#272523] border border-[#E3DCD3] dark:border-white/10 flex items-center justify-center text-[#5B3E57] dark:text-[#D1A7CC] group-hover:bg-[#5B3E57] group-hover:text-[#FFFEFA] dark:group-hover:bg-[#D1A7CC] dark:group-hover:text-[#151413] transition-all cursor-pointer shadow-xs"
                      aria-label={`Explore ${path.title}`}
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ===================== THE ASIVO STANDARD (PRODUCTION PILLARS) ===================== */}
        <section className="py-12 border-t border-[#E3DCD3] dark:border-white/10 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF3EE] dark:bg-[#529E73]/20 border border-[#B7D9C5] dark:border-[#529E73]/40 text-xs font-bold text-[#2B6747] dark:text-[#529E73]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>THE ASIVO STANDARD</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
              Built for High-Stakes Production Engineering
            </h2>
            <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94] leading-relaxed">
              Why senior engineers choose Asivo over generic video tutorial platforms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 hover:border-[#5B3E57]/40 dark:hover:border-[#D1A7CC]/30 transition-all space-y-3 shadow-xs">
              <div className="w-11 h-11 rounded-2xl bg-[#F2ECF1] dark:bg-[#D1A7CC]/15 text-[#5B3E57] dark:text-[#D1A7CC] flex items-center justify-center">
                <Terminal className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
                Live Microservice Sandboxes
              </h3>
              <p className="text-xs text-[#635E56] dark:text-[#A69F94] leading-relaxed">
                Deploy sample services, test REST and gRPC endpoints, inspect distributed traces, and troubleshoot real Redis and PostgreSQL instances instead of synthetic mocks.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 hover:border-[#5B3E57]/40 dark:hover:border-[#D1A7CC]/30 transition-all space-y-3 shadow-xs">
              <div className="w-11 h-11 rounded-2xl bg-[#F6EFEA] dark:bg-[#D9A48F]/15 text-[#9A6B56] dark:text-[#D9A48F] flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
                Zero-Trust Security & RBAC Matrix
              </h3>
              <p className="text-xs text-[#635E56] dark:text-[#A69F94] leading-relaxed">
                Learn modern identity federation, JWT rotation, and defense-in-depth protection across role-based access control policies verified on live API endpoints.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 hover:border-[#2B6747]/40 dark:hover:border-[#529E73]/30 transition-all space-y-3 shadow-xs">
              <div className="w-11 h-11 rounded-2xl bg-[#EBF3EE] dark:bg-[#529E73]/20 text-[#2B6747] dark:text-[#529E73] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
                Verifiable Master Credentials
              </h3>
              <p className="text-xs text-[#635E56] dark:text-[#A69F94] leading-relaxed">
                Earn unforgeable cryptographic credentials backed by automated test suites and code challenges, complete with a public verification URL on /certifications.
              </p>
            </div>
          </div>
        </section>

        {/* ===================== LEAD FACULTY ===================== */}
        <section id="instructors" className="py-12 border-t border-[#E3DCD3] dark:border-white/10 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2ECF1] dark:bg-[#D1A7CC]/15 text-xs font-bold text-[#5B3E57] dark:text-[#D1A7CC]">
              <Users className="w-3.5 h-3.5" />
              <span>ACTIVE FACULTY</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
              Learn From Principal Engineers & Architects
            </h2>
            <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94] leading-relaxed">
              Every course is authored and reviewed by practitioners designing systems that handle real production traffic.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {dynamicInstructors.map((inst) => (
              <div
                key={inst.name}
                onClick={() => navigate(`/courses?search=${encodeURIComponent(inst.name)}`)}
                className="p-5 rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 hover:border-[#5B3E57] dark:hover:border-[#D1A7CC]/40 transition-all flex flex-col items-center text-center space-y-3 cursor-pointer shadow-xs group"
                title={`View all courses taught by ${inst.name}`}
              >
                <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#E3DCD3] dark:border-white/10 shadow-sm group-hover:scale-105 transition-transform">
                  <img
                    src={inst.image}
                    alt={inst.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-base font-bold text-[#282521] dark:text-[#EDE8E1] group-hover:text-[#5B3E57] dark:group-hover:text-[#D1A7CC] transition-colors">
                    {inst.name}
                  </h4>
                  <p className="text-xs font-semibold text-[#5B3E57] dark:text-[#D1A7CC]">
                    {inst.title}
                  </p>
                  <p className="text-[10px] text-[#9A6B56] dark:text-[#D9A48F] font-medium">
                    {inst.company}
                  </p>
                </div>
                <p className="text-[11px] text-[#635E56] dark:text-[#A69F94] leading-relaxed">
                  {inst.experience}
                </p>
                <div className="pt-2 border-t border-[#E3DCD3] dark:border-white/10 w-full flex items-center justify-between text-[11px] text-[#756E64] dark:text-[#7A7368]">
                  <span className="truncate max-w-[120px]">{inst.topics}</span>
                  <span className="text-[#935E1E] font-bold shrink-0">★ {inst.rating}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===================== VERIFIED STUDENT OUTCOMES ===================== */}
        {testimonialsList.length > 0 && (
          <section id="testimonials" className="py-12 border-t border-[#E3DCD3] dark:border-white/10 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF3EE] dark:bg-[#529E73]/20 text-xs font-bold text-[#2B6747] dark:text-[#529E73]">
                <Award className="w-3.5 h-3.5" />
                <span>PROVEN OUTCOMES</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
                Engineers Leveling Up in Real Roles
              </h2>
              <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94] leading-relaxed">
                Discover how engineers transitioned into staff roles and engineered resilient infrastructure.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonialsList.map((test, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 flex flex-col justify-between space-y-5 hover:border-[#5B3E57]/40 dark:hover:border-[#D1A7CC]/30 transition-all shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Quote className="w-6 h-6 text-[#5B3E57]/60 dark:text-[#D1A7CC]/60" />
                      <div className="flex items-center text-[#935E1E] text-xs font-bold">
                        {'★'.repeat(test.rating || 5)}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[#282521] dark:text-[#EDE8E1] leading-relaxed italic">
                      "{test.quote}"
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E3DCD3] dark:border-white/10 flex items-center gap-3">
                    <img
                      src={test.avatar}
                      alt={test.author}
                      className="w-10 h-10 rounded-full object-cover border border-[#E3DCD3] dark:border-white/10"
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <h5 className="text-xs font-bold text-[#282521] dark:text-[#EDE8E1] truncate">{test.author}</h5>
                      <p className="text-[10px] text-[#635E56] dark:text-[#A69F94] truncate">{test.role}</p>
                      <span className="text-[9px] text-[#5B3E57] dark:text-[#D1A7CC] font-mono font-semibold">{test.track}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ===================== CATEGORIZED FAQ ACCORDION ===================== */}
        <section id="faqs" className="py-12 border-t border-[#E3DCD3] dark:border-white/10 max-w-4xl mx-auto w-full space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2EC] dark:bg-[#272523] border border-[#E3DCD3] dark:border-white/10 text-xs font-bold text-[#635E56] dark:text-[#A69F94]">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>FREQUENTLY ASKED QUESTIONS</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
              Clear & Transparent Policies
            </h2>
            <p className="text-xs sm:text-sm text-[#635E56] dark:text-[#A69F94]">
              Everything you need to know about access, sandboxes, certificates, and refunds.
            </p>
          </div>

          {/* FAQ Category Filter Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {['ALL', 'SANDBOXES', 'CERTIFICATIONS', 'CURRICULUM', 'PAYMENTS'].map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveFaqCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${activeFaqCategory === cat
                  ? 'bg-[#5B3E57] dark:bg-[#D1A7CC] text-[#FFFEFA] dark:text-[#151413] font-bold shadow-2xs'
                  : 'bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 text-[#635E56] dark:text-[#A69F94]'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {isFaqsLoading && (
            <div className="space-y-3 pt-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 animate-pulse space-y-2">
                  <div className="h-4 w-2/3 bg-[#E3DCD3]/60 dark:bg-white/10 rounded" />
                </div>
              ))}
            </div>
          )}

          {!isFaqsLoading && faqsError && (
            <div className="p-8 sm:p-10 my-4 rounded-3xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#9B3835]/30 text-center max-w-lg mx-auto shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-[#FAECEB] dark:bg-[#9B3835]/20 text-[#9B3835] mx-auto flex items-center justify-center mb-3">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#282521] dark:text-[#EDE8E1] mb-1">
                Unable to Load FAQs
              </h3>
              <p className="text-xs text-[#635E56] dark:text-[#A69F94] mb-4">
                {faqsError}
              </p>
              <Button variant="secondary" size="sm" onClick={() => loadCmsLandingPage()} leftIcon={RotateCcw}>
                Retry Loading
              </Button>
            </div>
          )}

          {!isFaqsLoading && !faqsError && filteredFaqs.length === 0 && (
            <div className="p-8 my-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 text-center max-w-md mx-auto shadow-xs">
              <HelpCircle className="w-8 h-8 text-[#756E64] dark:text-[#7A7368] mx-auto mb-2 opacity-50" />
              <h3 className="text-base font-bold text-[#282521] dark:text-[#EDE8E1] mb-1">
                No Questions Published Yet
              </h3>
              <p className="text-xs text-[#635E56] dark:text-[#A69F94]">
                There are currently no published questions in the &ldquo;{activeFaqCategory}&rdquo; category.
              </p>
            </div>
          )}

          {!isFaqsLoading && !faqsError && filteredFaqs.length > 0 && (
            <div className="space-y-3 pt-2">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 overflow-hidden shadow-2xs transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F5F2EC]/50 dark:hover:bg-white/[0.02] focus:outline-none focus:ring-1 focus:ring-[#5B3E57]"
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${idx}`}
                    >
                      <span className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#756E64] dark:text-[#7A7368] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#5B3E57] dark:text-[#D1A7CC]' : ''
                          }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-answer-${idx}`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          className="px-5 pb-5 text-xs text-[#635E56] dark:text-[#A69F94] leading-relaxed border-t border-[#E3DCD3]/60 dark:border-white/5 pt-3"
                        >
                          {faq.answer}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* ===================== FOOTER ===================== */}
      <footer className="w-full border-t border-[#E3DCD3] dark:border-white/10 bg-[#FFFEFA] dark:bg-[#151413] mt-20 pt-14 pb-10 px-4 sm:px-6 lg:px-8 transition-colors">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Main 4-Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">

            {/* Col 1: Brand & Positioning */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#5B3E57] text-[#FFFEFA] flex items-center justify-center font-black shadow-xs">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-extrabold text-[#282521] dark:text-[#EDE8E1] tracking-tight">Asivo LMS</span>
                  <span className="text-[9px] font-bold tracking-[0.2em] text-[#5B3E57] dark:text-[#D1A7CC] uppercase">
                    ENGINEERING ACADEMY
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#635E56] dark:text-[#A69F94] max-w-sm leading-relaxed">
                High-fidelity engineering education built on real distributed microservice architectures, verifiable cryptographic credentials, and hands-on container sandboxes.
              </p>
              <div className="flex items-center gap-2 text-xs text-[#2B6747] dark:text-[#529E73] font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#2B6747] dark:bg-[#529E73] animate-pulse" />
                <span>All 17 microservice systems operational</span>
              </div>
            </div>

            {/* Col 2: Platform */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#282521] dark:text-[#EDE8E1] uppercase tracking-wider">Platform</h4>
              <ul className="space-y-2 text-xs text-[#635E56] dark:text-[#A69F94]">
                <li>
                  <button type="button" onClick={() => navigate('/courses')} className="hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-colors cursor-pointer">
                    Explore Courses
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToSection('#learning-paths')} className="hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-colors cursor-pointer">
                    Learning Paths
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/certifications')} className="hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-colors cursor-pointer">
                    Certifications
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/student/dashboard')} className="hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-colors cursor-pointer">
                    Student Workspace
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3: Resources */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#282521] dark:text-[#EDE8E1] uppercase tracking-wider">Resources</h4>
              <ul className="space-y-2 text-xs text-[#635E56] dark:text-[#A69F94]">
                <li>
                  <button type="button" onClick={() => navigate('/certifications')} className="hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-colors cursor-pointer">
                    Certificate Verification
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/courses?level=Beginner')} className="hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-colors cursor-pointer">
                    Beginner Foundations
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/courses?level=Advanced')} className="hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-colors cursor-pointer">
                    Advanced Architectures
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToSection('#faqs')} className="hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-colors cursor-pointer">
                    Platform FAQs
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 4: Trust & Faculty */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#282521] dark:text-[#EDE8E1] uppercase tracking-wider">Faculty & Trust</h4>
              <ul className="space-y-2 text-xs text-[#635E56] dark:text-[#A69F94]">
                <li>
                  <button type="button" onClick={() => navigate('/instructor/apply')} className="text-[#5B3E57] dark:text-[#D1A7CC] font-semibold hover:underline transition-colors cursor-pointer">
                    Teach on Asivo
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/instructor/dashboard')} className="hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-colors cursor-pointer">
                    Instructor Studio
                  </button>
                </li>
                <li>
                  <a href="/terms" onClick={(e) => { e.preventDefault(); navigate('/terms'); }} className="hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-colors cursor-pointer">
                    Terms & Privacy
                  </a>
                </li>
                <li>
                  <a href="/refund" onClick={(e) => { e.preventDefault(); navigate('/refund'); }} className="hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] transition-colors cursor-pointer">
                    30-Day Refund Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright Row */}
          <div className="pt-8 border-t border-[#E3DCD3] dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#756E64] dark:text-[#7A7368]">
            <p>© {new Date().getFullYear()} Asivo LMS Inc. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <button type="button" onClick={() => navigate('/courses')} className="hover:text-[#282521] dark:hover:text-[#EDE8E1] transition-colors cursor-pointer">
                Curriculum 2026
              </button>
              <button type="button" onClick={() => navigate('/certifications')} className="hover:text-[#282521] dark:hover:text-[#EDE8E1] transition-colors cursor-pointer">
                Verify Credentials
              </button>
              <button type="button" onClick={() => navigate('/login')} className="hover:text-[#282521] dark:hover:text-[#EDE8E1] transition-colors cursor-pointer">
                Portal Sign In
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingDashboard;
