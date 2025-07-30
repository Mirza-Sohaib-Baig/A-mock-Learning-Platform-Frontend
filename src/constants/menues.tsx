import {
  Home,
  Book,
  Bookmark,
  FileText,
  Users,
  User,
  BarChart3,
} from "lucide-react";
import { Menu } from "@/types/menues";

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
        path: "/users",
      },
      {
        name: "Roles & Permissions",
        path: "/users/roles-permissions",
      },
    ],
  },
  {
    name: "Courses",
    icon: <Book className="size-4" />,
    path: "/courses",
  },
  {
    name: "User Courses",
    icon: <Book className="size-4" />,
    path: "/usercourses",
  },
  {
    name: "Exams",
    icon: <FileText className="size-4" />,
    path: "/exams",
  },
  {
    name: "Resources",
    icon: <Bookmark className="size-4" />,
    path: "/resources",
  },
  {
    name: "Report & Analytics",
    icon: <BarChart3 className="size-4" />,
    path: "/analytics",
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
    name: "User Courses",
    icon: <Book className="size-4" />,
    path: "/usercourses",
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
