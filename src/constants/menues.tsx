import { Menu } from "@/types/menues";
import {
  BarChart3,
  Book,
  Bookmark,
  CalendarCheck,
  ClipboardCheck,
  FileText,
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
    name: "Assessments",
    icon: <ClipboardCheck className="size-4" />,
    path: "/instructor/assessments",
  },
  {
    name: "RQ Resilience",
    icon: <BarChart3 className="size-4" />,
    path: "/instructor/rq-resilience",
  },
  {
    name: "Resources",
    icon: <FolderOpen className="size-4" />,
    path: "/instructor/resources",
  },
  {
    name: "Report & Analytics",
    icon: <TrendingUp className="size-4" />,
    path: "/instructor/analytics",
  },
  {
    name: "Event & Sessions",
    icon: <CalendarCheck className="size-4" />,
    path: "/instructor/sessions",
  },
  {
    name: "Chats",
    icon: <MessageCircle className="size-4" />,
    path: "/instructor/chats",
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
    name: "Exams",
    icon: <FileText className="size-4" />,
    path: "/admin/exams",
  },
  {
    name: "Assessments",
    icon: <ClipboardCheck className="size-4" />,
    path: "/admin/assessments",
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
    name: "Exams",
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
