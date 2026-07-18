"use client";

import { Menu } from "lucide-react";
import { type View } from "@/components/layout/Sidebar";

const viewLabels: Record<View, string> = {
  overview: "Overview",
  roles: "Role Management",
  billing: "Billing History",
  apikeys: "API Keys",
  auditlog: "Audit Log",
  settings: "Settings",
};

interface TopBarProps {
  activeView: View;
  onOpenSidebar: () => void;
}

export function TopBar({ activeView, onOpenSidebar }: TopBarProps) {
  return (
    <header className="md:hidden sticky top-0 z-20 flex items-center gap-4 px-4 h-14 bg-white dark:bg-black border-b border-[#E5E5E5] dark:border-[#262626]">
      <button
        onClick={onOpenSidebar}
        id="mobile-menu-button"
        className="flex items-center justify-center w-8 h-8 border border-[#E5E5E5] dark:border-[#262626] text-black dark:text-white hover:bg-[#F2F2F2] dark:hover:bg-[#111111] transition-colors"
        aria-label="Open navigation"
      >
        <Menu size={14} strokeWidth={1.5} />
      </button>
      <span className="text-sm font-semibold text-black dark:text-white">
        {viewLabels[activeView]}
      </span>
    </header>
  );
}
