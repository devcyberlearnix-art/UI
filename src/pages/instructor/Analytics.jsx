import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, DollarSign, GraduationCap, Loader2, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";

const Analytics = () => {
  const { user } = useAuth();
  const instructorId = user?.id || user?.userId;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dashboard, setDashboard] = useState({});
  const [earnings, setEarnings] = useState({});
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const load = async () => {
      if (!instructorId) {
        setLoading(false);
        setError("Instructor profile is not ready yet.");
        return;
      }
      setLoading(true);
      setError("");
      try {
        const [dashRes, earningsRes, coursesRes] = await Promise.allSettled([
          axiosInstance.get(`/api/v1/instructors/${instructorId}/dashboard`),
          axiosInstance.get(`/api/v1/instructors/${instructorId}/earnings`),
          axiosInstance.get(`/api/v1/instructors/${instructorId}/courses`),
        ]);

        const dash = dashRes.status === "fulfilled" ? (dashRes.value.data?.data || dashRes.value.data || {}) : {};
        const earn = earningsRes.status === "fulfilled" ? (earningsRes.value.data?.data || earningsRes.value.data || {}) : {};
        const listRaw = coursesRes.status === "fulfilled" ? (coursesRes.value.data?.data || coursesRes.value.data || []) : [];
        const list = Array.isArray(listRaw) ? listRaw : listRaw.courses || [];

        setDashboard(dash);
        setEarnings(earn);
        setCourses(list);
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Failed to load analytics");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [instructorId]);

  const stats = useMemo(
    () => [
      {
        label: "Total Courses",
        value: courses.length || dashboard.totalCourses || 0,
        icon: GraduationCap,
      },
      {
        label: "Total Students",
        value: dashboard.totalStudents || dashboard.students || 0,
        icon: Users,
      },
      {
        label: "Revenue",
        value: `$${Number(earnings.totalRevenue || earnings.total || 0).toLocaleString()}`,
        icon: DollarSign,
      },
      {
        label: "Avg Rating",
        value: Number(dashboard.averageRating || dashboard.avgRating || 0).toFixed(1),
        icon: BarChart3,
      },
    ],
    [courses.length, dashboard, earnings]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-72">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#5B3E57] dark:text-[#D1A7CC] mx-auto mb-3" />
          <p className="text-xs text-[#635E56] dark:text-[#A8A196] font-mono">Syncing studio telemetry...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="rounded-2xl border border-[#E3DCD3] dark:border-white/[0.06] bg-[#FFFEFA] dark:bg-[#1D1C1A] p-6 shadow-xs">
        <h1 className="text-2xl font-bold tracking-tight text-[#282521] dark:text-[#EDE8E1]">Instructor Performance Analytics</h1>
        <p className="text-xs text-[#635E56] dark:text-[#A8A196] font-mono mt-1">Live telemetry streams from curriculum enrollment registers and earnings ledgers.</p>
      </div>

      {error && <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-rose-400 text-xs font-mono">{error}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="rounded-2xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FFFEFA] dark:bg-[#1D1C1A] p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#635E56] dark:text-[#A8A196]">{stat.label}</p>
              <stat.icon className="w-4 h-4 text-[#5B3E57] dark:text-[#D1A7CC]" />
            </div>
            <p className="text-2xl font-bold tracking-tight text-[#282521] dark:text-[#EDE8E1] mt-2 font-mono">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FFFEFA] dark:bg-[#1D1C1A] p-6 shadow-xs">
        <h2 className="text-base font-bold text-[#282521] dark:text-[#EDE8E1] mb-4">Curriculum Enrollment Distribution</h2>
        {courses.length === 0 ? (
          <p className="text-xs text-[#635E56] dark:text-[#A8A196] font-mono">No active courses registered under this instructor identifier.</p>
        ) : (
          <div className="divide-y divide-[#E3DCD3]/50 dark:divide-white/[0.04]">
            {courses.slice(0, 8).map((course, idx) => (
              <div key={course.id || course.courseId || idx} className="flex items-center justify-between py-3 text-xs">
                <span className="font-medium text-[#282521] dark:text-[#EDE8E1]">{course.title || course.courseName || "Untitled course"}</span>
                <span className="text-[#635E56] dark:text-[#A8A196] font-mono">{course.students || course.enrolledStudents || 0} students enrolled</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Analytics;