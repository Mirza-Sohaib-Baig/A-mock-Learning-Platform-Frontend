import { Home, Book, Bookmark, FileText, Users, User } from "lucide-react";
import { Menu } from "@/types/menues";

export const adminMenues: Menu[] = [
  {
    name: "Home",
    icon: <Home className="size-4" />,
    path: "/home",
  },
  {
    name: "Users",
    icon: <User className="size-4" />,
    path: "/users/manage",
    children: [
      {
        name: "Manage Users",
        path: "/users/manage",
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
