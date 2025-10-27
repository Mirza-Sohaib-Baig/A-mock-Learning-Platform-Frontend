"use client";

import { 
  BarChart3, 
  Book, 
  CalendarCheck, 
  ClipboardCheck, 
  FolderOpen, 
  Home, 
  MessageCircle, 
  Settings, 
  TrendingUp, 
  Users 
} from "lucide-react";

/**
 * Icon mapping for dynamic menu system
 */
export const iconMap = {
  Home: Home,
  Users: Users,
  Book: Book,
  ClipboardCheck: ClipboardCheck,
  BarChart3: BarChart3,
  FolderOpen: FolderOpen,
  TrendingUp: TrendingUp,
  CalendarCheck: CalendarCheck,
  MessageCircle: MessageCircle,
  Settings: Settings,
} as const;

export type IconName = keyof typeof iconMap;

/**
 * Get icon component by name
 */
export function getIconComponent(iconName: string) {
  const IconComponent = iconMap[iconName as IconName];
  return IconComponent ? <IconComponent className="size-4" /> : null;
}
