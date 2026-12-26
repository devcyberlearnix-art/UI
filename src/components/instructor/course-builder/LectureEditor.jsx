import React, { useEffect, useRef, useState } from 'react';
import { UploadCloud, Video, Eye, AlertCircle } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import Modal from '../../../design-system/primitives/Modal';
import { courseApi } from '../../../api/courseApi';
import { LECTURE_TYPES, URL_REGEX, extractApiErrorMessage } from './courseValidation';
import { UploadProgress } from './UploadProgress';

export const LectureEditor = ({
  isOpen,
  initialLecture,
  sectionTitle,
  onClose,
  onSave,
  onUploadError,
}) => {
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'VIDEO',
    videoUrl: '',
    duration: 10,
    previewEnabled: false,
    resources: '',
  });
  const [dirty, setDirty] = useState(false);
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);
  const [uploadState, setUploadState] = useState({ status: 'idle', progress: 0, fileName: '', error: '' });
  const [lastFile, setLastFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm({
        title: initialLecture?.title || '',
        description: initialLecture?.description || '',
        type: initialLecture?.type || 'VIDEO',
        videoUrl: initialLecture?.videoUrl || '',
        duration: initialLecture?.duration ?? 10,
        previewEnabled: Boolean(initialLecture?.previewEnabled),
        resources: initialLecture?.resources || '',
      });
      setDirty(false);
      setError('');
      setUploadState({ status: 'idle', progress: 0, fileName: '', error: '' });
    }
  }, [isOpen, initialLecture]);

  const updateField = (patch) => {
    setDirty(true);
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const handleCloseAttempt = () => {
    if (dirty) {
      setDiscardConfirmOpen(true);
    } else {
      onClose();
    }
  };

  const performUpload = async (file) => {
    if (!file) return;
    setLastFile(file);
    setUploadState({ status: 'uploading', progress: 5, fileName: file.name, error: '' });
    try {
      const res = await courseApi.uploadVideo(file, (pct) => {
        setUploadState((prev) => ({ ...prev, progress: pct }));
      });
      const url = res?.url || res?.data?.url;
      if (!url) throw new Error('Server did not return a file URL.');
      setUploadState({ status: 'success', progress: 100, fileName: file.name, error: '' });
      updateField({ videoUrl: url });
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Video upload failed.');
      setUploadState({ status: 'error', progress: 0, fileName: file.name, error: msg });
      onUploadError?.({ file, message: msg, retry: () => performUpload(file) });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Lecture title is required.');
      return;
    }
    if (form.videoUrl && !URL_REGEX.test(form.videoUrl.trim())) {
      setError('Media / Resource URL must be a valid http(s) URL.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        title: form.title.trim(),
        description: form.description.trim(),
        type: form.type,
        videoUrl: form.videoUrl.trim() || null,
        duration: Number(form.duration) || 0,
        previewEnabled: Boolean(form.previewEnabled),
        resources: form.resources.trim() || null,
      });
      setDirty(false);
      onClose();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to save lecture.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleCloseAttempt}
        title={initialLecture ? 'Edit Lecture' : 'Add Lecture'}
        subtitle={sectionTitle ? `Section: ${sectionTitle}` : 'Configure lecture content and preview settings'}
        maxWidth="max-w-3xl"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={handleCloseAttempt}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="lecture-editor-form"
              variant="primary"
              isLoading={saving}
              data-testid="save-lecture-btn"
            >
              {initialLecture ? 'Save Changes' : 'Create Lecture'}
            </Button>
          </>
        }
      >
        <form id="lecture-editor-form" onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
              Lecture Title <span className="text-[#9B3835]">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => updateField({ title: e.target.value })}
              data-testid="lecture-title-input"
              placeholder="e.g., 1.1 Partitioning & Consumer Group Rebalancing"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
            />
          </div>

          {/* Content Type & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
                Content Type
              </label>
              <select
                value={form.type}
                onChange={(e) => updateField({ type: e.target.value })}
                data-testid="lecture-type-select"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
              >
                {LECTURE_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
                Duration (minutes)
              </label>
              <input
                type="number"
                min="0"
                value={form.duration}
                onChange={(e) => updateField({ duration: e.target.value })}
                data-testid="lecture-duration-input"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
              Lecture Description / Lesson Notes
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => updateField({ description: e.target.value })}
              data-testid="lecture-description-input"
              placeholder="Summarize key concepts covered in this lecture or write the text lesson..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
            />
          </div>

          {/* Video / Document Upload & URL */}
          <div className="p-4 rounded-2xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FAF7F2] dark:bg-[#151413] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
                <Video className="w-4 h-4 text-[#5B3E57] dark:text-[#D1A7CC]" />
                <span>Lecture Media / File URL</span>
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) performUpload(f);
                    e.target.value = '';
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  leftIcon={UploadCloud}
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="upload-lecture-video-btn"
                >
                  Upload Video / File
                </Button>
              </div>
            </div>

            <input
              type="url"
              value={form.videoUrl}
              onChange={(e) => updateField({ videoUrl: e.target.value })}
              data-testid="lecture-video-url-input"
              placeholder="https://... (populated automatically on upload or paste a valid URL)"
              className="w-full px-3.5 py-2 rounded-xl bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
            />

            <UploadProgress
              fileName={uploadState.fileName}
              progress={uploadState.progress}
              status={uploadState.status}
              errorMessage={uploadState.error}
              onRetry={lastFile ? () => performUpload(lastFile) : undefined}
            />
          </div>

          {/* Attached Resources */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
              Attached Resource Notes / Reference URL (Optional)
            </label>
            <input
              type="text"
              value={form.resources}
              onChange={(e) => updateField({ resources: e.target.value })}
              placeholder="e.g., https://github.com/org/repo or slide deck reference"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
            />
          </div>

          {/* Free Preview */}
          <label className="flex items-center justify-between p-4 rounded-xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FAF7F2] dark:bg-[#151413] cursor-pointer">
            <div className="flex items-center gap-3">
              <Eye className="w-4 h-4 text-[#5B3E57] dark:text-[#D1A7CC]" />
              <div>
                <div className="text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
                  Enable Free Preview
                </div>
                <div className="text-xs text-[#635E56] dark:text-[#A69F94]">
                  Allow prospective students to watch or read this lecture before enrolling.
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={form.previewEnabled}
              onChange={(e) => updateField({ previewEnabled: e.target.checked })}
              data-testid="lecture-preview-checkbox"
              className="w-5 h-5 accent-[#5B3E57]"
            />
          </label>

          {error && (
            <p className="flex items-center gap-1.5 text-xs text-[#9B3835]" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </form>
      </Modal>

      {/* Unsaved Lecture Changes Confirmation */}
      <Modal
        isOpen={discardConfirmOpen}
        onClose={() => setDiscardConfirmOpen(false)}
        title="Discard Unsaved Lecture Changes?"
        subtitle="You have unsaved edits in this lecture."
        maxWidth="max-w-md"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setDiscardConfirmOpen(false)}>
              Keep Editing
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                setDiscardConfirmOpen(false);
                setDirty(false);
                onClose();
              }}
            >
              Discard Changes
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#635E56] dark:text-[#A69F94]">
          Closing without saving will discard your changes to this lecture.
        </p>
      </Modal>
    </>
  );
};

export default LectureEditor;
