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
    <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex flex-1 items-center justify-between">
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          {/* Full breadcrumbs for desktop */}
          <NavigationBreadcrumbs
            // showHome
            className="hidden md:flex"
            maxItems={5}
          />
          {/* Compact breadcrumbs for mobile */}
          <CompactBreadcrumbs className="flex md:hidden" />
        </div>
        <div className="flex items-center gap-2 px-4">
          <SearchBar className="min-w-52 h-9 rounded-full" />
          <ModeToggle />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
};

export default Header;
