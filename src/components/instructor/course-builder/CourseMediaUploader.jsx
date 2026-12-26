import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, Video, Trash2, RefreshCw, Link as LinkIcon, AlertCircle } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import { courseApi } from '../../../api/courseApi';
import { UploadProgress } from './UploadProgress';
import { COURSE_CONSTRAINTS, URL_REGEX, extractApiErrorMessage } from './courseValidation';

export const CourseMediaUploader = ({
  type = 'image', // 'image' | 'video'
  label,
  helperText,
  value,
  onChange,
  onUploadError,
  disabled,
  testIdPrefix = 'media',
}) => {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadState, setUploadState] = useState({ status: 'idle', progress: 0, fileName: '', error: '' });
  const [lastFile, setLastFile] = useState(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState(value || '');
  const [urlError, setUrlError] = useState('');

  const accept =
    type === 'image'
      ? 'image/png,image/jpeg,image/webp,image/gif'
      : 'video/mp4,video/webm,video/quicktime';

  const maxBytes =
    type === 'image' ? 10 * 1024 * 1024 : COURSE_CONSTRAINTS.MAX_UPLOAD_SIZE_BYTES;

  const validateFile = (file) => {
    if (!file) return 'No file selected.';
    if (type === 'image' && !file.type.startsWith('image/')) {
      return 'Invalid file type. Please select a PNG, JPG, or WebP image.';
    }
    if (type === 'video' && !file.type.startsWith('video/')) {
      return 'Invalid file type. Please select an MP4, WebM, or MOV video.';
    }
    if (file.size > maxBytes) {
      const mb = Math.round(maxBytes / (1024 * 1024));
      return `File size exceeds the ${mb} MB limit.`;
    }
    return null;
  };

  const formatSafeUploadError = (err) => {
    const raw = extractApiErrorMessage(err, '');
    const lower = raw.toLowerCase();
    if (
      err?.response?.status === 401 ||
      lower.includes('authentication') ||
      lower.includes('unauthorized_client') ||
      lower.includes('invalid_grant') ||
      lower.includes('oauth') ||
      lower.includes('token')
    ) {
      return 'Your media storage connection needs to be renewed. Please contact the administrator.';
    }
    return "We couldn't upload this file. Your course information has been preserved. Please try again.";
  };

  const performUpload = async (file) => {
    if (uploadState.status === 'uploading') return;
    const validationErr = validateFile(file);
    if (validationErr) {
      setUploadState({ status: 'error', progress: 0, fileName: file.name, error: validationErr });
      return;
    }

    setLastFile(file);
    setUploadState({ status: 'uploading', progress: 5, fileName: file.name, error: '' });

    try {
      const res = await courseApi.uploadFile(file, (pct) => {
        setUploadState((prev) => ({ ...prev, progress: pct }));
      });

      const uploadedUrl = res?.url || res?.imageUrl || res?.data?.url;
      if (!uploadedUrl) {
        throw new Error('Server did not return a media URL.');
      }

      setUploadState({ status: 'success', progress: 100, fileName: file.name, error: '' });
      onChange(uploadedUrl);
    } catch (err) {
      const msg = formatSafeUploadError(err);
      setUploadState({ status: 'error', progress: 0, fileName: file.name, error: msg });
      onUploadError?.({ file, message: msg, retry: () => performUpload(file) });
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (disabled) return;
    const file = e.dataTransfer?.files?.[0];
    if (file) performUpload(file);
  };

  const applyManualUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) {
      onChange('');
      setUrlError('');
      setShowUrlInput(false);
      return;
    }
    if (!URL_REGEX.test(trimmed)) {
      setUrlError('Please enter a valid http:// or https:// URL.');
      return;
    }
    setUrlError('');
    onChange(trimmed);
    setShowUrlInput(false);
  };

  const toDisplayUrl = (raw) => {
    if (!raw) return '';
    const match = raw.match(/drive\.google\.com\/uc\?id=([^&]+)/i);
    if (match) return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1200`;
    return raw;
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
            {label}
          </label>
          {helperText && (
            <p className="text-xs text-[#756E64] dark:text-[#A69F94] mt-0.5">{helperText}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setUrlDraft(value || '');
            setShowUrlInput((s) => !s);
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B3E57] dark:text-[#D1A7CC] hover:underline"
        >
          <LinkIcon className="w-3 h-3" />
          {showUrlInput ? 'Hide URL input' : 'Use external URL'}
        </button>
      </div>

      {showUrlInput && (
        <div className="p-3.5 rounded-xl bg-[#FAF7F2] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/[0.08] space-y-2">
          <div className="flex gap-2">
            <input
              type="url"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder={`https://example.com/${type === 'image' ? 'thumbnail.png' : 'preview.mp4'}`}
              data-testid={`${testIdPrefix}-url-input`}
              className="flex-1 px-3 py-2 rounded-lg bg-[#FFFEFA] dark:bg-[#1D1C1A] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={applyManualUrl}
              data-testid={`${testIdPrefix}-url-apply-btn`}
            >
              Apply
            </Button>
          </div>
          {urlError && (
            <p className="text-xs text-[#9B3835] flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {urlError}
            </p>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        className="hidden"
        data-testid={`${testIdPrefix}-file-input`}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) performUpload(file);
          e.target.value = '';
        }}
      />

      {value ? (
        <div className="rounded-2xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FAF7F2] dark:bg-[#151413] overflow-hidden">
          <div className="relative aspect-video max-h-64 w-full bg-[#EAE5DC] dark:bg-[#272523] flex items-center justify-center overflow-hidden">
            {type === 'image' ? (
              <img
                src={toDisplayUrl(value)}
                alt={label}
                className="w-full h-full object-cover"
              />
            ) : (
              <video src={value} controls className="w-full h-full object-contain bg-black" />
            )}
          </div>
          <div className="px-4 py-3 flex items-center justify-between gap-3 border-t border-[#E3DCD3] dark:border-white/[0.08]">
            <span className="text-xs text-[#635E56] dark:text-[#A69F94] truncate">{value}</span>
            {!disabled && (
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  leftIcon={RefreshCw}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Replace
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  leftIcon={Trash2}
                  onClick={() => {
                    onChange('');
                    setUploadState({ status: 'idle', progress: 0, fileName: '', error: '' });
                  }}
                >
                  Remove
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
          role="button"
          tabIndex={disabled ? -1 : 0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          data-testid={`${testIdPrefix}-dropzone`}
          className={`rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-[#5B3E57] bg-[#F2ECF1]/60 dark:border-[#D1A7CC] dark:bg-[#2B242A]/50'
              : 'border-[#D8D0C5] dark:border-white/[0.12] bg-[#FAF7F2] dark:bg-[#151413] hover:border-[#5B3E57]'
          } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          <div className="w-11 h-11 rounded-2xl bg-[#F2ECF1] dark:bg-[#2B242A] text-[#5B3E57] dark:text-[#D1A7CC] flex items-center justify-center mx-auto mb-3">
            {type === 'image' ? <ImageIcon className="w-5 h-5" /> : <Video className="w-5 h-5" />}
          </div>
          <p className="text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
            Drag and drop your {type === 'image' ? 'thumbnail image' : 'preview video'} here, or{' '}
            <span className="text-[#5B3E57] dark:text-[#D1A7CC] underline">browse files</span>
          </p>
          <p className="text-xs text-[#756E64] dark:text-[#A69F94] mt-1">
            {type === 'image'
              ? 'Accepted: PNG, JPG, WebP, GIF • Recommended 1280×720 (16:9) • Max 10 MB'
              : 'Accepted: MP4, WebM, MOV • Max 500 MB'}
          </p>
        </div>
      )}

      <UploadProgress
        fileName={uploadState.fileName}
        progress={uploadState.progress}
        status={uploadState.status}
        errorMessage={uploadState.error}
        onRetry={lastFile ? () => performUpload(lastFile) : undefined}
      />
    </div>
  );
};

export default CourseMediaUploader;
