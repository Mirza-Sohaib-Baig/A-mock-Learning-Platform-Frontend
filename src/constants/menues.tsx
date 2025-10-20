import { Menu } from "@/types/menues";
import {
  BarChart3,
  Book,
  Bookmark,
  Building2,
  FileText,
  Home,
  Shield,
  Users,
} from "lucide-react";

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
    name: "B2B Control",
    icon: <Building2 className="size-4" />,
    path: "/admin/b2b-control",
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
