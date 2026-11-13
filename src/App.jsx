// src/App.jsx
import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Import Primitives & Global Workspace Layout Components
import PageLoader from './components/common/PageLoader';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import { OrderProvider } from './context/OrderContext';
import { ExperienceProvider } from './core/experience';
import ScrollToTop from './components/ScrollToTop';
import ErrorBoundary from './components/ErrorBoundary';

// Lazy loading with graceful fallback
const withFallback = (importFn) =>
  lazy(() =>
    importFn().catch(() => ({
      default: () => (
        <div className="p-8 text-center text-[#635E56] dark:text-[#A8A196] bg-[#F5F2EC] dark:bg-[#151413] min-h-[400px] flex items-center justify-center font-mono text-xs">
          Module failed to hydrate. Refreshing network interface...
        </div>
      ),
    }))
  );

// Code-split Core Public & Onboarding Views
const LandingDashboard = withFallback(() => import('./pages/LandingDashboard'));
const Landing = withFallback(() => import('./pages/Landing'));
const Login = withFallback(() => import('./pages/Login'));
const Register = withFallback(() => import('./pages/Register'));
const ForgotPassword = withFallback(() => import('./pages/ForgotPassword'));
const ResetOtp = withFallback(() => import('./pages/ResetOtp'));
const OtpLogin = withFallback(() => import('./pages/OtpLogin'));
const OtpVerify = withFallback(() => import('./pages/OtpVerify'));
const AdminLogin = withFallback(() => import('./pages/admin/AdminLogin'));
const RegistrationSuccess = withFallback(() => import('./pages/admin/RegistrationSuccess'));
const Courses = withFallback(() => import('./pages/Courses'));
const CourseDetail = withFallback(() => import('./pages/CourseDetail'));
const ProfileWorkspace = withFallback(() => import('./pages/student/ProfileWorkspace'));
const ShoppingCartWorkspace = withFallback(() => import('./pages/student/ShoppingCartWorkspace'));
const Cart = withFallback(() => import('./pages/student/Cart'));
const Wishlist = withFallback(() => import('./pages/student/Wishlist'));
const CheckoutContainer = withFallback(() => import('./pages/student/CheckoutContainer'));
const Checkout = withFallback(() => import('./pages/student/Checkout'));
const ResilientCheckout = withFallback(() => import('./pages/student/ResilientCheckout'));
const Orders = withFallback(() => import('./pages/student/Orders'));
const StudentCourseDetail = withFallback(() => import('./pages/student/StudentCourseDetail'));
const TermsAndPolicies = withFallback(() => import('./pages/TermsAndPolicies'));

// Code-split Student & Classroom Workspaces
const ClassroomView = withFallback(() => import('./pages/student/ClassroomView'));
const QuizPage = withFallback(() => import('./pages/student/QuizPage'));
const CertificatePage = withFallback(() => import('./pages/student/CertificatePage'));
const LiveClassPage = withFallback(() => import('./pages/student/LiveClassPage'));
const LiveClassrooms = withFallback(() => import('./pages/student/LiveClassrooms'));
const ReviewPage = withFallback(() => import('./pages/student/ReviewPage'));
const NotificationPage = withFallback(() => import('./pages/student/NotificationPage'));
const StudentAssignments = withFallback(() => import('./pages/student/Assignments'));
const NotificationPreferences = withFallback(() => import('./pages/student/NotificationPreferences'));
const CertificateVerification = withFallback(() => import('./pages/student/CertificateVerification'));
const StudentDashboard = withFallback(() => import('./pages/student/StudentDashboard'));
const MyLearning = withFallback(() => import('./pages/student/MyLearning'));
const InstructorApplication = withFallback(() => import('./pages/student/InstructorApplication'));
const AiAssistantHub = withFallback(() => import('./pages/student/AiAssistantHub'));

// Code-split Parent Learning Observatory
const ParentDashboard = withFallback(() => import('./pages/parent/ParentDashboard'));

// Code-split Instructor Hub
const InstructorDashboard = withFallback(() => import('./pages/instructor/Dashboard'));
const CreateCourse = withFallback(() => import('./pages/instructor/CreateCourse'));
const InstructorCourses = withFallback(() => import('./pages/instructor/MyCourses'));
const InstructorAnalytics = withFallback(() => import('./pages/instructor/Analytics'));
const InstructorAssignments = withFallback(() => import('./pages/instructor/Assignments'));

