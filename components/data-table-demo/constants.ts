import { CheckCircle2, Circle, Clock, XCircle } from "lucide-react";

export const statusOptions = [
  {
    value: "active",
    label: "Active",
    icon: CheckCircle2,
  },
  {
    value: "inactive",
    label: "Inactive",
    icon: XCircle,
  },
  {
    value: "pending",
    label: "Pending",
    icon: Clock,
  },
];

export const roleOptions = [
  {
    value: "Admin",
    label: "Admin",
    icon: Circle,
  },
  {
    value: "User",
    label: "User",
    icon: Circle,
  },
  {
    value: "Manager",
    label: "Manager",
    icon: Circle,
  },
  {
    value: "Developer",
    label: "Developer",
    icon: Circle,
  },
];
