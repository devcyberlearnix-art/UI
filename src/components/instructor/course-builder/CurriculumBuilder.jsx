import React, { useState } from 'react';
import {
  Layers,
  Plus,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  GripVertical,
  Pencil,
  Trash2,
  Copy,
  Video,
  FileText,
  Eye,
  ArrowRight,
  Play,
} from 'lucide-react';
import Button from '../../../design-system/primitives/Button';
import Modal from '../../../design-system/primitives/Modal';
import { SectionEditor } from './SectionEditor';
import { LectureEditor } from './LectureEditor';

export const CurriculumBuilder = ({
  sections = [],
  onCreateSection,
  onUpdateSection,
  onDeleteSection,
  onReorderSections,
  onCreateLecture,
  onUpdateLecture,
  onDeleteLecture,
  onDuplicateLecture,
  onReorderLectures,
  onUploadError,
  onContinue,
  disabled,
}) => {
  const [expanded, setExpanded] = useState({});
  const [sectionModal, setSectionModal] = useState({ open: false, section: null });
  const [lectureModal, setLectureModal] = useState({ open: false, section: null, lecture: null });
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'section'|'lecture', section, lecture }
  const [previewLecture, setPreviewLecture] = useState(null);
  const [dragSectionIndex, setDragSectionIndex] = useState(null);

  const isExpanded = (id) => expanded[id] !== false;
  const toggleExpand = (id) => setExpanded((prev) => ({ ...prev, [id]: !isExpanded(id) }));

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'section') {
      await onDeleteSection(deleteTarget.section.id);
    } else {
      await onDeleteLecture(deleteTarget.section.id, deleteTarget.lecture.id);
    }
    setDeleteTarget(null);
  };

  const moveSection = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onReorderSections(copy);
  };

  const moveLecture = (section, lecIndex, delta) => {
    const list = section.lectures || [];
    const target = lecIndex + delta;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    const [item] = copy.splice(lecIndex, 1);
    copy.splice(target, 0, item);
    onReorderLectures(section.id, copy);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E3DCD3] dark:border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A6B56] dark:text-[#D9A48F] mb-1.5">
            <Layers className="w-3.5 h-3.5" />
            <span>Step 6 • Curriculum Structure</span>
          </div>
          <h2 className="text-2xl font-bold text-[#282521] dark:text-[#EDE8E1] tracking-tight">
            Curriculum Builder
          </h2>
          <p className="text-sm text-[#635E56] dark:text-[#A69F94] mt-1">
            Organize sections and lectures. Drag sections or use arrows to reorder.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          leftIcon={Plus}
          disabled={disabled}
          onClick={() => setSectionModal({ open: true, section: null })}
          data-testid="add-section-btn"
        >
          Add Section
        </Button>
      </div>

      {sections.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D0C5] dark:border-white/[0.12] bg-[#FAF7F2] dark:bg-[#151413] p-12 text-center">
          <Layers className="w-9 h-9 text-[#5B3E57] dark:text-[#D1A7CC] mx-auto mb-3 opacity-80" />
          <h3 className="text-base font-bold text-[#282521] dark:text-[#EDE8E1]">
            Start building your curriculum
          </h3>
          <p className="text-xs text-[#756E64] dark:text-[#A69F94] mt-1 max-w-md mx-auto">
            Create your first section, then add video lessons, articles, documents, or quiz checkpoints.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={Plus}
            disabled={disabled}
            onClick={() => setSectionModal({ open: true, section: null })}
            className="mt-4"
          >
            Create First Section
          </Button>
        </div>
      ) : (
        <div className="space-y-4" data-testid="curriculum-sections-list">
          {sections.map((section, sIdx) => {
            const open = isExpanded(section.id);
            const lectures = section.lectures || [];

            return (
              <div
                key={section.id}
                draggable={!disabled}
                onDragStart={() => setDragSectionIndex(sIdx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragSectionIndex === null || dragSectionIndex === sIdx) return;
                  const copy = [...sections];
                  const [moved] = copy.splice(dragSectionIndex, 1);
                  copy.splice(sIdx, 0, moved);
                  setDragSectionIndex(null);
                  onReorderSections(copy);
                }}
                className="rounded-2xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FFFEFA] dark:bg-[#151413] overflow-hidden"
                data-testid={`section-card-${sIdx}`}
              >
                {/* Section Header */}
                <div className="px-4 py-3.5 bg-[#FAF7F2] dark:bg-[#1D1C1A] border-b border-[#E3DCD3] dark:border-white/[0.08] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GripVertical className="w-4 h-4 text-[#756E64] cursor-grab shrink-0" />
                    <button
                      type="button"
                      onClick={() => toggleExpand(section.id)}
                      className="p-1 rounded-md hover:bg-[#EAE5DC] dark:hover:bg-[#272523]"
                      aria-label={open ? 'Collapse section' : 'Expand section'}
                    >
                      {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-[#5B3E57] dark:text-[#D1A7CC]">
                          Section {sIdx + 1}
                        </span>
                        <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1] truncate">
                          {section.title}
                        </h3>
                      </div>
                      {section.description && (
                        <p className="text-xs text-[#756E64] dark:text-[#A69F94] truncate">
                          {section.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <span className="hidden sm:inline text-xs text-[#756E64] mr-2">
                      {lectures.length} lecture{lectures.length === 1 ? '' : 's'}
                    </span>
                    {!disabled && (
                      <>
                        <button
                          type="button"
                          onClick={() => moveSection(sIdx, -1)}
                          disabled={sIdx === 0}
                          className="p-1.5 rounded-lg text-[#635E56] hover:bg-[#EAE5DC] disabled:opacity-30"
                          aria-label="Move section up"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(sIdx, 1)}
                          disabled={sIdx === sections.length - 1}
                          className="p-1.5 rounded-lg text-[#635E56] hover:bg-[#EAE5DC] disabled:opacity-30"
                          aria-label="Move section down"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSectionModal({ open: true, section })}
                          className="p-1.5 rounded-lg text-[#635E56] hover:text-[#5B3E57] hover:bg-[#EAE5DC]"
                          aria-label="Edit section"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ type: 'section', section })}
                          className="p-1.5 rounded-lg text-[#635E56] hover:text-[#9B3835] hover:bg-[#FBF0F0]"
                          aria-label="Delete section"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Lectures List */}
                {open && (
                  <div className="p-4 space-y-2.5">
                    {lectures.length === 0 ? (
                      <div className="text-center py-6 text-xs text-[#756E64] dark:text-[#A69F94] border border-dashed border-[#E3DCD3] dark:border-white/[0.08] rounded-xl">
                        No lectures in this section yet.
                      </div>
                    ) : (
                      lectures.map((lecture, lIdx) => (
                        <div
                          key={lecture.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FAF7F2]/60 dark:bg-[#1D1C1A]/60"
                          data-testid={`lecture-row-${sIdx}-${lIdx}`}
                        >
                          <div className="flex items-start sm:items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#F2ECF1] dark:bg-[#2B242A] text-[#5B3E57] dark:text-[#D1A7CC] flex items-center justify-center shrink-0">
                              {lecture.type === 'VIDEO' ? (
                                <Video className="w-4 h-4" />
                              ) : (
                                <FileText className="w-4 h-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-semibold text-[#282521] dark:text-[#EDE8E1] truncate">
                                  {sIdx + 1}.{lIdx + 1} {lecture.title}
                                </span>
                                {lecture.previewEnabled && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF6F1] text-[#2B6747] dark:bg-[#192820] dark:text-[#7AC49A]">
                                    FREE PREVIEW
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-[#756E64] dark:text-[#A69F94] flex items-center gap-2 mt-0.5">
                                <span>{lecture.type || 'VIDEO'}</span>
                                <span>•</span>
                                <span>{lecture.duration || 0} min</span>
                                {lecture.videoUrl && (
                                  <>
                                    <span>•</span>
                                    <span className="text-[#2B6747] dark:text-[#7AC49A]">Media attached</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                            <button
                              type="button"
                              onClick={() => setPreviewLecture(lecture)}
                              className="p-1.5 rounded-lg text-[#635E56] hover:text-[#5B3E57] hover:bg-[#EAE5DC]"
                              aria-label="Preview lecture"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {!disabled && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => moveLecture(section, lIdx, -1)}
                                  disabled={lIdx === 0}
                                  className="p-1.5 rounded-lg text-[#635E56] hover:bg-[#EAE5DC] disabled:opacity-30"
                                  aria-label="Move lecture up"
                                >
                                  <ChevronUp className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveLecture(section, lIdx, 1)}
                                  disabled={lIdx === lectures.length - 1}
                                  className="p-1.5 rounded-lg text-[#635E56] hover:bg-[#EAE5DC] disabled:opacity-30"
                                  aria-label="Move lecture down"
                                >
                                  <ChevronDown className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDuplicateLecture(section.id, lecture)}
                                  className="p-1.5 rounded-lg text-[#635E56] hover:text-[#5B3E57] hover:bg-[#EAE5DC]"
                                  aria-label="Duplicate lecture"
                                >
                                  <Copy className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setLectureModal({ open: true, section, lecture })}
                                  className="p-1.5 rounded-lg text-[#635E56] hover:text-[#5B3E57] hover:bg-[#EAE5DC]"
                                  aria-label="Edit lecture"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget({ type: 'lecture', section, lecture })}
                                  className="p-1.5 rounded-lg text-[#635E56] hover:text-[#9B3835] hover:bg-[#FBF0F0]"
                                  aria-label="Delete lecture"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))
                    )}

                    {!disabled && (
                      <div className="pt-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          leftIcon={Plus}
                          onClick={() => setLectureModal({ open: true, section, lecture: null })}
                          data-testid={`add-lecture-btn-${sIdx}`}
                        >
                          Add Lecture
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="pt-4 border-t border-[#E3DCD3] dark:border-white/[0.08] flex justify-end">
        <Button type="button" variant="primary" rightIcon={ArrowRight} onClick={onContinue}>
          Continue to Learning Materials
        </Button>
      </div>

      {/* Add / Edit Section Modal */}
      <SectionEditor
        isOpen={sectionModal.open}
        initialSection={sectionModal.section}
        onClose={() => setSectionModal({ open: false, section: null })}
        onSave={async (payload) => {
          if (sectionModal.section) {
            await onUpdateSection(sectionModal.section.id, payload);
          } else {
            await onCreateSection(payload);
          }
        }}
      />

      {/* Add / Edit Lecture Modal */}
      <LectureEditor
        isOpen={lectureModal.open}
        initialLecture={lectureModal.lecture}
        sectionTitle={lectureModal.section?.title}
        onClose={() => setLectureModal({ open: false, section: null, lecture: null })}
        onUploadError={onUploadError}
        onSave={async (payload) => {
          if (lectureModal.lecture) {
            await onUpdateLecture(lectureModal.section.id, lectureModal.lecture.id, payload);
          } else {
            await onCreateLecture(lectureModal.section.id, payload);
          }
        }}
      />

      {/* Delete Section / Lecture Confirmation */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={deleteTarget?.type === 'section' ? 'Delete Section?' : 'Delete Lecture?'}
        subtitle="This action removes the item from the backend curriculum."
        maxWidth="max-w-md"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={handleConfirmDelete}
              data-testid="confirm-delete-curriculum-btn"
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#635E56] dark:text-[#A69F94]">
          Are you sure you want to delete{' '}
          <strong className="text-[#282521] dark:text-[#EDE8E1]">
            {deleteTarget?.type === 'section'
              ? deleteTarget.section?.title
              : deleteTarget?.lecture?.title}
          </strong>
          ?
        </p>
      </Modal>

      {/* Lecture Content Preview Modal */}
      <Modal
        isOpen={Boolean(previewLecture)}
        onClose={() => setPreviewLecture(null)}
        title={previewLecture?.title || 'Lecture Preview'}
        subtitle={`${previewLecture?.type || 'VIDEO'} • ${previewLecture?.duration || 0} min`}
      >
        <div className="space-y-4">
          {previewLecture?.videoUrl ? (
            <div className="aspect-video rounded-xl overflow-hidden bg-black flex items-center justify-center">
              <video src={previewLecture.videoUrl} controls className="w-full h-full" />
            </div>
          ) : (
            <div className="p-8 rounded-xl bg-[#FAF7F2] dark:bg-[#151413] border border-[#E3DCD3] dark:border-white/[0.08] text-center text-xs text-[#756E64]">
              <Play className="w-6 h-6 mx-auto mb-2 opacity-60" />
              No video stream attached to this lecture.
            </div>
          )}
          {previewLecture?.description && (
            <p className="text-sm text-[#282521] dark:text-[#EDE8E1] whitespace-pre-line">
              {previewLecture.description}
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default CurriculumBuilder;
