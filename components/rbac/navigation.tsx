"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMenus, type MenuItem as MenuItemType } from "@/hooks/use-rbac";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface NavigationProps {
  className?: string;
  orientation?: "vertical" | "horizontal";
}

export function Navigation({
  className,
  orientation = "vertical",
}: NavigationProps) {
  const { menus, isLoading } = useMenus();
  const pathname = usePathname();

  if (isLoading) {
    return (
      <nav className={cn("space-y-2", className)}>
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </nav>
    );
  }

  return (
    <nav
      className={cn(
        orientation === "vertical" ? "space-y-1" : "flex gap-2",
        className
      )}
    >
      {menus.map((menu) => (
        <MenuItem key={menu.id} item={menu} pathname={pathname} />
      ))}
    </nav>
  );
}

function MenuItem({
  item,
  pathname,
}: {
  item: MenuItemType;
  pathname: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = item.children && item.children.length > 0;
  const isActive = pathname === item.path;

  const handleClick = () => {
    if (hasChildren) {
      setIsOpen(!isOpen);
    }
  };

  return (
    <div>
      {item.path ? (
        <Link
          href={item.path}
          target={item.isExternal ? "_blank" : undefined}
          rel={item.isExternal ? "noopener noreferrer" : undefined}
          className={cn(
            "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            "hover:bg-accent hover:text-accent-foreground",
            isActive && "bg-accent text-accent-foreground"
          )}
          onClick={hasChildren ? handleClick : undefined}
        >
          {item.icon && <span className="text-lg">{item.icon}</span>}
          <span className="flex-1">{item.displayName}</span>
          {hasChildren && (
            <span className="ml-auto">
              {isOpen ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </span>
          )}
        </Link>
      ) : (
        <button
          onClick={handleClick}
          className={cn(
            "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            "hover:bg-accent hover:text-accent-foreground"
          )}
        >
          {item.icon && <span className="text-lg">{item.icon}</span>}
          <span className="flex-1">{item.displayName}</span>
          {hasChildren && (
            <span className="ml-auto">
              {isOpen ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </span>
          )}
        </button>
      )}

      {hasChildren && isOpen && (
        <div className="ml-4 mt-1 space-y-1 border-l pl-2">
          {item.children!.map((child) => (
            <MenuItem key={child.id} item={child} pathname={pathname} />
          ))}
        </div>
      )}
    </div>
  );
}
