import {
  Activity,
  Brain,
  Briefcase,
  Home,
  Wallet,
  Droplets,
  CircleEllipsis,
} from "lucide-react";

export const CATEGORIES = [
  { id: "Body", icon: Activity, label: "Body" },
  { id: "Mind", icon: Brain, label: "Mind" },
  { id: "Work", icon: Briefcase, label: "Work" },
  { id: "Home", icon: Home, label: "Home" },
  { id: "Money", icon: Wallet, label: "Money" },
  { id: "Flow", icon: Droplets, label: "Flow" },
  { id: "Other", icon: CircleEllipsis, label: "Other" },
];

export const pinColors = {
  Critical: "text-red-500 fill-red-500",
  Medium: "text-orange-500 fill-orange-500",
  Low: "text-emerald-500 fill-emerald-500",
};

export const severityDescriptions = {
  Critical: "Blocks workflow entirely. Needs immediate fix.",
  Medium: "Significant friction but a workaround exists.",
  Low: "Minor annoyance or cosmetic issue.",
};

export const severityStyles = {
  Critical: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  Medium:
    "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400",
  Low: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400",
};