// Code-split Admin Command Center
const AdminDashboard = withFallback(() => import('./pages/admin/Dashboard'));
const AdminCommandCenter = withFallback(() => import('./pages/admin/AdminCommandCenter'));
const ManageUsers = withFallback(() => import('./pages/admin/Users'));
const ManageCourses = withFallback(() => import('./pages/admin/Courses'));
const Instructors = withFallback(() => import('./pages/admin/Instructors'));
const AdminOrders = withFallback(() => import('./pages/admin/Orders'));
const Analytics = withFallback(() => import('./pages/admin/Analytics'));
const Certificates = withFallback(() => import('./pages/admin/Certificates'));
const Notifications = withFallback(() => import('./pages/admin/Notifications'));
const Moderation = withFallback(() => import('./pages/admin/Moderation'));
const Support = withFallback(() => import('./pages/admin/Support'));
const Settings = withFallback(() => import('./pages/admin/Settings'));
const Roles = withFallback(() => import('./pages/admin/Roles'));
const AIFeatures = withFallback(() => import('./pages/admin/AIFeatures'));
const Gamification = withFallback(() => import('./pages/admin/Gamification'));
const Payments = withFallback(() => import('./pages/admin/Payments'));
const Reviews = withFallback(() => import('./pages/admin/Reviews'));
const AdminProfile = withFallback(() => import('./pages/admin/Profile'));
const AdminManagement = withFallback(() => import('./pages/admin/AdminManagement'));
const AdminRegister = withFallback(() => import('./pages/admin/AdminRegister'));
const OrderDetails = withFallback(() => import('./pages/admin/OrderDetails'));
const Reports = withFallback(() => import('./pages/admin/Reports'));
const InstructorApplications = withFallback(() => import('./pages/admin/InstructorApplications'));
const BannerManagement = withFallback(() => import('./pages/admin/BannerManagement'));
const Coupons = withFallback(() => import('./pages/admin/Coupons'));
const SubDashboard = withFallback(() => import('./pages/admin/SubDashboard'));

// Code-split Website Management (CMS) pages
const WebsiteManagementHub = withFallback(() => import('./pages/admin/website-management/WebsiteManagementHub'));
const HeroEditor = withFallback(() => import('./pages/admin/website-management/HeroEditor'));
const NavigationEditor = withFallback(() => import('./pages/admin/website-management/NavigationEditor'));
const SectionManager = withFallback(() => import('./pages/admin/website-management/SectionManager'));
const FooterEditor = withFallback(() => import('./pages/admin/website-management/FooterEditor'));
const TestimonialEditor = withFallback(() => import('./pages/admin/website-management/TestimonialEditor'));
const StatisticsEditor = withFallback(() => import('./pages/admin/website-management/StatisticsEditor'));
const SiteSettingsEditor = withFallback(() => import('./pages/admin/website-management/SiteSettingsEditor'));
const SEOEditor = withFallback(() => import('./pages/admin/website-management/SEOEditor'));
const MediaLibrary = withFallback(() => import('./pages/admin/website-management/MediaLibrary'));
const RevisionHistory = withFallback(() => import('./pages/admin/website-management/RevisionHistory'));

import { useWebSocketNotifications } from './hooks/useWebSocketNotifications';

function WebSocketNotificationBridge() {
  useWebSocketNotifications();
  return null;
}

function ProfileRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const role = (user.role || '').toLowerCase();
  if (role.includes('admin')) return <Navigate to="/admin/profile" replace />;
  if (role === 'instructor') return <Navigate to="/instructor/profile" replace />;
  if (role === 'parent') return <Navigate to="/parent/dashboard" replace />;
  return <Navigate to="/student/profile" replace />;
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  // Derive target dashboard based on user role
  const getDashboardRedirect = () => {
    if (!user) return '/student/dashboard';
    const role = (user.role || '').toLowerCase();
    if (role.includes('admin')) return '/admin/dashboard';
    if (role === 'instructor') return '/instructor/dashboard';
    if (role === 'parent') return '/parent/dashboard';
    return '/student/dashboard';
  };

  return (
    <ErrorBoundary>
      <OrderProvider>
        <ExperienceProvider>
          <ScrollToTop />
          <WebSocketNotificationBridge />
          <Suspense fallback={<PageLoader />}>
            <Routes>
            {/* =========================================================================
                PUBLIC ENTRY LAYER: Open to all unauthenticated network scopes by default
                ========================================================================= */}
            <Route path="/" element={<LandingDashboard />} />
            <Route path="/legacy-landing" element={<Landing />} />

            {/* Public Authentication Channels */}
            <Route
              path="/login"
              element={!user ? <Login /> : <Navigate to={getDashboardRedirect()} replace />}
            />
            <Route
              path="/register"
              element={!user ? <Register /> : <Navigate to={getDashboardRedirect()} replace />}
            />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-otp" element={<ResetOtp />} />
            <Route path="/otp-login" element={<OtpLogin />} />
            <Route path="/otp-verify" element={<OtpVerify />} />
            <Route
              path="/admin/login"
              element={!user ? <AdminLogin /> : <Navigate to="/admin/dashboard" replace />}
            />
            <Route path="/admin/registration-success" element={<RegistrationSuccess />} />

            {/* Public Catalog & Verification Channels */}
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:courseId" element={<CourseDetail />} />
            <Route path="/cart" element={<ShoppingCartWorkspace />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/student/courses" element={<Courses />} />
            <Route path="/checkout" element={<CheckoutContainer />} />
            <Route path="/resilient-checkout" element={<ResilientCheckout />} />
            <Route path="/student/resilient-checkout" element={<ResilientCheckout />} />
            <Route path="/legacy-checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/certifications" element={<CertificateVerification />} />
            <Route path="/verify-certificate/:certificateId" element={<CertificateVerification />} />
            <Route path="/verify-certificate" element={<CertificateVerification />} />
            <Route path="/instructor/apply" element={<InstructorApplication />} />
            <Route path="/student/instructor-application" element={<InstructorApplication />} />
            <Route path="/my-learning" element={<Navigate to="/student/my-learning" replace />} />
            <Route path="/terms" element={<TermsAndPolicies initialTab="terms" />} />
            <Route path="/privacy" element={<TermsAndPolicies initialTab="privacy" />} />
            <Route path="/refund" element={<TermsAndPolicies initialTab="refund" />} />
            <Route path="/security" element={<TermsAndPolicies initialTab="security" />} />

            {/* =========================================================================
                AUTHENTICATED SECURE TIERS: Student Role Guard Network
                ========================================================================= */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/student/dashboard" element={<StudentDashboard />} />
              <Route path="/student/profile" element={<ProfileWorkspace />} />
              <Route path="/student/cart" element={<ShoppingCartWorkspace />} />
              <Route path="/student/my-learning" element={<MyLearning />} />
              <Route path="/student/wishlist" element={<Wishlist />} />
              <Route path="/student/orders" element={<Orders />} />
              <Route path="/student/live-classes" element={<LiveClassrooms />} />
              <Route path="/student/assignments" element={<StudentAssignments />} />
              <Route path="/student/courses/:courseId" element={<StudentCourseDetail />} />
              <Route path="/student/courses/:courseId/classroom" element={<ClassroomView />} />
              <Route path="/student/courses/:courseId/classroom/quiz/:quizId" element={<ClassroomView />} />
              <Route path="/classroom/:courseId" element={<ClassroomView />} />
              <Route path="/student/courses/:courseId/quiz/:quizId" element={<QuizPage />} />
              <Route path="/student/courses/:courseId/certificate" element={<CertificatePage />} />
              <Route path="/student/courses/:courseId/live-classes" element={<LiveClassrooms />} />
              <Route path="/student/courses/:courseId/reviews" element={<ReviewPage />} />
              <Route path="/student/courses/:courseId/assignments" element={<StudentAssignments />} />
              <Route path="/student/notifications" element={<NotificationPage />} />
              <Route path="/student/notification-preferences" element={<NotificationPreferences />} />
              <Route path="/student/ai-assistant" element={<AiAssistantHub />} />
              <Route path="/ai-hub" element={<Navigate to="/student/ai-assistant" replace />} />
            </Route>

            {/* =========================================================================
                AUTHENTICATED SECURE TIERS: Instructor Role Guard Network
                ========================================================================= */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['instructor']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
              <Route path="/instructor/create-course" element={<CreateCourse />} />
              <Route path="/instructor/edit-course/:courseId" element={<CreateCourse />} />
              <Route path="/instructor/courses/:courseId/edit" element={<CreateCourse />} />
              <Route path="/instructor/my-courses" element={<InstructorCourses />} />
              <Route path="/instructor/analytics" element={<InstructorAnalytics />} />
              <Route path="/instructor/courses/:courseId/assignments" element={<InstructorAssignments />} />
              <Route path="/instructor/profile" element={<ProfileWorkspace />} />
            </Route>

            {/* =========================================================================
                AUTHENTICATED SECURE TIERS: Parent Learning Observatory
                ========================================================================= */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['parent', 'admin', 'super_admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/parent/dashboard" element={<ParentDashboard />} />
              <Route path="/parent/observatory" element={<ParentDashboard />} />
            </Route>

            {/* =========================================================================
                AUTHENTICATED SECURE TIERS: Admin Command Center
                ========================================================================= */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['admin', 'super_admin', 'sub_admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/command-center" element={<AdminCommandCenter />} />
              <Route path="/admin/command-center/:tab" element={<AdminCommandCenter />} />
              <Route path="/admin/sub-dashboard" element={<SubDashboard />} />
              <Route path="/admin/users" element={<ManageUsers />} />
              <Route path="/admin/courses" element={<ManageCourses />} />
              <Route path="/admin/instructors" element={<Instructors />} />
              <Route path="/admin/instructor-applications" element={<InstructorApplications />} />
              <Route path="/admin/orders" element={<AdminOrders />} />
              <Route path="/admin/orders/:orderId" element={<OrderDetails />} />
              <Route path="/admin/payments" element={<Payments />} />
              <Route path="/admin/certificates" element={<Certificates />} />
              <Route path="/admin/analytics" element={<Analytics />} />
              <Route path="/admin/reports" element={<Reports />} />
              <Route path="/admin/reviews" element={<Reviews />} />
              <Route path="/admin/notifications" element={<Notifications />} />
              <Route path="/admin/banners" element={<BannerManagement />} />
              <Route path="/admin/coupons" element={<Coupons />} />
              <Route path="/admin/admins" element={<AdminManagement />} />
              <Route path="/admin/register" element={<AdminRegister />} />
              <Route path="/admin/moderation" element={<Moderation />} />
              <Route path="/admin/support" element={<Support />} />
              <Route path="/admin/cms" element={<WebsiteManagementHub />} />
              <Route path="/admin/settings" element={<Settings />} />
              <Route path="/admin/roles" element={<Roles />} />
              <Route path="/admin/ai-features" element={<AIFeatures />} />
              <Route path="/admin/gamification" element={<Gamification />} />
              <Route path="/admin/profile" element={<AdminProfile />} />
              {/* ── Website Management (CMS) Routes ── */}
              <Route path="/admin/website-management" element={<WebsiteManagementHub />} />
              <Route path="/admin/website-management/hero" element={<HeroEditor />} />
              <Route path="/admin/website-management/navigation" element={<NavigationEditor />} />
              <Route path="/admin/website-management/sections" element={<SectionManager />} />
              <Route path="/admin/website-management/footer" element={<FooterEditor />} />
              <Route path="/admin/website-management/testimonials" element={<TestimonialEditor />} />
              <Route path="/admin/website-management/statistics" element={<StatisticsEditor />} />
              <Route path="/admin/website-management/settings" element={<SiteSettingsEditor />} />
              <Route path="/admin/website-management/seo" element={<SEOEditor />} />
              <Route path="/admin/website-management/media" element={<MediaLibrary />} />
              <Route path="/admin/website-management/revisions" element={<RevisionHistory />} />
            </Route>

            {/* Unified Role-Aware Profile Route */}
            <Route path="/profile" element={<ProfileRedirect />} />

            {/* =========================================================================
                GLOBAL STRUCTURAL WILDCARD FALLBACK
                Safely redirect unauthenticated sessions to / and authenticated users to their specific dashboard
                ========================================================================= */}
            <Route path="*" element={<Navigate to={user ? getDashboardRedirect() : '/'} replace />} />
          </Routes>
        </Suspense>
        </ExperienceProvider>
      </OrderProvider>
    </ErrorBoundary>
  );
}