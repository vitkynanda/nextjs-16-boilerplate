import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@radix-ui/react-separator";
import { SearchBar } from "../search-bar";
import { ModeToggle } from "../mode-toggle";
import {
  NavigationBreadcrumbs,
  CompactBreadcrumbs,
} from "../navigation-breadcrumbs";
import LanguageSwitcher from "../language-switcher";

const Header = () => {
  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b bg-background/80 backdrop-blur-md transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex flex-1 items-center justify-between gap-2">
        <div className="flex items-center gap-2 px-2 sm:px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          {/* Full breadcrumbs for desktop */}
          <NavigationBreadcrumbs className="hidden md:flex" maxItems={5} />
          {/* Compact breadcrumbs for mobile */}
          <CompactBreadcrumbs className="flex md:hidden" />
        </div>
        <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4">
          <SearchBar className="hidden sm:flex min-w-32 sm:min-w-52 h-9 rounded-full" />
          <ModeToggle />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
};

export default Header;
