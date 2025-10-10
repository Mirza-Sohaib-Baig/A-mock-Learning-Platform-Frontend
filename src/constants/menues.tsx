import { Menu } from "@/types/menues";
import {
  Book,
  Bookmark,
  ClipboardCheck,
  FileText,
  Home,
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
    name: "Assessments",
    icon: <ClipboardCheck className="size-4" />,
    path: "/admin/assessments",
  },
  {
    name: "Resources",
    icon: <Bookmark className="size-4" />,
    path: "/admin/resources",
  },

  // Report & Analytics removed - hidden for now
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
