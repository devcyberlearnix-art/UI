// src/pages/admin/website-management/HeroEditor.jsx
// Asivo Homepage Hero Configuration Module
// Complete backend-controlled hero section management with live multi-campaign support,
// desktop & mobile previews, audit logging, and MAIN_ADMIN vs SUB_ADMIN RBAC enforcement.

import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layout,
  Save,
  Zap,
  ExternalLink,
  Eye,
  EyeOff,
  Upload,
  X,
  ChevronLeft,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Image as ImageIcon,
  Type,
  MousePointer2,
  Search as SearchIcon,
  Palette,
  Plus,
  Trash2,
  RotateCcw,
  Clock,
  Smartphone,
  Monitor,
  Calendar,
  Filter,
  ArrowUpDown,
  Lock,
  ArrowRight,
  Sparkles,
  Layers,
  History,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { cmsAdminApi, cmsPublicApi } from '../../../api/cmsApi';
import { useAuth } from '../../../context/AuthContext';
import Button from '../../../design-system/primitives/Button';
import Badge from '../../../design-system/primitives/Badge';

const EASING = [0.16, 1, 0.3, 1];

// Initial blank hero template for creation
const EMPTY_HERO_FORM = {
  id: null,
  campaignName: '',
  badgeText: 'Architecture Curriculum',
  secondaryBadgeText: 'Verified Production Track',
  heading: 'Cloud-Native Resilience & Event Sagas',
  headingEmphasis: 'On Real Architecture.',
  description: 'Zero synthetic boilerplate. Learn distributed microservices, fullstack design systems, security verification, and cloud-native resilience directly from verified engineering leads.',
  primaryCtaText: 'Explore Certified Tracks',
  primaryCtaUrl: '/courses',
  primaryCtaVisible: true,
  secondaryCtaText: 'Platform Topology',
  secondaryCtaUrl: '/admin/command-center',
  secondaryCtaVisible: true,
  searchPlaceholder: 'Search verified topics, microservices, or architectures...',
  searchVisible: true,
  desktopImageUrl: '',
  mobileImageUrl: '',
  imageAltText: 'Cloud-Native Resilience Architecture',
  backgroundConfig: 'overlay-dark',
  textStyling: 'default',
  textAlignment: 'center',
  stylingJson: '',
  status: 'DRAFT',
  displayPriority: 10,
  startDate: '',
  endDate: '',
};

// UI Field Group Container
const FieldGroup = ({ title, icon: Icon, children }) => (
  <div className="p-5 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/[0.08] space-y-4 shadow-xs">
    <div className="flex items-center gap-2 pb-3 border-b border-[#E3DCD3] dark:border-white/[0.08]">
      {Icon && <Icon className="w-4 h-4 text-[#5B3E57] dark:text-[#D1A7CC]" />}
      <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">{title}</h3>
    </div>
    {children}
  </div>
);

// Standard Text Input
const TextField = ({ label, value, onChange, placeholder, maxLength, multiline, hint, required }) => (
  <div>
    <div className="flex items-center justify-between mb-1.5">
      <label className="text-xs font-semibold text-[#5B554E] dark:text-[#A1A1AA]">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      {maxLength && (
        <span className={`text-[10px] font-mono ${(value?.length || 0) > maxLength * 0.9 ? 'text-amber-500' : 'text-[#756E64] dark:text-[#7A7368]'}`}>
          {value?.length || 0}/{maxLength}
        </span>
      )}
    </div>
    {multiline ? (
      <textarea
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={3}
        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3DCD3] dark:border-white/10 bg-white dark:bg-[#151413] text-sm text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57] dark:focus:border-[#D1A7CC] transition-colors resize-none"
      />
    ) : (
      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3DCD3] dark:border-white/10 bg-white dark:bg-[#151413] text-sm text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57] dark:focus:border-[#D1A7CC] transition-colors"
      />
    )}
    {hint && <p className="text-[10px] text-[#756E64] dark:text-[#7A7368] mt-1">{hint}</p>}
  </div>
);

// URL Input
const UrlField = ({ label, value, onChange, placeholder, hint }) => (
  <div>
    <label className="block text-xs font-semibold text-[#5B554E] dark:text-[#A1A1AA] mb-1.5">{label}</label>
    <input
      type="text"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder || 'https:// or /internal-path'}
      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3DCD3] dark:border-white/10 bg-white dark:bg-[#151413] text-sm font-mono text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57] dark:focus:border-[#D1A7CC] transition-colors"
    />
    {hint && <p className="text-[10px] text-[#756E64] dark:text-[#7A7368] mt-1">{hint}</p>}
  </div>
);

