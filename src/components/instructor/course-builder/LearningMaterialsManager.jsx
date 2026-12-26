import React, { useRef, useState } from 'react';
import { FolderOpen, Plus, UploadCloud, Pencil, Trash2, ExternalLink, ArrowRight, FileText } from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import Modal from '../../../design-system/primitives/Modal';
import { courseApi } from '../../../api/courseApi';
import { UploadProgress } from './UploadProgress';
import { URL_REGEX, extractApiErrorMessage } from './courseValidation';

const MATERIAL_TYPES = ['PDF', 'DOCUMENT', 'SLIDES', 'CODE_ARCHIVE', 'EXTERNAL_LINK'];

export const LearningMaterialsManager = ({
  materials = [],
  onAddMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
  onUploadError,
  onContinue,
  disabled,
}) => {
  const fileInputRef = useRef(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [materialName, setMaterialName] = useState('');
  const [materialType, setMaterialType] = useState('PDF');
  const [fileUrl, setFileUrl] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [uploadState, setUploadState] = useState({ status: 'idle', progress: 0, fileName: '', error: '' });
  const [lastFile, setLastFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const openAdd = () => {
    setEditingItem(null);
    setMaterialName('');
    setMaterialType('PDF');
    setFileUrl('');
    setFileSize(0);
    setUploadState({ status: 'idle', progress: 0, fileName: '', error: '' });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setMaterialName(item.materialName || '');
    setMaterialType(item.materialType || 'PDF');
    setFileUrl(item.fileUrl || '');
    setFileSize(item.fileSize || 0);
    setUploadState({ status: 'idle', progress: 0, fileName: '', error: '' });
    setError('');
    setModalOpen(true);
  };

  const performUpload = async (file) => {
    if (!file) return;
    setLastFile(file);
    setUploadState({ status: 'uploading', progress: 5, fileName: file.name, error: '' });
    try {
      const res = await courseApi.uploadFile(file, (pct) => {
        setUploadState((prev) => ({ ...prev, progress: pct }));
      });
      const url = res?.url || res?.data?.url;
      if (!url) throw new Error('Upload succeeded without returning a file URL.');
      setUploadState({ status: 'success', progress: 100, fileName: file.name, error: '' });
      setFileUrl(url);
      setFileSize(file.size || 0);
      if (!materialName.trim()) {
        setMaterialName(file.name);
      }
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to upload learning material.');
      setUploadState({ status: 'error', progress: 0, fileName: file.name, error: msg });
      onUploadError?.({ file, message: msg, retry: () => performUpload(file) });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!materialName.trim()) {
      setError('Material name is required.');
      return;
    }
    if (!fileUrl.trim() || !URL_REGEX.test(fileUrl.trim())) {
      setError('A valid file URL (via upload or external link) is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        materialName: materialName.trim(),
        materialType,
        fileUrl: fileUrl.trim(),
        fileSize: Number(fileSize) || 0,
      };
      if (editingItem) {
        await onUpdateMaterial(editingItem.id, payload);
      } else {
        await onAddMaterial(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to save learning material.'));
    } finally {
      setSaving(false);
    }
  };

  const formatBytes = (bytes) => {
    if (!bytes) return 'External / N/A';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3DCD3] dark:border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A6B56] dark:text-[#D9A48F] mb-1.5">
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Step 7 • Resources</span>
          </div>
          <h2 className="text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
            Learning Materials
          </h2>
          <p className="text-sm text-[#635E56] dark:text-[#A69F94] mt-1">
            Upload PDFs, slides, reference documents, or attach external study links for enrolled students.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          leftIcon={Plus}
          onClick={openAdd}
          disabled={disabled}
          data-testid="add-material-btn"
        >
          Add Material
        </Button>
      </div>

      {materials.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D0C5] dark:border-white/[0.12] bg-[#FAF7F2] dark:bg-[#151413] p-10 text-center">
          <FolderOpen className="w-8 h-8 text-[#5B3E57] dark:text-[#D1A7CC] mx-auto mb-3 opacity-80" />
          <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1]">
            No learning materials added yet
          </h3>
          <p className="text-xs text-[#756E64] dark:text-[#A69F94] mt-1 max-w-md mx-auto">
            Attach cheat sheets, architecture diagrams, slide decks, or starter repositories.
          </p>
          <Button type="button" variant="secondary" size="sm" leftIcon={Plus} onClick={openAdd} className="mt-4">
            Upload First Material
          </Button>
        </div>
      ) : (
        <div className="space-y-3" data-testid="materials-list">
          {materials.map((mat) => (
            <div
              key={mat.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/[0.08]"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#F2ECF1] dark:bg-[#2B242A] text-[#5B3E57] dark:text-[#D1A7CC] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#282521] dark:text-[#EDE8E1] truncate">
                    {mat.materialName}
                  </p>
                  <p className="text-xs text-[#756E64] dark:text-[#A69F94] flex items-center gap-2 mt-0.5">
                    <span>{mat.materialType}</span>
                    <span>•</span>
                    <span>{formatBytes(mat.fileSize)}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={mat.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg text-[#635E56] hover:text-[#5B3E57] hover:bg-[#FAF7F2]"
                  aria-label="Open material URL"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                {!disabled && (
                  <>
                    <button
                      type="button"
                      onClick={() => openEdit(mat)}
                      className="p-2 rounded-lg text-[#635E56] hover:text-[#5B3E57] hover:bg-[#FAF7F2]"
                      aria-label="Edit material"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMaterial(mat.id)}
                      className="p-2 rounded-lg text-[#635E56] hover:text-[#9B3835] hover:bg-[#FBF0F0]"
                      aria-label="Delete material"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="pt-4 border-t border-[#E3DCD3] dark:border-white/[0.08] flex justify-end">
        <Button type="button" variant="primary" rightIcon={ArrowRight} onClick={onContinue}>
          Continue to Assessments
        </Button>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Learning Material' : 'Upload Learning Material'}
        subtitle="Attach a downloadable file or external resource URL"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="material-modal-form"
              variant="primary"
              isLoading={saving}
              data-testid="save-material-btn"
            >
              {editingItem ? 'Save Changes' : 'Add Material'}
            </Button>
          </>
        }
      >
        <form id="material-modal-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
                Material Name <span className="text-[#9B3835]">*</span>
              </label>
              <input
                type="text"
                maxLength={255}
                value={materialName}
                onChange={(e) => setMaterialName(e.target.value)}
                data-testid="material-name-input"
                placeholder="e.g., Kafka Architecture Slides.pdf"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
                Material Type <span className="text-[#9B3835]">*</span>
              </label>
              <select
                value={materialType}
                onChange={(e) => setMaterialType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
              >
                {MATERIAL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer?.files?.[0];
              if (f) performUpload(f);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl border-2 border-dashed border-[#D8D0C5] dark:border-white/[0.12] bg-[#FAF7F2] dark:bg-[#151413] p-5 text-center cursor-pointer hover:border-[#5B3E57]"
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) performUpload(f);
                e.target.value = '';
              }}
            />
            <UploadCloud className="w-6 h-6 text-[#5B3E57] dark:text-[#D1A7CC] mx-auto mb-1.5" />
            <p className="text-xs font-semibold text-[#282521] dark:text-[#EDE8E1]">
              Drag and drop a file here, or click to browse
            </p>
            <p className="text-[11px] text-[#756E64] mt-0.5">
              PDF, DOCX, PPTX, ZIP, or any study document
            </p>
          </div>

          <UploadProgress
            fileName={uploadState.fileName}
            progress={uploadState.progress}
            status={uploadState.status}
            errorMessage={uploadState.error}
            onRetry={lastFile ? () => performUpload(lastFile) : undefined}
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-[#282521] dark:text-[#EDE8E1]">
              File URL <span className="text-[#9B3835]">*</span>
            </label>
            <input
              type="url"
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              data-testid="material-url-input"
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFEFA] dark:bg-[#151413] border border-[#D8D0C5] dark:border-white/[0.12] text-sm text-[#282521] dark:text-[#EDE8E1]"
            />
          </div>

          {error && <p className="text-xs text-[#9B3835]">{error}</p>}
        </form>
      </Modal>
    </div>
  );
};

export default LearningMaterialsManager;
