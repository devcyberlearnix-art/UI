import {
  LayoutDashboard,
  Users,
  BookOpen,
  UserCog,
  ShoppingCart,
  CreditCard,
  Award,
  BarChart3,
  FileText,
  Star,
  Bell,
  Shield,
  HelpCircle,
  Globe,
  Settings,
  Trophy,
  User,
  UserCheck,
  GraduationCap,
  Heart,
  Compass,
  Target,
  Map,
  LogOut,
  Layout,
  Navigation,
  AlignJustify,
  MessageSquare,
  TrendingUp,
  Image,
  Sliders,
  Search,
  History,
} from "lucide-react";

const adminGroups = [
  {
    section: "Main",
    items: [{ path: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" }],
  },
  {
    section: "Management",
    items: [
      { path: "/admin/users", icon: Users, label: "Users" },
      { path: "/admin/courses", icon: BookOpen, label: "Courses" },
      { path: "/admin/instructors", icon: UserCog, label: "Instructors" },
      { path: "/admin/instructor-applications", icon: UserCheck, label: "Applications" },
      { path: "/admin/admins", icon: Shield, label: "Admin Management" },
    ],
  },
  {
    section: "Commerce",
    items: [
      { path: "/admin/orders", icon: ShoppingCart, label: "Orders" },
      { path: "/admin/payments", icon: CreditCard, label: "Payments" },
      { path: "/admin/certificates", icon: Award, label: "Certificates" },
      { path: "/admin/reviews", icon: Star, label: "Reviews" },
    ],
  },
  {
    section: "Insights",
    items: [
      { path: "/admin/analytics", icon: BarChart3, label: "Analytics" },
      { path: "/admin/reports", icon: FileText, label: "Reports" },
      { path: "/admin/notifications", icon: Bell, label: "Notifications" },
    ],
  },
  {
    section: "System",
    items: [
      { path: "/admin/roles", icon: Shield, label: "Roles & Permissions" },
      { path: "/admin/moderation", icon: FileText, label: "Moderation" },
      { path: "/admin/support", icon: HelpCircle, label: "Support" },
      { path: "/admin/settings", icon: Settings, label: "Settings" },
      { path: "/admin/ai-features", icon: Star, label: "AI Features" },
      { path: "/admin/gamification", icon: Trophy, label: "Gamification" },
      { path: "/admin/profile", icon: User, label: "Profile" },
    ],
  },
  {
    section: "Website Management",
    items: [
      { path: "/admin/website-management", icon: Globe, label: "CMS Overview" },
      { path: "/admin/website-management/hero", icon: Layout, label: "Hero Section" },
      { path: "/admin/website-management/navigation", icon: Navigation, label: "Navigation" },
      { path: "/admin/website-management/sections", icon: AlignJustify, label: "Page Sections" },
      { path: "/admin/banners", icon: Image, label: "Banners & Media" },
      { path: "/admin/website-management/testimonials", icon: MessageSquare, label: "Testimonials" },
      { path: "/admin/website-management/statistics", icon: TrendingUp, label: "Statistics" },
      { path: "/admin/website-management/footer", icon: AlignJustify, label: "Footer" },
      { path: "/admin/website-management/settings", icon: Sliders, label: "Site Settings" },
      { path: "/admin/website-management/seo", icon: Search, label: "SEO" },
      { path: "/admin/website-management/revisions", icon: History, label: "Revisions" },
    ],
  },
];

const instructorGroups = [
  {
    section: "Instructor",
    items: [
      { path: "/instructor/dashboard", icon: LayoutDashboard, label: "Dashboard" },
      { path: "/instructor/create-course", icon: BookOpen, label: "Create Course" },
      { path: "/instructor/my-courses", icon: GraduationCap, label: "My Courses" },
      { path: "/instructor/analytics", icon: BarChart3, label: "Analytics" },
      { path: "/profile", icon: User, label: "My Profile" },
    ],
  },
];

const studentGroups = [
  {
    section: "LEARN & GROW",
    items: [
      { path: "/student/dashboard", icon: LayoutDashboard, label: "Overview" },
      { path: "/student/courses", icon: Compass, label: "Explore Courses" },
      { path: "/student/my-learning", icon: BookOpen, label: "My Learning" },
      { path: "/student/wishlist", icon: Heart, label: "Wishlist" },
      { path: "/cart", icon: ShoppingCart, label: "Cart" },
      { path: "/student/orders", icon: Award, label: "Certificates" },
    ],
  },
  {
    section: "ACCOUNT",
    items: [
      { path: "/profile", icon: User, label: "Profile" },
      { path: "/student/notifications", icon: Bell, label: "Notifications" },
      { path: "/student/notification-preferences", icon: Settings, label: "Notification Settings" },
      { path: "/student/dashboard", icon: HelpCircle, label: "Help & Support" },
    ],
  },
];

export const sidebarByRole = {
  admin: adminGroups,
  super_admin: adminGroups,
  sub_admin: adminGroups,
  instructor: instructorGroups,
  student: studentGroups,
};

export const tabsByRole = {
  admin: [
    {
      label: "Dashboard",
      match: ["/admin/dashboard", "/admin/sub-dashboard"],
      defaultPath: "/admin/dashboard",
      subtabs: [
        { label: "Overview", path: "/admin/dashboard" },
        { label: "Sub Dashboard", path: "/admin/sub-dashboard" },
      ],
    },
    {
      label: "Management",
      match: ["/admin/users", "/admin/courses", "/admin/instructors", "/admin/instructor-applications", "/admin/admins"],
      defaultPath: "/admin/users",
      subtabs: [
        { label: "Users", path: "/admin/users" },
        { label: "Courses", path: "/admin/courses" },
        { label: "Instructors", path: "/admin/instructors" },
        { label: "Applications", path: "/admin/instructor-applications" },
        { label: "Admins", path: "/admin/admins" },
      ],
    },
    {
      label: "Commerce",
      match: ["/admin/orders", "/admin/payments", "/admin/certificates", "/admin/reviews"],
      defaultPath: "/admin/orders",
      subtabs: [
        { label: "Orders", path: "/admin/orders" },
        { label: "Payments", path: "/admin/payments" },
        { label: "Certificates", path: "/admin/certificates" },
        { label: "Reviews", path: "/admin/reviews" },
      ],
    },
    {
      label: "Insights",
      match: ["/admin/analytics", "/admin/reports", "/admin/notifications"],
      defaultPath: "/admin/analytics",
      subtabs: [
        { label: "Analytics", path: "/admin/analytics" },
        { label: "Reports", path: "/admin/reports" },
        { label: "Notifications", path: "/admin/notifications" },
      ],
    },
    {
      label: "System",
      match: ["/admin/roles", "/admin/moderation", "/admin/support", "/admin/cms", "/admin/settings", "/admin/ai-features", "/admin/gamification", "/admin/profile"],
      defaultPath: "/admin/settings",
      subtabs: [
        { label: "Settings", path: "/admin/settings" },
        { label: "Roles", path: "/admin/roles" },
        { label: "Moderation", path: "/admin/moderation" },
        { label: "Support", path: "/admin/support" },
        { label: "AI", path: "/admin/ai-features" },
        { label: "Gamification", path: "/admin/gamification" },
        { label: "Profile", path: "/admin/profile" },
      ],
    },
    {
      label: "Website",
      match: ["/admin/website-management", "/admin/banners"],
      defaultPath: "/admin/website-management",
      subtabs: [
        { label: "Overview", path: "/admin/website-management" },
        { label: "Hero", path: "/admin/website-management/hero" },
        { label: "Navigation", path: "/admin/website-management/navigation" },
        { label: "Sections", path: "/admin/website-management/sections" },
        { label: "Banners", path: "/admin/banners" },
        { label: "Testimonials", path: "/admin/website-management/testimonials" },
        { label: "Statistics", path: "/admin/website-management/statistics" },
        { label: "Footer", path: "/admin/website-management/footer" },
        { label: "Settings", path: "/admin/website-management/settings" },
        { label: "SEO", path: "/admin/website-management/seo" },
        { label: "Revisions", path: "/admin/website-management/revisions" },
      ],
    },
  ],
  instructor: [
    {
      label: "Workspace",
      match: ["/instructor/dashboard", "/instructor/create-course", "/instructor/my-courses", "/instructor/analytics", "/profile"],
      defaultPath: "/instructor/dashboard",
      subtabs: [
        { label: "Dashboard", path: "/instructor/dashboard" },
        { label: "Create", path: "/instructor/create-course" },
        { label: "My Courses", path: "/instructor/my-courses" },
        { label: "Analytics", path: "/instructor/analytics" },
        { label: "Profile", path: "/profile" },
      ],
    },
  ],
  student: [],
};

export const normalizeRole = (roleValue = "") => {
  const role = String(roleValue || "").trim().toLowerCase();
  if (!role) return "student";
  if (role.includes("super") || role.includes("main") || role.includes("admin")) return "admin";
  if (role.includes("subadmin") || role.includes("sub-admin") || role.includes("sub_admin") || role.includes("sub admin")) return "subadmin";
  if (role.includes("student")) return "student";
  if (role.includes("instructor")) return "instructor";
  return role;
};

export const getDashboardRole = (pathname, userRole) => {
  const normalizedRole = normalizeRole(userRole);

  if (pathname.startsWith("/admin")) {
    if (normalizedRole === "admin" || normalizedRole === "subadmin") return normalizedRole;
    return "admin";
  }
  if (pathname.startsWith("/instructor")) return "instructor";
  if (pathname.startsWith("/student") || pathname === "/cart" || pathname === "/checkout") return "student";
  return normalizedRole;
};
