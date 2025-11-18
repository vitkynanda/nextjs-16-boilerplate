import Header from "@/components/shared/dashboard/header";
import { AppSidebar } from "@/components/shared/sidebar/app-sidebar";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import React from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Header />
        <div className="p-5">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
