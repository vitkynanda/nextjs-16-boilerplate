"use client";

import { usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { useLocale } from "next-intl";

const FlagUS = () => (
  <svg
    className="h-4 w-6 rounded-sm"
    viewBox="0 0 24 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="24" height="16" fill="#B22234" />
    <path
      d="M0 0h24v1.23H0V0zm0 2.46h24v1.23H0V2.46zm0 2.46h24v1.23H0V4.92zm0 2.46h24v1.23H0V7.38zm0 2.47h24v1.23H0V9.85zm0 2.46h24v1.23H0v-1.23zm0 2.46h24V16H0v-1.23z"
      fill="white"
    />
    <rect width="9.6" height="7.38" fill="#3C3B6E" />
  </svg>
);

const FlagID = () => (
  <svg
    className="h-4 w-6 rounded-sm"
    viewBox="0 0 24 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="24" height="8" fill="#FF0000" />
    <rect y="8" width="24" height="8" fill="white" />
  </svg>
);
const LanguageSwitcher = () => {
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = useLocale();

  const changeLanguage = (newLanguage: string) => {
    if (newLanguage === currentLocale) return;

    document.cookie = `NEXT_LOCALE=${newLanguage}; path=/; max-age=31536000`;

    router.push(pathname, { locale: newLanguage });
    router.refresh();
  };

  const languageLabels = {
    en: "English",
    id: "Indonesia",
  };
  const languageFlags = {
    en: <FlagUS />,
    id: <FlagID />,
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          {languageFlags[currentLocale as keyof typeof languageFlags]}
          {languageLabels[currentLocale as keyof typeof languageLabels]}
          <ChevronDown className="ml-1 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => changeLanguage("en")}
          disabled={currentLocale === "en"}
        >
          {languageFlags["en"]}
          English
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => changeLanguage("id")}
          disabled={currentLocale === "id"}
        >
          {languageFlags["id"]}
          Indonesia
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageSwitcher;
