import {
  LayoutDashboard,
  Settings,
  Users,
  Shield,
  Menu,
  FileText,
  Home,
  SquareTerminal,
  type LucideIcon,
} from "lucide-react";

export const iconMap: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  settings: Settings,
  users: Users,
  roles: Shield,
  menus: Menu,
  permissions: FileText,
  home: Home,
  terminal: SquareTerminal,
};

export function getIcon(name?: string): LucideIcon | undefined {
  if (!name) return undefined;
  return iconMap[name.toLowerCase()] || undefined;
}