// Toggle Switch
const VisibilityToggle = ({ label, checked, onChange }) => (
  <label className="flex items-center gap-3 cursor-pointer group select-none">
    <div
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${
        checked ? 'bg-[#5B3E57] dark:bg-[#D1A7CC]' : 'bg-[#EAE5DC] dark:bg-[#2A2825] border border-[#E3DCD3] dark:border-white/[0.08]'
      }`}
    >
      <div
        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </div>
    <span className="text-xs font-semibold text-[#5B554E] dark:text-[#A1A1AA] group-hover:text-[#282521] dark:group-hover:text-[#EDE8E1] transition-colors">
      {label}
    </span>
    {checked ? (
      <Eye className="w-3.5 h-3.5 text-emerald-500" />
    ) : (
      <EyeOff className="w-3.5 h-3.5 text-[#756E64] dark:text-[#7A7368]" />
    )}
  </label>
);

export default function HeroEditor() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Role validation: Main Admin has full rights, Sub Admin is view/draft only
  const isMainAdmin = useMemo(() => {
    const role = (user?.role || '').toUpperCase();
    const adminType = (user?.adminType || '').toUpperCase();
    return role === 'MAIN_ADMIN' || adminType === 'MAIN_ADMIN' || role === 'SUPER_ADMIN' || (role === 'ADMIN' && adminType !== 'SUB_ADMIN');
  }, [user]);

  // View state: 'list' | 'form'
  const [viewMode, setViewMode] = useState('list');
  const [previewDevice, setPreviewDevice] = useState('desktop'); // 'desktop' | 'mobile'

  // Data states
  const [heroes, setHeroes] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [formData, setFormData] = useState(EMPTY_HERO_FORM);
  const [isEditingId, setIsEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDraggingDesktop, setIsDraggingDesktop] = useState(false);
  const [isDraggingMobile, setIsDraggingMobile] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const fileInputDesktopRef = useRef(null);
  const fileInputMobileRef = useRef(null);

  // Modal states
  const [deleteModalHero, setDeleteModalHero] = useState(null);
  const [auditModalHero, setAuditModalHero] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);

  // ── Load Hero List ────────────────────────────────────────────────────────
  const fetchHeroList = useCallback(async () => {
    try {
      setIsLoadingList(true);
      const res = await cmsAdminApi.listHeroes(includeDeleted);
      const items = res?.data || (Array.isArray(res) ? res : []);
      setHeroes(items);
    } catch (err) {
      console.error('Failed to load hero configurations:', err);
      toast.error('Failed to retrieve hero configurations.');
    } finally {
      setIsLoadingList(false);
    }
  }, [includeDeleted]);

  useEffect(() => {
    fetchHeroList();
  }, [fetchHeroList]);

  // ── Start Creating a New Hero ─────────────────────────────────────────────
  const handleOpenCreate = () => {
    setFormData({
      ...EMPTY_HERO_FORM,
      campaignName: `Campaign ${new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`,
    });
    setIsEditingId(null);
    setIsDirty(false);
    setViewMode('form');
  };

  // ── Start Editing an Existing Hero ────────────────────────────────────────
  const handleOpenEdit = (heroItem) => {
    let parsedStyling = {};
    try {
      if (heroItem.stylingJson) {
        parsedStyling = typeof heroItem.stylingJson === 'string' ? JSON.parse(heroItem.stylingJson) : heroItem.stylingJson;
      }
    } catch (e) {}

    setFormData({
      id: heroItem.id,
      campaignName: heroItem.campaignName || '',
      badgeText: heroItem.badgeText || '',
      secondaryBadgeText: heroItem.secondaryBadgeText || heroItem.verificationLabel || '',
      heading: heroItem.heading || '',
      headingEmphasis: heroItem.headingEmphasis || '',
      description: heroItem.description || '',
      primaryCtaText: heroItem.primaryCtaText || heroItem.primaryCta?.label || '',
      primaryCtaUrl: heroItem.primaryCtaUrl || heroItem.primaryCta?.destination || '',
      primaryCtaVisible: heroItem.primaryCtaVisible ?? heroItem.primaryCta?.visible ?? true,
      secondaryCtaText: heroItem.secondaryCtaText || heroItem.secondaryCta?.label || '',
      secondaryCtaUrl: heroItem.secondaryCtaUrl || heroItem.secondaryCta?.destination || '',
      secondaryCtaVisible: heroItem.secondaryCtaVisible ?? heroItem.secondaryCta?.visible ?? true,
      searchPlaceholder: heroItem.searchPlaceholder || '',
      searchVisible: heroItem.searchVisible ?? true,
      desktopImageUrl: heroItem.desktopImageUrl || heroItem.backgroundImageUrl || '',
      mobileImageUrl: heroItem.mobileImageUrl || '',
      imageAltText: parsedStyling.imageAltText || heroItem.heading || '',
      backgroundConfig: parsedStyling.backgroundConfig || 'overlay-dark',
      textStyling: parsedStyling.textStyling || 'default',
      textAlignment: heroItem.textAlignment || 'center',
      stylingJson: heroItem.stylingJson || '',
      status: heroItem.status || 'DRAFT',
      displayPriority: heroItem.displayPriority ?? 10,
      startDate: heroItem.startDate ? heroItem.startDate.slice(0, 16) : '',
      endDate: heroItem.endDate ? heroItem.endDate.slice(0, 16) : '',
    });
    setIsEditingId(heroItem.id);
    setIsDirty(false);
    setViewMode('form');
  };

  // ── Form Input Change Helper ──────────────────────────────────────────────
  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  // ── Image Upload Handler ──────────────────────────────────────────────────
  const handleUpload = async (file, targetField) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
    if (!allowed.includes(file.type)) {
      toast.error('Please upload a JPG, PNG, WebP, or AVIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB.');
      return;
    }

    try {
      setIsUploadingImage(true);
      const res = await cmsAdminApi.uploadHeroImage(file, targetField === 'desktopImageUrl' ? 'desktop' : 'mobile');
      const url = res?.data?.url || res?.url;
      if (url) {
        handleFieldChange(targetField, url);
        toast.success('Image uploaded successfully.');
      } else {
        toast.error('Upload succeeded but no URL was returned.');
      }
    } catch (err) {
      console.error('Image upload failed:', err);
      toast.error(err?.response?.data?.message || 'Failed to upload image.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  // ── Save Hero (Draft / Update) ────────────────────────────────────
  const handleSaveDraft = async () => {
    if (!formData.campaignName?.trim()) {
      toast.error('Internal campaign name is required.');
      return;
    }
    if (!formData.heading?.trim()) {
      toast.error('Hero heading is required.');
      return;
    }
    if (!formData.primaryCtaText?.trim()) {
      toast.error('Primary CTA label is required.');
      return;
    }

    try {
      setIsSaving(true);
      const stylingPayload = {
        imageAltText: formData.imageAltText || '',
        backgroundConfig: formData.backgroundConfig || 'overlay-dark',
        textStyling: formData.textStyling || 'default',
      };
      const payload = {
        ...formData,
        stylingJson: JSON.stringify(stylingPayload),
        startDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
        endDate: formData.endDate ? new Date(formData.endDate).toISOString() : null,
      };

      if (isEditingId) {
        await cmsAdminApi.updateHeroById(isEditingId, payload);
        toast.success('Hero campaign updated successfully.');
      } else {
        const res = await cmsAdminApi.createHero(payload);
        toast.success('New hero campaign created in draft.');
        if (res?.data?.id) setIsEditingId(res.data.id);
      }
      setIsDirty(false);
      await fetchHeroList();
    } catch (err) {
      console.error('Save failed:', err);
      toast.error(err?.response?.data?.message || 'Failed to save hero.');
    } finally {
      setIsSaving(false);
    }
  };

  // ── Publish Hero (MAIN_ADMIN only) ────────────────────────────────────────
  const handlePublish = async (heroId) => {
    if (!isMainAdmin) {
      toast.error('Unauthorized: Only Main Admin can publish hero campaigns.');
      return;
    }

    if (viewMode === 'form') {
      if (!formData.heading?.trim()) {
        toast.error('Hero heading is required before publishing.');
        return;
      }
      if (!formData.desktopImageUrl?.trim()) {
        toast.error('Desktop hero background image asset is required before publishing.');
        return;
      }
    }

    const targetId = heroId || isEditingId;
    if (!targetId) {
      toast.error('Please save the hero draft first before publishing.');
      return;
    }

    try {
      setIsPublishing(true);
      // If we're publishing from within the form with unsaved changes, save first
      if (heroId === undefined && isDirty) {
        await handleSaveDraft();
      }
      await cmsAdminApi.publishHero(targetId);
      toast.success('Hero campaign published live! Live homepage updated immediately.');
      await fetchHeroList();
      if (viewMode === 'form') {
        setFormData((prev) => ({ ...prev, status: 'PUBLISHED' }));
        setIsDirty(false);
      }
    } catch (err) {
      console.error('Publish failed:', err);
      toast.error(err?.response?.data?.message || 'Failed to publish hero.');
    } finally {
      setIsPublishing(false);
    }
  };

  // ── Unpublish Hero (MAIN_ADMIN only) ──────────────────────────────────────
  const handleUnpublish = async (heroId) => {
    if (!isMainAdmin) {
      toast.error('Unauthorized: Only Main Admin can unpublish hero campaigns.');
      return;
    }

    const targetId = heroId || isEditingId;
    if (!targetId) return;

    try {
      await cmsAdminApi.unpublishHero(targetId);
      toast.success('Hero unpublished. Reverted to draft.');
      await fetchHeroList();
      if (viewMode === 'form') {
        setFormData((prev) => ({ ...prev, status: 'DRAFT' }));
      }
    } catch (err) {
      console.error('Unpublish failed:', err);
      toast.error(err?.response?.data?.message || 'Failed to unpublish hero.');
    }
  };

  // ── Soft Delete Hero (MAIN_ADMIN only) ────────────────────────────────────
  const confirmDeleteHero = async () => {
    if (!isMainAdmin) {
      toast.error('Unauthorized: Only Main Admin can delete hero campaigns.');
      return;
    }
    if (!deleteModalHero) return;

    try {
      await cmsAdminApi.softDeleteHero(deleteModalHero.id);
      toast.success(`Campaign "${deleteModalHero.campaignName}" soft-deleted.`);
      setDeleteModalHero(null);
      await fetchHeroList();
      if (viewMode === 'form' && isEditingId === deleteModalHero.id) {
        setViewMode('list');
      }
    } catch (err) {
      console.error('Delete failed:', err);
      toast.error(err?.response?.data?.message || 'Failed to delete hero.');
    }
  };

  // ── Restore Hero (MAIN_ADMIN only) ────────────────────────────────────────
  const handleRestore = async (heroId) => {
    if (!isMainAdmin) {
      toast.error('Unauthorized: Only Main Admin can restore hero campaigns.');
      return;
    }

    try {
      await cmsAdminApi.restoreHero(heroId);
      toast.success('Hero campaign restored to draft state.');
      await fetchHeroList();
    } catch (err) {
      console.error('Restore failed:', err);
      toast.error(err?.response?.data?.message || 'Failed to restore hero.');
    }
  };

  // ── Audit History Viewer ──────────────────────────────────────────────────
  const handleViewAudit = async (heroItem) => {
    setAuditModalHero(heroItem);
    setIsLoadingAudit(true);
    try {
      const res = await cmsAdminApi.getHeroAudit(heroItem.id);
      setAuditLogs(res?.data || []);
    } catch (err) {
      console.error('Audit fetch failed:', err);
      toast.error('Failed to retrieve audit log.');
    } finally {
      setIsLoadingAudit(false);
    }
  };

  // ── Filtered Hero List Calculation ────────────────────────────────────────
  const filteredHeroes = useMemo(() => {
    return heroes.filter((h) => {
      // Deleted filter
      if (!includeDeleted && h.isDeleted) return false;
      // Status filter
      if (statusFilter !== 'ALL' && h.status !== statusFilter) return false;
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = (h.campaignName || '').toLowerCase().includes(q);
        const matchesHeading = (h.heading || '').toLowerCase().includes(q);
        const matchesBadge = (h.badgeText || '').toLowerCase().includes(q);
        if (!matchesName && !matchesHeading && !matchesBadge) return false;
      }
      return true;
    });
  }, [heroes, includeDeleted, statusFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[#F5F2EC] dark:bg-[#151413] text-[#282521] dark:text-[#EDE8E1] p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── BREADCRUMB & HEADER ──────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASING }}
          className="space-y-2"
        >
          {/* Breadcrumb path */}
          <nav className="flex items-center gap-2 text-xs font-mono text-[#756E64] dark:text-[#7A7368]">
            <span
              onClick={() => navigate('/admin/website-management')}
              className="hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] cursor-pointer transition-colors"
            >
              Website Management
            </span>
            <span>/</span>
            <span>Homepage</span>
            <span>/</span>
            <span className="text-[#5B3E57] dark:text-[#D1A7CC] font-bold">Hero Section</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-3">
              {viewMode === 'form' && (
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className="p-2 rounded-xl text-[#756E64] dark:text-[#7A7368] hover:text-[#282521] dark:hover:text-[#EDE8E1] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  title="Back to Hero Campaigns List"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              <div className="w-10 h-10 rounded-xl bg-[#F2ECF1] dark:bg-[#D1A7CC]/15 border border-[#5B3E57]/30 dark:border-[#D1A7CC]/30 flex items-center justify-center shrink-0">
                <Layout className="w-5 h-5 text-[#5B3E57] dark:text-[#D1A7CC]" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#282521] dark:text-[#EDE8E1]">
                  {viewMode === 'form'
                    ? (isEditingId ? `Edit Campaign: ${formData.campaignName}` : 'Create Hero Campaign')
                    : 'Homepage Hero Section'}
                </h1>
                <p className="text-xs text-[#756E64] dark:text-[#7A7368]">
                  {viewMode === 'form'
                    ? 'Configure heading, dual badges, CTAs, background media, and preview across devices.'
                    : 'Manage backend-controlled homepage hero campaigns, drafts, scheduling, and live deployment.'}
                </p>
              </div>
            </div>

            {/* Header Right Actions */}
            <div className="flex items-center gap-2.5">
              {!isMainAdmin && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Sub Admin Mode (Read & Draft Only)</span>
                </div>
              )}

              {viewMode === 'list' ? (
                <>
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={Plus}
                    onClick={handleOpenCreate}
                    className="bg-[#5B3E57] hover:bg-[#462D42] text-[#FFFEFA] shadow-md shadow-[#5B3E57]/20"
                  >
                    New Hero Campaign
                  </Button>
                  <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl border border-[#E3DCD3] dark:border-white/10 hover:bg-[#FFFEFA] dark:hover:bg-[#1D1C1A] text-[#756E64] dark:text-[#7A7368] hover:text-[#282521] dark:hover:text-[#EDE8E1] transition-colors"
                    title="Open live homepage in new tab"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setViewMode('list')}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={isSaving ? Loader2 : Save}
                    isLoading={isSaving}
                    onClick={handleSaveDraft}
                    disabled={!isDirty && isEditingId}
                  >
                    Save Draft
                  </Button>
                  {isMainAdmin && (
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={isPublishing ? Loader2 : Zap}
                      isLoading={isPublishing}
                      onClick={() => handlePublish()}
                      className="bg-[#5B3E57] hover:bg-[#462D42] text-[#FFFEFA] shadow-md shadow-[#5B3E57]/20"
                    >
                      Publish Live
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </motion.div>

        {/* ════════════════════════════════════════════════════════════════════
            VIEW MODE: LIST VIEW
            ════════════════════════════════════════════════════════════════════ */}
        {viewMode === 'list' && (
          <div className="space-y-6">

            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/[0.08] shadow-xs">
                <span className="text-[11px] font-mono uppercase text-[#756E64] dark:text-[#7A7368]">Total Campaigns</span>
                <p className="text-2xl font-black text-[#282521] dark:text-[#EDE8E1] mt-1">{heroes.length}</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-emerald-500/20 shadow-xs">
                <span className="text-[11px] font-mono uppercase text-emerald-600 dark:text-emerald-400">Live Active</span>
                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                  {heroes.filter((h) => h.status === 'PUBLISHED' && !h.isDeleted).length}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-amber-500/20 shadow-xs">
                <span className="text-[11px] font-mono uppercase text-amber-600 dark:text-amber-400">Drafts</span>
                <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
                  {heroes.filter((h) => h.status === 'DRAFT' && !h.isDeleted).length}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/[0.08] shadow-xs">
                <span className="text-[11px] font-mono uppercase text-[#756E64] dark:text-[#7A7368]">Soft Deleted</span>
                <p className="text-2xl font-black text-[#756E64] dark:text-[#7A7368] mt-1">
                  {heroes.filter((h) => h.isDeleted).length}
                </p>
              </div>
            </div>

            {/* Search and Filters Toolbar */}
            <div className="p-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/[0.08] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                {['ALL', 'PUBLISHED', 'DRAFT', 'ARCHIVED'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                      statusFilter === st
                        ? 'bg-[#5B3E57] text-[#FFFEFA] shadow-xs'
                        : 'bg-[#F5F2EC] dark:bg-[#151413] text-[#756E64] dark:text-[#7A7368] hover:text-[#282521] dark:hover:text-[#EDE8E1]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <div className="relative flex-1 sm:w-64">
                  <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#756E64] dark:text-[#7A7368]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search campaigns..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E3DCD3] dark:border-white/10 bg-white dark:bg-[#151413] text-xs text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57]"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-[#756E64] dark:text-[#7A7368] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeDeleted}
                    onChange={(e) => setIncludeDeleted(e.target.checked)}
                    className="rounded text-[#5B3E57] focus:ring-0"
                  />
                  <span>Show Soft Deleted</span>
                </label>
              </div>
            </div>

            {/* Campaign Listing Table */}
            <div className="rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/[0.08] overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F2EC] dark:bg-[#151413] border-b border-[#E3DCD3] dark:border-white/[0.08] text-[#756E64] dark:text-[#7A7368] uppercase font-mono text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Campaign & Heading</th>
                      <th className="py-3 px-3">Badges</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-center">Priority</th>
                      <th className="py-3 px-3">Updated</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3DCD3] dark:divide-white/[0.06]">
                    {isLoadingList ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-[#756E64] dark:text-[#7A7368]">
                          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#5B3E57] dark:text-[#D1A7CC]" />
                          <span>Loading hero campaigns from database...</span>
                        </td>
                      </tr>
                    ) : filteredHeroes.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-[#756E64] dark:text-[#7A7368]">
                          <p className="font-semibold text-sm">No hero campaigns found</p>
                          <p className="text-[11px] mt-1">Create a new hero campaign to get started.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredHeroes.map((h) => {
                        const isLive = h.status === 'PUBLISHED' && !h.isDeleted;
                        return (
                          <tr
                            key={h.id}
                            className={`hover:bg-[#F5F2EC]/50 dark:hover:bg-white/[0.02] transition-colors ${
                              h.isDeleted ? 'opacity-60 bg-rose-500/[0.03]' : ''
                            }`}
                          >
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2">
                                {isLive && (
                                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Active on live homepage" />
                                )}
                                <div>
                                  <p className="font-bold text-sm text-[#282521] dark:text-[#EDE8E1] tracking-tight">
                                    {h.campaignName || 'Untitled Campaign'}
                                  </p>
                                  <p className="text-[11px] text-[#756E64] dark:text-[#7A7368] line-clamp-1 mt-0.5 max-w-md">
                                    {h.heading} {h.headingEmphasis && <span className="font-semibold underline">({h.headingEmphasis})</span>}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-3">
                              <div className="space-y-1">
                                <span className="inline-block px-2 py-0.5 rounded-md bg-[#5B3E57]/10 dark:bg-[#D1A7CC]/15 text-[#5B3E57] dark:text-[#D1A7CC] text-[10px] font-bold">
                                  {h.badgeText || 'Default Badge'}
                                </span>
                                {h.secondaryBadgeText && (
                                  <div className="text-[10px] text-[#756E64] dark:text-[#7A7368]">
                                    {h.secondaryBadgeText}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-3">
                              {h.isDeleted ? (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-600 border border-rose-500/20">
                                  DELETED
                                </span>
                              ) : h.status === 'PUBLISHED' ? (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center gap-1 w-fit">
                                  <CheckCircle2 className="w-3 h-3" /> PUBLISHED
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                                  DRAFT
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-3 text-center font-mono font-semibold">
                              {h.displayPriority ?? 10}
                            </td>
                            <td className="py-3.5 px-3 text-[#756E64] dark:text-[#7A7368] text-[11px]">
                              {h.updatedAt ? new Date(h.updatedAt).toLocaleDateString() : 'N/A'}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                {/* Audit History */}
                                <button
                                  type="button"
                                  onClick={() => handleViewAudit(h)}
                                  className="p-1.5 rounded-lg text-[#756E64] hover:text-[#282521] dark:hover:text-[#EDE8E1] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                                  title="View audit logs"
                                >
                                  <History className="w-4 h-4" />
                                </button>

                                {/* Edit */}
                                {!h.isDeleted && (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEdit(h)}
                                    className="p-1.5 rounded-lg text-[#5B3E57] dark:text-[#D1A7CC] hover:bg-[#5B3E57]/10 transition-colors"
                                    title="Edit Campaign"
                                  >
                                    <Type className="w-4 h-4" />
                                  </button>
                                )}

                                {/* Publish / Unpublish (MAIN_ADMIN only) */}
                                {isMainAdmin && !h.isDeleted && (
                                  h.status === 'PUBLISHED' ? (
                                    <button
                                      type="button"
                                      onClick={() => handleUnpublish(h.id)}
                                      className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-500/10 transition-colors"
                                      title="Unpublish (revert to Draft)"
                                    >
                                      <EyeOff className="w-4 h-4" />
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handlePublish(h.id)}
                                      className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-500/10 transition-colors"
                                      title="Publish to Live Homepage"
                                    >
                                      <Zap className="w-4 h-4" />
                                    </button>
                                  )
                                )}

                                {/* Delete / Restore (MAIN_ADMIN only) */}
                                {isMainAdmin && (
                                  h.isDeleted ? (
                                    <button
                                      type="button"
                                      onClick={() => handleRestore(h.id)}
                                      className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-500/10 transition-colors"
                                      title="Restore Campaign"
                                    >
                                      <RotateCcw className="w-4 h-4" />
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setDeleteModalHero(h)}
                                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors"
                                      title="Delete Campaign"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════
            VIEW MODE: CREATE / EDIT FORM WITH LIVE DUAL PREVIEW
            ════════════════════════════════════════════════════════════════════ */}
        {viewMode === 'form' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

            {/* Left Column: Form Fields (7 cols) */}
            <div className="lg:col-span-7 space-y-6">

              {/* Campaign Identification */}
              <FieldGroup title="Campaign Information" icon={Layers}>
                <TextField
                  label="Internal Campaign Name"
                  required
                  value={formData.campaignName}
                  onChange={(v) => handleFieldChange('campaignName', v)}
                  placeholder="e.g. Q4 Cloud Architecture Release"
                  maxLength={150}
                  hint="For internal admin identification only; not shown directly to public users"
                />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#5B554E] dark:text-[#A1A1AA] mb-1.5">
                      Display Priority
                    </label>
                    <input
                      type="number"
                      value={formData.displayPriority}
                      onChange={(e) => handleFieldChange('displayPriority', parseInt(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3DCD3] dark:border-white/10 bg-white dark:bg-[#151413] text-sm text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57]"
                    />
                    <p className="text-[10px] text-[#756E64] dark:text-[#7A7368] mt-1">Higher numbers take precedence</p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5B554E] dark:text-[#A1A1AA] mb-1.5">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => handleFieldChange('status', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3DCD3] dark:border-white/10 bg-white dark:bg-[#151413] text-sm text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57]"
                    >
                      <option value="DRAFT">DRAFT (Admin only)</option>
                      <option value="PUBLISHED" disabled={!isMainAdmin}>
                        PUBLISHED {!isMainAdmin ? '(Main Admin only)' : ''}
                      </option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </div>
                </div>

                {/* Scheduling */}
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#E3DCD3] dark:border-white/[0.08]">
                  <div>
                    <label className="block text-xs font-semibold text-[#5B554E] dark:text-[#A1A1AA] mb-1.5">
                      Publication Start Date (Optional)
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.startDate}
                      onChange={(e) => handleFieldChange('startDate', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3DCD3] dark:border-white/10 bg-white dark:bg-[#151413] text-xs text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5B554E] dark:text-[#A1A1AA] mb-1.5">
                      Publication End Date (Optional)
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.endDate}
                      onChange={(e) => handleFieldChange('endDate', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3DCD3] dark:border-white/10 bg-white dark:bg-[#151413] text-xs text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57]"
                    />
                  </div>
                </div>
              </FieldGroup>

              {/* Badges & Main Headlines */}
              <FieldGroup title="Hero Badges & Headline Content" icon={Type}>
                <div className="grid grid-cols-2 gap-4">
                  <TextField
                    label="Primary Badge Text"
                    value={formData.badgeText}
                    onChange={(v) => handleFieldChange('badgeText', v)}
                    placeholder="e.g. Architecture Curriculum"
                    maxLength={80}
                  />
                  <TextField
                    label="Secondary Badge / Verification"
                    value={formData.secondaryBadgeText}
                    onChange={(v) => handleFieldChange('secondaryBadgeText', v)}
                    placeholder="e.g. Verified Production Track"
                    maxLength={80}
                  />
                </div>

                <div className="pt-2 border-t border-[#E3DCD3] dark:border-white/[0.08]" />

                <TextField
                  label="Main Heading"
                  required
                  value={formData.heading}
                  onChange={(v) => handleFieldChange('heading', v)}
                  placeholder="e.g. Cloud-Native Resilience & Event Sagas"
                  maxLength={200}
                  hint="The primary H1 title displayed on the homepage"
                />

                <TextField
                  label="Heading Emphasis (Highlighted phrase)"
                  value={formData.headingEmphasis}
                  onChange={(v) => handleFieldChange('headingEmphasis', v)}
                  placeholder="e.g. On Real Architecture."
                  maxLength={100}
                  hint="Receives special accent underline styling"
                />

                <div className="pt-2 border-t border-[#E3DCD3] dark:border-white/[0.08]" />

                <TextField
                  label="Description / Lead Subtitle"
                  value={formData.description}
                  onChange={(v) => handleFieldChange('description', v)}
                  placeholder="Zero synthetic boilerplate. Learn distributed microservices..."
                  maxLength={600}
                  multiline
                  hint="Supporting description rendered beneath the headline"
                />
              </FieldGroup>

              {/* Calls to Action */}
              <FieldGroup title="Call to Action (CTA) Buttons" icon={MousePointer2}>
                <div className="p-4 rounded-xl bg-[#F5F2EC]/60 dark:bg-[#151413]/60 border border-[#E3DCD3] dark:border-white/[0.06] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#5B3E57] dark:text-[#D1A7CC] uppercase tracking-wider">
                      Primary CTA
                    </span>
                    <VisibilityToggle
                      label="Visible"
                      checked={formData.primaryCtaVisible}
                      onChange={(v) => handleFieldChange('primaryCtaVisible', v)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <TextField
                      label="Button Label"
                      required
                      value={formData.primaryCtaText}
                      onChange={(v) => handleFieldChange('primaryCtaText', v)}
                      placeholder="e.g. Explore Certified Tracks"
                      maxLength={60}
                    />
                    <UrlField
                      label="Destination URL"
                      value={formData.primaryCtaUrl}
                      onChange={(v) => handleFieldChange('primaryCtaUrl', v)}
                      placeholder="/courses"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#F5F2EC]/60 dark:bg-[#151413]/60 border border-[#E3DCD3] dark:border-white/[0.06] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#756E64] dark:text-[#7A7368] uppercase tracking-wider">
                      Secondary CTA
                    </span>
                    <VisibilityToggle
                      label="Visible"
                      checked={formData.secondaryCtaVisible}
                      onChange={(v) => handleFieldChange('secondaryCtaVisible', v)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <TextField
                      label="Button Label"
                      value={formData.secondaryCtaText}
                      onChange={(v) => handleFieldChange('secondaryCtaText', v)}
                      placeholder="e.g. Platform Topology"
                      maxLength={60}
                    />
                    <UrlField
                      label="Destination URL"
                      value={formData.secondaryCtaUrl}
                      onChange={(v) => handleFieldChange('secondaryCtaUrl', v)}
                      placeholder="/admin/command-center"
                    />
                  </div>
                </div>
              </FieldGroup>

              {/* Search Dock & Appearance */}
              <FieldGroup title="Search & Appearance Settings" icon={Palette}>
                <div className="flex items-center justify-between pb-3 border-b border-[#E3DCD3] dark:border-white/[0.08]">
                  <div className="flex-1 mr-4">
                    <TextField
                      label="Search Dock Placeholder"
                      value={formData.searchPlaceholder}
                      onChange={(v) => handleFieldChange('searchPlaceholder', v)}
                      placeholder="Search verified topics, microservices..."
                      maxLength={120}
                    />
                  </div>
                  <div className="pt-5">
                    <VisibilityToggle
                      label="Show Search"
                      checked={formData.searchVisible}
                      onChange={(v) => handleFieldChange('searchVisible', v)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5B554E] dark:text-[#A1A1AA] mb-1.5">
                    Text Alignment
                  </label>
                  <div className="flex items-center gap-2 bg-[#F5F2EC] dark:bg-[#151413] p-1 rounded-xl border border-[#E3DCD3] dark:border-white/10 w-fit">
                    {['left', 'center', 'right'].map((align) => (
                      <button
                        key={align}
                        type="button"
                        onClick={() => handleFieldChange('textAlignment', align)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                          formData.textAlignment === align
                            ? 'bg-[#5B3E57] dark:bg-[#D1A7CC] text-[#FFFEFA] dark:text-[#151413]'
                            : 'text-[#756E64] dark:text-[#7A7368] hover:text-[#282521] dark:hover:text-[#EDE8E1]'
                        }`}
                      >
                        {align}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Media Uploads */}
                <div className="space-y-4 pt-3 border-t border-[#E3DCD3] dark:border-white/[0.08]">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-[#282521] dark:text-[#EDE8E1] uppercase tracking-wider">
                        Hero Background Media Assets
                      </h4>
                      <p className="text-[11px] text-[#756E64] dark:text-[#7A7368]">
                        Independent high-resolution desktop banner and portrait mobile crops
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Desktop Image */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-[#5B554E] dark:text-[#A1A1AA]">
                          Desktop Background (16:9) *
                        </label>
                        <span className="text-[10px] text-[#756E64] dark:text-[#7A7368] font-mono">1920×1080</span>
                      </div>

                      {formData.desktopImageUrl ? (
                        <div className="relative rounded-2xl overflow-hidden border border-[#E3DCD3] dark:border-white/10 bg-[#F5F2EC] dark:bg-[#151413] p-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={formData.desktopImageUrl}
                              alt="Desktop Hero Background"
                              className="w-20 h-12 object-cover rounded-xl border border-[#E3DCD3] dark:border-white/10 shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                                16:9 Desktop Asset
                              </span>
                              <p className="text-[10px] text-[#756E64] dark:text-[#7A7368] truncate max-w-[130px] mt-0.5 font-mono">
                                {formData.desktopImageUrl}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => fileInputDesktopRef.current?.click()}
                              disabled={isUploadingImage}
                              className="px-2.5 py-1.5 rounded-xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 hover:border-[#5B3E57] text-[11px] font-semibold text-[#282521] dark:text-[#EDE8E1] transition cursor-pointer"
                            >
                              Replace
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFieldChange('desktopImageUrl', '')}
                              className="p-1.5 rounded-xl text-[#756E64] hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                              title="Remove image"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          onClick={() => fileInputDesktopRef.current?.click()}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDraggingDesktop(true);
                          }}
                          onDragLeave={() => setIsDraggingDesktop(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDraggingDesktop(false);
                            if (e.dataTransfer.files?.[0]) {
                              handleUpload(e.dataTransfer.files[0], 'desktopImageUrl');
                            }
                          }}
                          className={`w-full h-28 flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
                            isDraggingDesktop
                              ? 'border-[#5B3E57] dark:border-[#D1A7CC] bg-[#5B3E57]/5'
                              : 'border-[#E3DCD3] dark:border-white/10 hover:border-[#5B3E57] dark:hover:border-[#D1A7CC] bg-[#F5F2EC]/60 dark:bg-[#151413]/60'
                          }`}
                        >
                          {isUploadingImage ? (
                            <div className="flex flex-col items-center gap-1">
                              <Loader2 className="w-5 h-5 animate-spin text-[#5B3E57] dark:text-[#D1A7CC]" />
                              <span className="text-[10px] text-[#5B3E57] font-semibold">Uploading asset...</span>
                            </div>
                          ) : (
                            <>
                              <Upload className="w-4 h-4 text-[#5B3E57] dark:text-[#D1A7CC]" />
                              <span className="text-[11px] font-semibold text-[#282521] dark:text-[#EDE8E1]">
                                Upload Desktop Image (16:9)
                              </span>
                              <span className="text-[9px] text-[#756E64] dark:text-[#7A7368]">
                                Drag & drop or browse • JPG, PNG, WebP &lt; 5MB
                              </span>
                            </>
                          )}
                        </div>
                      )}
                      <input
                        ref={fileInputDesktopRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUpload(e.target.files?.[0], 'desktopImageUrl')}
                      />
                    </div>

                    {/* Mobile Image */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-[#5B554E] dark:text-[#A1A1AA]">
                          Mobile Portrait (9:16 Crop)
                        </label>
                        <span className="text-[10px] text-[#756E64] dark:text-[#7A7368] font-mono">1080×1920</span>
                      </div>

                      {formData.mobileImageUrl ? (
                        <div className="relative rounded-2xl overflow-hidden border border-[#E3DCD3] dark:border-white/10 bg-[#F5F2EC] dark:bg-[#151413] p-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={formData.mobileImageUrl}
                              alt="Mobile Hero Background"
                              className="w-10 h-12 object-cover rounded-xl border border-[#E3DCD3] dark:border-white/10 shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono bg-purple-500/15 text-purple-700 dark:text-purple-400 border border-purple-500/30">
                                9:16 Portrait Asset
                              </span>
                              <p className="text-[10px] text-[#756E64] dark:text-[#7A7368] truncate max-w-[130px] mt-0.5 font-mono">
                                {formData.mobileImageUrl}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => fileInputMobileRef.current?.click()}
                              disabled={isUploadingImage}
                              className="px-2.5 py-1.5 rounded-xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 hover:border-[#5B3E57] text-[11px] font-semibold text-[#282521] dark:text-[#EDE8E1] transition cursor-pointer"
                            >
                              Replace
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFieldChange('mobileImageUrl', '')}
                              className="p-1.5 rounded-xl text-[#756E64] hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                              title="Remove image"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          onClick={() => fileInputMobileRef.current?.click()}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDraggingMobile(true);
                          }}
                          onDragLeave={() => setIsDraggingMobile(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDraggingMobile(false);
                            if (e.dataTransfer.files?.[0]) {
                              handleUpload(e.dataTransfer.files[0], 'mobileImageUrl');
                            }
                          }}
                          className={`w-full h-28 flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
                            isDraggingMobile
                              ? 'border-[#5B3E57] dark:border-[#D1A7CC] bg-[#5B3E57]/5'
                              : 'border-[#E3DCD3] dark:border-white/10 hover:border-[#5B3E57] dark:hover:border-[#D1A7CC] bg-[#F5F2EC]/60 dark:bg-[#151413]/60'
                          }`}
                        >
                          {isUploadingImage ? (
                            <div className="flex flex-col items-center gap-1">
                              <Loader2 className="w-5 h-5 animate-spin text-[#5B3E57] dark:text-[#D1A7CC]" />
                              <span className="text-[10px] text-[#5B3E57] font-semibold">Uploading asset...</span>
                            </div>
                          ) : (
                            <>
                              <Smartphone className="w-4 h-4 text-[#5B3E57] dark:text-[#D1A7CC]" />
                              <span className="text-[11px] font-semibold text-[#282521] dark:text-[#EDE8E1]">
                                Upload Mobile Image (9:16)
                              </span>
                              <span className="text-[9px] text-[#756E64] dark:text-[#7A7368]">
                                Portrait display • Defaults to desktop if empty
                              </span>
                            </>
                          )}
                        </div>
                      )}
                      <input
                        ref={fileInputMobileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUpload(e.target.files?.[0], 'mobileImageUrl')}
                      />
                    </div>
                  </div>
                </div>

                {/* Image Alt Text & Accessibility */}
                <div className="pt-2 border-t border-[#E3DCD3] dark:border-white/[0.08]">
                  <TextField
                    label="Hero Image Alt Text (Accessibility & SEO)"
                    value={formData.imageAltText}
                    onChange={(v) => handleFieldChange('imageAltText', v)}
                    placeholder="e.g. Distributed Architecture Diagram and Event-Driven Cloud Tracks"
                    maxLength={150}
                    hint="Rendered as the HTML alt attribute for background/desktop hero media"
                  />
                </div>

                {/* Background Styling & Text Styling Accent */}
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#E3DCD3] dark:border-white/[0.08]">
                  <div>
                    <label className="block text-xs font-semibold text-[#5B554E] dark:text-[#A1A1AA] mb-1.5">
                      Background Configuration
                    </label>
                    <select
                      value={formData.backgroundConfig || 'overlay-dark'}
                      onChange={(e) => handleFieldChange('backgroundConfig', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3DCD3] dark:border-white/10 bg-white dark:bg-[#151413] text-xs text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57]"
                    >
                      <option value="overlay-dark">Dark Gradient Overlay</option>
                      <option value="overlay-subtle">Subtle Minimal Overlay</option>
                      <option value="overlay-glass">Glassmorphic Ambient</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5B554E] dark:text-[#A1A1AA] mb-1.5">
                      Text Styling Accent
                    </label>
                    <select
                      value={formData.textStyling || 'default'}
                      onChange={(e) => handleFieldChange('textStyling', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3DCD3] dark:border-white/10 bg-white dark:bg-[#151413] text-xs text-[#282521] dark:text-[#EDE8E1] focus:outline-none focus:border-[#5B3E57]"
                    >
                      <option value="default">Default Brand Plum (#5B3E57)</option>
                      <option value="emerald">High-Resilience Emerald</option>
                      <option value="gold">Certified Gold Accent</option>
                    </select>
                  </div>
                </div>
              </FieldGroup>
            </div>

            {/* Right Column: Live Dual Previews (5 cols) */}
            <div className="lg:col-span-5 sticky top-6 space-y-4">
              <div className="p-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/[0.08] shadow-xs space-y-4">

                {/* Preview Controls Bar */}
                <div className="flex items-center justify-between border-b border-[#E3DCD3] dark:border-white/[0.08] pb-3">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#5B3E57] dark:text-[#D1A7CC] flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" /> Live Hero Preview
                  </span>

                  <div className="flex items-center gap-1 bg-[#F5F2EC] dark:bg-[#151413] p-1 rounded-xl border border-[#E3DCD3] dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('desktop')}
                      className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                        previewDevice === 'desktop'
                          ? 'bg-[#5B3E57] text-[#FFFEFA]'
                          : 'text-[#756E64] dark:text-[#7A7368] hover:text-[#282521]'
                      }`}
                      title="Desktop Preview"
                    >
                      <Monitor className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('mobile')}
                      className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                        previewDevice === 'mobile'
                          ? 'bg-[#5B3E57] text-[#FFFEFA]'
                          : 'text-[#756E64] dark:text-[#7A7368] hover:text-[#282521]'
                      }`}
                      title="Mobile Device Preview"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Simulated Desktop Preview Frame */}
                {previewDevice === 'desktop' ? (
                  <div className="rounded-xl border border-[#E3DCD3] dark:border-white/10 overflow-hidden bg-[#FAF7F2] dark:bg-[#151413] shadow-inner">
                    {/* Simulated Browser Bar */}
                    <div className="h-6 bg-[#EAE5DC] dark:bg-[#201F1D] px-3 flex items-center gap-1.5 border-b border-[#E3DCD3] dark:border-white/10">
                      <span className="w-2 h-2 rounded-full bg-rose-400" />
                      <span className="w-2 h-2 rounded-full bg-amber-400" />
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className="text-[9px] font-mono text-[#756E64] dark:text-[#7A7368] ml-2">asivo.io (Live Preview)</span>
                    </div>

                    {/* Banner Content */}
                    <div
                      className={`p-6 py-8 relative overflow-hidden ${
                        formData.textAlignment === 'left' ? 'text-left' : formData.textAlignment === 'right' ? 'text-right' : 'text-center'
                      }`}
                      style={{
                        backgroundImage: formData.desktopImageUrl ? `url(${formData.desktopImageUrl})` : undefined,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }}
                    >
                      {formData.desktopImageUrl && (
                        <div className="absolute inset-0 bg-[#FAF7F2]/65 dark:bg-[#151413]/70 backdrop-blur-[0.5px]" />
                      )}

                      <div className="relative z-10 space-y-3">
                        {/* Badges */}
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 text-[10px] font-bold shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-[#5B3E57] dark:text-[#D1A7CC] uppercase tracking-wider">
                            {formData.badgeText || 'ARCHITECTURE CURRICULUM'}
                          </span>
                          {formData.secondaryBadgeText && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-[#E3DCD3]" />
                              <span className="text-[#756E64] dark:text-[#7A7368] font-normal">
                                {formData.secondaryBadgeText}
                              </span>
                            </>
                          )}
                        </div>

                        {/* Heading */}
                        <h2 className="text-xl sm:text-2xl font-black text-[#282521] dark:text-[#EDE8E1] tracking-tight leading-tight">
                          {formData.heading || 'Cloud-Native Resilience & Event Sagas'}{' '}
                          {formData.headingEmphasis && (
                            <span className="text-[#5B3E57] dark:text-[#D1A7CC] underline decoration-[#9A6B56]/40 underline-offset-4 block sm:inline">
                              {formData.headingEmphasis}
                            </span>
                          )}
                        </h2>

                        {/* Description */}
                        <p className="text-[11px] text-[#635E56] dark:text-[#A8A196] leading-relaxed line-clamp-3 max-w-md mx-auto">
                          {formData.description || 'Zero synthetic boilerplate. Learn distributed microservices...'}
                        </p>

                        {/* CTAs */}
                        <div className="flex items-center justify-center gap-2 pt-2">
                          {formData.primaryCtaVisible && (
                            <span className="px-3 py-1.5 rounded-lg bg-[#5B3E57] text-[#FFFEFA] text-[11px] font-bold shadow-xs">
                              {formData.primaryCtaText || 'Explore Tracks'}
                            </span>
                          )}
                          {formData.secondaryCtaVisible && (
                            <span className="px-3 py-1.5 rounded-lg bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 text-[11px] font-semibold text-[#282521] dark:text-[#EDE8E1]">
                              {formData.secondaryCtaText || 'Platform Topology'}
                            </span>
                          )}
                        </div>

                        {/* Search Dock */}
                        {formData.searchVisible && (
                          <div className="pt-2 max-w-xs mx-auto">
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 text-[10px] text-[#756E64] shadow-xs">
                              <SearchIcon className="w-3 h-3" />
                              <span className="truncate">{formData.searchPlaceholder || 'Search topics...'}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Simulated Mobile Device Preview Frame (375px aspect) */
                  <div className="max-w-[320px] mx-auto rounded-[32px] border-4 border-[#282521] dark:border-[#403D39] p-2 bg-black shadow-xl">
                    <div className="rounded-[24px] overflow-hidden bg-[#FAF7F2] dark:bg-[#151413] min-h-[480px] flex flex-col">
                      {/* Mobile Notch Bar */}
                      <div className="h-5 bg-black text-white flex items-center justify-between px-4 text-[9px] font-mono">
                        <span>9:41</span>
                        <div className="w-12 h-2.5 bg-black rounded-b-lg mx-auto" />
                        <span>5G 100%</span>
                      </div>

                      {/* Mobile Hero Content */}
                      <div
                        className="p-4 flex-1 flex flex-col justify-center text-center space-y-3 relative overflow-hidden"
                        style={{
                          backgroundImage: formData.mobileImageUrl || formData.desktopImageUrl ? `url(${formData.mobileImageUrl || formData.desktopImageUrl})` : undefined,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      >
                        {(formData.mobileImageUrl || formData.desktopImageUrl) && (
                          <div className="absolute inset-0 bg-[#FAF7F2]/70 dark:bg-[#151413]/75 backdrop-blur-[0.5px]" />
                        )}
                        <div className="relative z-10 space-y-3">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] text-[9px] font-bold mx-auto">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-[#5B3E57] dark:text-[#D1A7CC] uppercase">{formData.badgeText || 'Architecture'}</span>
                        </div>

                        <h3 className="text-base font-extrabold text-[#282521] dark:text-[#EDE8E1] leading-tight">
                          {formData.heading || 'Cloud-Native Resilience & Event Sagas'}{' '}
                          {formData.headingEmphasis && (
                            <span className="text-[#5B3E57] dark:text-[#D1A7CC] block mt-0.5 text-xs">
                              {formData.headingEmphasis}
                            </span>
                          )}
                        </h3>

                        <p className="text-[10px] text-[#635E56] dark:text-[#A8A196] line-clamp-2">
                          {formData.description}
                        </p>

                        <div className="flex flex-col gap-1.5 pt-1">
                          {formData.primaryCtaVisible && (
                            <span className="w-full py-2 rounded-xl bg-[#5B3E57] text-[#FFFEFA] text-xs font-bold shadow-xs">
                              {formData.primaryCtaText || 'Explore'}
                            </span>
                          )}
                          {formData.secondaryCtaVisible && (
                            <span className="w-full py-2 rounded-xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] text-xs font-semibold">
                              {formData.secondaryCtaText || 'Topology'}
                            </span>
                          )}
                        </div>

                        {formData.searchVisible && (
                          <div className="pt-1">
                            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#1D1C1A] border border-[#E3DCD3] text-[10px] text-[#756E64]">
                              <SearchIcon className="w-3 h-3" />
                              <span className="truncate">{formData.searchPlaceholder}</span>
                            </div>
                          </div>
                        )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── AUDIT HISTORY MODAL ────────────────────────────────────── */}
        <AnimatePresence>
          {auditModalHero && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-xl rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#E3DCD3] dark:border-white/10 shadow-2xl overflow-hidden space-y-4 p-6"
              >
                <div className="flex items-center justify-between border-b border-[#E3DCD3] dark:border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-[#5B3E57] dark:text-[#D1A7CC]" />
                    <h3 className="text-base font-bold text-[#282521] dark:text-[#EDE8E1]">
                      Audit Trail: {auditModalHero.campaignName}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAuditModalHero(null)}
                    className="p-1 rounded-lg text-[#756E64] hover:text-[#282521] dark:hover:text-[#EDE8E1]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto space-y-3">
                  {isLoadingAudit ? (
                    <div className="py-8 text-center text-xs text-[#756E64]">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-[#5B3E57]" />
                      <span>Fetching audit history...</span>
                    </div>
                  ) : auditLogs.length === 0 ? (
                    <p className="text-center text-xs text-[#756E64] py-8">No audit logs recorded for this campaign.</p>
                  ) : (
                    auditLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3 rounded-xl bg-[#F5F2EC] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/10 flex items-start justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.action === 'PUBLISH' ? 'bg-emerald-500/10 text-emerald-600' :
                              log.action === 'UNPUBLISH' ? 'bg-amber-500/10 text-amber-600' :
                              log.action === 'DELETE' ? 'bg-rose-500/10 text-rose-600' :
                              log.action === 'RESTORE' ? 'bg-sky-500/10 text-sky-600' :
                              'bg-[#5B3E57]/10 text-[#5B3E57] dark:text-[#D1A7CC]'
                            }`}>
                              {log.action}
                            </span>
                            <span className="font-semibold text-[#282521] dark:text-[#EDE8E1]">{log.performedBy}</span>
                          </div>
                          {log.notes && (
                            <p className="text-[11px] text-[#756E64] dark:text-[#7A7368] mt-1">{log.notes}</p>
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-[#756E64] shrink-0">
                          {log.performedAt ? new Date(log.performedAt).toLocaleString() : ''}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex justify-end pt-2 border-t border-[#E3DCD3] dark:border-white/10">
                  <Button variant="secondary" size="sm" onClick={() => setAuditModalHero(null)}>
                    Close
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ── DELETE CONFIRMATION MODAL ──────────────────────────────── */}
        <AnimatePresence>
          {deleteModalHero && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-md rounded-2xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-rose-500/20 shadow-2xl p-6 space-y-4"
              >
                <div className="flex items-center gap-3 text-rose-600">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center shrink-0">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#282521] dark:text-[#EDE8E1]">
                      Soft Delete Hero Campaign?
                    </h3>
                    <p className="text-xs text-[#756E64]">This can be restored at any time.</p>
                  </div>
                </div>

                <p className="text-xs text-[#635E56] dark:text-[#A8A196] leading-relaxed">
                  Are you sure you want to soft-delete <strong>"{deleteModalHero.campaignName}"</strong>? If this campaign is currently published, it will be immediately unpublished from the live homepage.
                </p>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E3DCD3] dark:border-white/10">
                  <Button variant="secondary" size="sm" onClick={() => setDeleteModalHero(null)}>
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={confirmDeleteHero}
                    className="bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    Delete Campaign
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
