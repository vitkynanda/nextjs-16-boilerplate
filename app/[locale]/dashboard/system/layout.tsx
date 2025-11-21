import { Metadata } from "next";

export const metadata: Metadata = {
  title: "System Management",
  description: "Manage users, roles, permissions, and menus",
};

export default function SystemLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="space-y-6">{children}</div>;
}
