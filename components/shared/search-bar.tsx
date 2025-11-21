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
import { cn } from "@/lib/utils";
import { groupNavigationForSearch } from "@/lib/navigation-transformer";
import type {
  SearchItem as NavSearchItem,
  SearchGroup,
} from "@/lib/navigation-transformer";
import { useNavigation } from "@/hooks/use-navigation";
import { useTranslations } from "next-intl";

interface SearchBarProps {
  groups?: SearchGroup[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
}

export function SearchBar({
  className,
  groups: propGroups,
  placeholder = "Search...",
  searchPlaceholder = "Type a command or search...",
  emptyMessage = "No results found.",
}: SearchBarProps) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const t = useTranslations();
  const { navigation: dynamicNavigation } = useNavigation();

  const groups = React.useMemo(() => {
    if (propGroups) return propGroups;
    return groupNavigationForSearch(dynamicNavigation);
  }, [propGroups, dynamicNavigation]);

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

  const handleSelect = (item: NavSearchItem) => {
    setOpen(false);
    // Navigate to URL (search items dari navigation selalu punya URL)
    router.push(item.url);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={cn(
          "group flex h-8 w-full cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none ring-offset-background placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary",
          className
        )}
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">{placeholder}</span>
        <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder={searchPlaceholder} />
        <CommandList>
          <CommandEmpty>{emptyMessage}</CommandEmpty>
          {groups.map((group) => (
            <CommandGroup
              key={group.heading}
              heading={group.transKey ? t(group.transKey) : group.heading}
            >
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <CommandItem
                    key={item.id}
                    onSelect={() => handleSelect(item)}
                    className="cursor-pointer"
                  >
                    {Icon && <Icon className="mr-2 h-4 w-4" />}
                    <span>{item.transKey ? t(item.transKey) : item.label}</span>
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
