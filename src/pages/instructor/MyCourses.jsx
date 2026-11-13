import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Edit, Trash2, BookOpen, Users, Star,
  AlertCircle, Loader2, RefreshCw, DollarSign, Eye,
  CheckCircle, ChevronUp, Tag, FileText, ClipboardList
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { instructorApi } from "../../api/instructorApi";
import toast from "react-hot-toast";

const CATEGORIES = ["Development", "Design", "Business", "Marketing", "Data Science", "Photography", "Music", "Other"];
const LEVELS     = ["Beginner", "Intermediate", "Advanced", "All Levels"];

const MyCourses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const storedUser = (() => {
    try {
      const raw = localStorage.getItem("lms_user");
      return raw && raw !== "undefined" ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  })();

  const instructorId = user?.id || user?.userId || user?._id || storedUser?.id || storedUser?.userId || storedUser?._id || "me";

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Inline Create Course Form State
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Development",
    level: "Beginner",
    price: "",
    language: "English",
  });

  const updateForm = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  const fetchCourses = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await instructorApi.getCourses(instructorId);
      const list = Array.isArray(data)
        ? data
        : data?.data?.courses || data?.courses || data?.content || (Array.isArray(data?.data) ? data.data : []);

      setCourses(list);
      if (list.length === 0) setShowCreateForm(true);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [instructorId]);

  const handleInlineCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Course title is required");
    if (!form.description.trim()) return toast.error("Description is required");

    setCreating(true);
    try {
      const newId = "course_" + Date.now();
      const payload = {
        id:          newId,
        title:       form.title.trim(),
        description: form.description.trim(),
        category:    form.category,
        level:       form.level,
        price:       parseFloat(form.price) || 0,
        language:    form.language,
        status:      "DRAFT",
        createdAt:   new Date().toLocaleDateString(),
        instructorId: instructorId,
        instructorName: user?.name || user?.firstName || storedUser?.name || "Instructor",
      };

      await instructorApi.createCourse(instructorId, payload);
      await fetchCourses();

      // Reset form
      setForm({
        title: "",
        description: "",
        category: "Development",
        level: "Beginner",
        price: "",
        language: "English",
      });

      setCreateSuccess(true);
      toast.success("Course created successfully!");
      setTimeout(() => setCreateSuccess(false), 3000);
    } catch (err) {
      toast.error(err.message || "Failed to create course");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (courseId, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeletingId(courseId);
    try {
      await instructorApi.deleteCourse(instructorId, courseId);
      setCourses((prev) => prev.filter((c) => c.id !== courseId && c.title !== title));
      toast.success("Course deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete course");
    } finally {
      setDeletingId(null);
    }
  };

  const statusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "published": return "bg-green-100 text-green-700";
      case "draft":     return "bg-yellow-100 text-yellow-700";
      case "archived":  return "bg-gray-100 text-gray-600";
      default:          return "bg-[#F2ECF1] dark:bg-[#D1A7CC]/20 text-[#5B3E57] dark:text-[#D1A7CC]";
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-[#E3DCD3] dark:border-white/[0.06]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#282521] dark:text-[#EDE8E1]">Instructor Curriculum Studio</h1>
          <p className="text-[#635E56] dark:text-[#A8A196] mt-1 text-xs font-mono">Author, configure, and maintain course offerings across platform catalogs</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchCourses}
            className="p-2.5 rounded-xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FFFEFA] dark:bg-[#1D1C1A] text-[#635E56] dark:text-[#A8A196] hover:text-[#282521] dark:hover:text-[#EDE8E1] transition shadow-xs"
            title="Refresh Courses"
          >
            <RefreshCw size={17} />
          </button>
          <button
            onClick={() => navigate('/instructor/create-course')}
            className="flex items-center gap-2 bg-[#5B3E57] hover:bg-[#4A3247] dark:bg-[#D1A7CC] dark:hover:bg-[#C293BC] text-[#FFFEFA] dark:text-[#151413] px-5 py-2.5 rounded-xl font-medium text-xs shadow-sm transition-all"
          >
            <Plus size={16} />
            Launch Course Studio Matrix
          </button>
        </div>
      </div>

      {/* CREATE COURSE INLINE FORM PANEL */}
      <AnimatePresence>
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            className="bg-[#FFFEFA] dark:bg-[#1D1C1A] rounded-2xl p-6 border border-[#E3DCD3] dark:border-white/[0.06] shadow-sm space-y-5 overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[#E3DCD3] dark:border-white/[0.06] pb-4">
              <div className="flex items-center gap-2 text-[#5B3E57] dark:text-[#D1A7CC] font-bold text-base">
                <BookOpen size={18} />
                <span>Create & Publish Course Specification</span>
              </div>
              {createSuccess && (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                  <CheckCircle size={14} /> Created successfully!
                </span>
              )}
            </div>

            <form onSubmit={handleInlineCreate} className="space-y-4">
              {/* Title & Category */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-[#282521] dark:text-[#EDE8E1] mb-1">
                    <BookOpen size={13} className="inline mr-1 text-[#5B3E57] dark:text-[#D1A7CC]" /> Course Title *
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => updateForm("title", e.target.value)}
                    placeholder="e.g. Advanced Java & Spring Boot Masterclass"
                    className="w-full px-3.5 py-2 border border-[#E3DCD3] dark:border-white/[0.08] bg-[#F5F2EC]/40 dark:bg-[#151413]/60 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#5B3E57]/30 text-xs text-[#282521] dark:text-[#EDE8E1]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#282521] dark:text-[#EDE8E1] mb-1">
                    <Tag size={13} className="inline mr-1 text-[#5B3E57] dark:text-[#D1A7CC]" /> Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => updateForm("category", e.target.value)}
                    className="w-full px-3.5 py-2 border border-[#E3DCD3] dark:border-white/[0.08] bg-[#F5F2EC]/40 dark:bg-[#151413]/60 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#5B3E57]/30 text-xs text-[#282521] dark:text-[#EDE8E1]"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium text-[#282521] dark:text-[#EDE8E1] mb-1">
                  <FileText size={13} className="inline mr-1 text-[#5B3E57] dark:text-[#D1A7CC]" /> Course Description *
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => updateForm("description", e.target.value)}
                  placeholder="Describe what students will learn from this course..."
                  rows={3}
                  className="w-full px-3.5 py-2 border border-[#E3DCD3] dark:border-white/[0.08] bg-[#F5F2EC]/40 dark:bg-[#151413]/60 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#5B3E57]/30 text-xs text-[#282521] dark:text-[#EDE8E1] resize-none"
                  required
                />
              </div>

              {/* Level, Price, Language */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#282521] dark:text-[#EDE8E1] mb-1">Skill Level</label>
                  <select
                    value={form.level}
                    onChange={(e) => updateForm("level", e.target.value)}
                    className="w-full px-3.5 py-2 border border-[#E3DCD3] dark:border-white/[0.08] bg-[#F5F2EC]/40 dark:bg-[#151413]/60 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#5B3E57]/30 text-xs text-[#282521] dark:text-[#EDE8E1]"
                  >
                    {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#282521] dark:text-[#EDE8E1] mb-1">
                    <DollarSign size={13} className="inline mr-1 text-[#5B3E57] dark:text-[#D1A7CC]" /> Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => updateForm("price", e.target.value)}
                    placeholder="1499.99 (0 for Free)"
                    className="w-full px-3.5 py-2 border border-[#E3DCD3] dark:border-white/[0.08] bg-[#F5F2EC]/40 dark:bg-[#151413]/60 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#5B3E57]/30 text-xs text-[#282521] dark:text-[#EDE8E1]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#282521] dark:text-[#EDE8E1] mb-1">Language</label>
                  <select
                    value={form.language}
                    onChange={(e) => updateForm("language", e.target.value)}
                    className="w-full px-3.5 py-2 border border-[#E3DCD3] dark:border-white/[0.08] bg-[#F5F2EC]/40 dark:bg-[#151413]/60 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#5B3E57]/30 text-xs text-[#282521] dark:text-[#EDE8E1]"
                  >
                    {["English", "Hindi", "Telugu", "Tamil", "Kannada"].map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 border border-[#E3DCD3] dark:border-white/[0.08] text-[#635E56] dark:text-[#A8A196] rounded-xl text-xs hover:bg-[#F5F2EC] dark:hover:bg-white/[0.04] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center gap-2 bg-[#5B3E57] hover:bg-[#4A3247] dark:bg-[#D1A7CC] dark:hover:bg-[#C293BC] text-[#FFFEFA] dark:text-[#151413] px-6 py-2 rounded-xl text-xs font-medium transition disabled:opacity-60 shadow-sm"
                >
                  {creating ? (
                    <><Loader2 size={15} className="animate-spin" /> Publishing...</>
                  ) : (
                    <><Plus size={15} /> Publish Course Now</>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl text-xs font-mono">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={30} className="animate-spin text-[#5B3E57] dark:text-[#D1A7CC]" />
        </div>
      )}

      {/* Course Grid */}
      {!loading && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-bold text-[#282521] dark:text-[#EDE8E1]">Your Published Offerings ({courses.length})</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#FFFEFA] dark:bg-[#1D1C1A] rounded-2xl shadow-xs border border-[#E3DCD3] dark:border-white/[0.06] overflow-hidden hover:shadow-md transition-all group"
              >
                {/* Thumbnail */}
                <div className="relative h-44 bg-[#F5F2EC] dark:bg-[#151413]">
                  {course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <BookOpen size={36} className="text-[#635E56]/40 dark:text-[#A8A196]/40" />
                    </div>
                  )}
                  <span className={`absolute top-3 right-3 text-xs font-semibold px-2 py-1 rounded-full ${statusColor(course.status)}`}>
                    {course.status || "Published"}
                  </span>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="text-sm font-bold text-[#282521] dark:text-[#EDE8E1] mb-1 line-clamp-1">{course.title}</h3>
                  <p className="text-xs text-[#635E56] dark:text-[#A8A196] line-clamp-2 mb-3">{course.description}</p>

                  <div className="flex items-center gap-4 text-xs text-[#635E56] dark:text-[#A8A196] mb-4 font-mono">
                    <span className="flex items-center gap-1">
                      <Users size={13} /> {course.enrolledCount ?? course.enrolled ?? 0} students
                    </span>
                    {course.rating != null && (
                      <span className="flex items-center gap-1">
                        <Star size={13} className="text-amber-500 fill-amber-500" />
                        {Number(course.rating).toFixed(1)}
                      </span>
                    )}
                    <span className="flex items-center gap-1 font-semibold text-[#5B3E57] dark:text-[#D1A7CC]">
                      <DollarSign size={13} />
                      {course.price ?? 0}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#E3DCD3] dark:border-white/[0.06]">
                    <div className="flex gap-1">
                      <button
                        onClick={() => navigate(`/instructor/courses/${course.id}/edit`)}
                        className="p-2 text-[#635E56] dark:text-[#A8A196] hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] hover:bg-[#F2ECF1] dark:hover:bg-[#D1A7CC]/15 rounded-lg transition"
                        title="Edit Course"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(course.id, course.title)}
                        disabled={deletingId === course.id}
                        className="p-2 text-[#635E56] dark:text-[#A8A196] hover:text-red-600 hover:bg-red-500/10 rounded-lg transition disabled:opacity-40"
                        title="Delete"
                      >
                        {deletingId === course.id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                      <button
                        onClick={() => navigate(`/instructor/courses/${course.id}/students`)}
                        className="p-2 text-[#635E56] dark:text-[#A8A196] hover:text-[#5B3E57] dark:hover:text-[#D1A7CC] hover:bg-[#F2ECF1] dark:hover:bg-[#D1A7CC]/15 rounded-lg transition"
                        title="View Students"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => navigate(`/instructor/courses/${course.id}/assignments`)}
                        className="p-2 text-[#635E56] dark:text-[#A8A196] hover:text-emerald-600 hover:bg-emerald-500/10 rounded-lg transition"
                        title="Manage Assignments"
                      >
                        <ClipboardList size={16} />
                      </button>
                    </div>
                    <Link
                      to={`/instructor/courses/${course.id}`}
                      className="text-xs font-semibold text-[#5B3E57] dark:text-[#D1A7CC] hover:underline"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Empty State */}
            {courses.length === 0 && (
              <div className="col-span-full text-center py-16 bg-[#FFFEFA] dark:bg-[#1D1C1A] rounded-2xl border border-dashed border-[#E3DCD3] dark:border-white/[0.08] p-8">
                <BookOpen size={40} className="mx-auto text-[#635E56]/40 dark:text-[#A8A196]/40 mb-3" />
                <h3 className="text-base font-bold text-[#282521] dark:text-[#EDE8E1] mb-1">No courses created yet</h3>
                <p className="text-xs text-[#635E56] dark:text-[#A8A196] mb-6">Launch a course from studio or use the inline authoring tool.</p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="inline-flex items-center gap-2 bg-[#5B3E57] hover:bg-[#4A3247] dark:bg-[#D1A7CC] dark:hover:bg-[#C293BC] text-[#FFFEFA] dark:text-[#151413] px-5 py-2.5 rounded-xl font-medium text-xs transition"
                >
                  <Plus size={16} /> Open Course Creator Form
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCourses;
