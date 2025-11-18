"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { SidebarGroup, SidebarGroupContent } from "@/components/ui/sidebar";

export interface SidebarSearchItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onSelect?: () => void;
  url?: string;
}

export interface SidebarSearchGroup {
  heading: string;
  items: SidebarSearchItem[];
}

interface SidebarSearchProps {
  groups: SidebarSearchGroup[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
}

export function SidebarSearch({
  groups,
  placeholder = "Search...",
  searchPlaceholder = "Type a command or search...",
  emptyMessage = "No results found.",
}: SidebarSearchProps) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleSelect = (item: SidebarSearchItem) => {
    setOpen(false);
    if (item.onSelect) {
      item.onSelect();
    } else if (item.url) {
      router.push(item.url);
    }
  };

  return (
    <>
      <SidebarGroup className="py-0">
        <SidebarGroupContent className="relative">
          <label
            htmlFor="sidebar-search"
            className="group/label flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-sm text-sidebar-foreground outline-none ring-sidebar-ring transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground border"
            onClick={() => setOpen(true)}
          >
            <Search className="h-4 w-4" />
            <span className="flex-1 truncate text-left font-normal">
              {placeholder}
            </span>
            <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-sidebar-accent/50 px-1.5 font-mono text-[10px] font-medium opacity-100 group-data-[collapsible=icon]:hidden sm:flex">
              <span className="text-xs">⌘</span>K
            </kbd>
          </label>
        </SidebarGroupContent>
      </SidebarGroup>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder={searchPlaceholder} />
        <CommandList>
          <CommandEmpty>{emptyMessage}</CommandEmpty>
          {groups.map((group) => (
            <CommandGroup key={group.heading} heading={group.heading}>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <CommandItem
                    key={item.id}
                    onSelect={() => handleSelect(item)}
                    className="cursor-pointer"
                  >
                    {Icon && <Icon className="mr-2 h-4 w-4" />}
                    <span>{item.label}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
