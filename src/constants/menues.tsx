import { Menu } from "@/types/menues";
import {
  BarChart3,
  Book,
  Bookmark,
  CalendarCheck,
  ClipboardCheck,
  FileText,
  Files,
  FolderOpen,
  Home,
  MessageCircle,
  Shield,
  TrendingUp,
  Users,
} from "lucide-react";

export const instructorMenues: Menu[] = [
  {
    name: "Home",
    icon: <Home className="size-4" />,
    path: "/instructor",
  },
  {
    name: "Users",
    icon: <Users className="size-4" />,
    path: "",
    children: [
      {
        name: "Manage Students",
        path: "/instructor/users",
      },
      {
        name: "Student Progress",
        path: "/instructor/users/progress",
      },
    ],
  },
  {
    name: "Courses",
    icon: <Book className="size-4" />,
    path: "/instructor/courses",
  },
  {
    name: "Exams",
    icon: <FileText className="size-4" />,
    path: "/instructor/exams",
  },
  {
    name: "Assessments",
    icon: <ClipboardCheck className="size-4" />,
    path: "/instructor/assessments",
  },
  {
    name: "Resources",
    icon: <Bookmark className="size-4" />,
    path: "/instructor/resources",
  },
  {
    name: "RQ Resilience",
    icon: <Shield className="size-4" />,
    path: "/instructor/rq-resilience",
  },
  {
    name: "Reports & Analytics",
    icon: <BarChart3 className="size-4" />,
    path: "/instructor/reports",
  },
  {
    name: "Case Management",
    icon: <Files className="size-4" />,
    path: "/instructor/cases",
  },
];

export const adminMenues: Menu[] = [
  {
    name: "Home",
    icon: <Home className="size-4" />,
    path: "/admin",
  },
  {
    name: "Users",
    icon: <Users className="size-4" />,
    path: "",
    children: [
      {
        name: "Manage Users",
        path: "/admin/users",
      },
      {
        name: "Roles & Permissions",
        path: "/admin/users/roles-permissions",
      },
    ],
  },
  {
    name: "Courses",
    icon: <Book className="size-4" />,
    path: "/admin/courses",
  },
  {
    name: "Assessments",
    icon: <FileText className="size-4" />,
    path: "/admin/exams",
  },
  {
    name: "Resources",
    icon: <Bookmark className="size-4" />,
    path: "/admin/resources",
  },
  {
    name: "Events & Sessions",
    icon: <CalendarCheck className="size-4" />,
    path: "/admin/events",
  },
  {
    name: "RQ Resilience",
    icon: <Shield className="size-4" />,
    path: "/admin/rq-resilience",
  },
  {
    name: "Reports & Analytics",
    icon: <BarChart3 className="size-4" />,
    path: "/admin/reports",
  },
  {
    name: "Case Management",
    icon: <Files className="size-4" />,
    path: "/admin/cases",
  },
];

export const superadminMenues: Menu[] = [
  {
    name: "Home",
    icon: <Home className="size-4" />,
    path: "/admin",
  },
  {
    name: "Users",
    icon: <Users className="size-4" />,
    path: "",
    children: [
      {
        name: "Manage Users",
        path: "/admin/users",
      },
      {
        name: "Roles & Permissions",
        path: "/admin/users/roles-permissions",
      },
      {
        name: "Organizations",
        path: "/admin/organizations",
      },
    ],
  },
  {
    name: "Courses",
    icon: <Book className="size-4" />,
    path: "/admin/courses",
  },
  {
    name: "Assessments",
    icon: <FileText className="size-4" />,
    path: "/admin/exams",
  },
  {
    name: "Resources",
    icon: <Bookmark className="size-4" />,
    path: "/admin/resources",
  },
  {
    name: "RQ Resilience",
    icon: <Shield className="size-4" />,
    path: "/admin/rq-resilience",
  },
  {
    name: "Reports & Analytics",
    icon: <BarChart3 className="size-4" />,
    path: "/admin/reports",
  },
  {
    name: "Case Management",
    icon: <Files className="size-4" />,
    path: "/admin/cases",
  },
];

export const userMenues = [
  {
    name: "Home",
    icon: <Home className="size-4" />,
    path: "/home",
  },
  {
    name: "Courses",
    icon: <Book className="size-4" />,
    path: "/courses",
  },
  {
    name: "Resources",
    icon: <Bookmark className="size-4" />,
    path: "/resources",
  },
  {
    name: "Exams",
    icon: <FileText className="size-4" />,
    path: "/exams",
  },
];
