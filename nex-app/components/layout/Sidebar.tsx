"use client";

import {
  LayoutDashboard,
  Users,
  Receipt,
  Settings,
  Key,
  X,
  History,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export type View = "overview" | "roles" | "billing" | "apikeys" | "auditlog" | "settings";

interface SidebarProps {
  activeView: View;
  onNavigate: (view: View) => void;
  isOpen: boolean;
  onClose: () => void;
  onOpenPalette: () => void;
}

const navItems: { id: View; label: string; icon: React.ElementType; group?: string }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, group: "main" },
  { id: "roles", label: "Role Management", icon: Users, group: "main" },
  { id: "billing", label: "Billing History", icon: Receipt, group: "main" },
  { id: "apikeys", label: "API Keys", icon: Key, group: "developer" },
  { id: "auditlog", label: "Audit Log", icon: History, group: "developer" },
  { id: "settings", label: "Settings", icon: Settings, group: "settings" },
];

const groups: { id: string; label: string }[] = [
  { id: "main", label: "Workspace" },
  { id: "developer", label: "Developer" },
  { id: "settings", label: "Account" },
];

export function Sidebar({ activeView, onNavigate, isOpen, onClose, onOpenPalette }: SidebarProps) {
  const handleNav = (view: View) => { onNavigate(view); onClose(); };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/30 z-30 md:hidden" onClick={onClose} />
      )}

      <aside
        className={cn(
          "fixed top-0 left-0 h-full w-[240px] flex flex-col z-40",
          "bg-white dark:bg-black border-r border-[#E5E5E5] dark:border-[#262626]",
          "transition-transform duration-200 ease-in-out",
          "md:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo row */}
        <div className="flex items-center justify-between px-5 h-14 border-b border-[#E5E5E5] dark:border-[#262626] shrink-0">
          <span className="text-sm font-bold tracking-[0.3em] uppercase text-black dark:text-white select-none">
            NEX
          </span>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <button
              onClick={onClose}
              className="md:hidden flex items-center justify-center w-8 h-8 border border-[#E5E5E5] dark:border-[#262626] text-black dark:text-white hover:bg-[#F2F2F2] dark:hover:bg-[#111111] transition-colors"
              aria-label="Close sidebar"
            >
              <X size={13} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Command palette trigger */}
        <button
          onClick={onOpenPalette}
          className="mx-4 my-3 flex items-center gap-2 px-3 py-2 border border-[#E5E5E5] dark:border-[#262626] text-[#6B6B6B] dark:text-[#8A8A8A] hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white transition-colors group"
          aria-label="Open command palette"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <span className="text-xs flex-1 text-left">Search…</span>
          <kbd className="text-[10px] font-mono border border-[#E5E5E5] dark:border-[#262626] group-hover:border-black dark:group-hover:border-white px-1.5 py-0.5 transition-colors">⌘K</kbd>
        </button>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto pb-4">
          {groups.map((group) => {
            const items = navItems.filter((n) => n.group === group.id);
            return (
              <div key={group.id} className="mb-4">
                <p className="px-5 pb-1.5 pt-3 text-[10px] font-semibold uppercase tracking-widest text-[#C0C0C0] dark:text-[#404040]">
                  {group.label}
                </p>
                <ul className="space-y-0.5 px-3">
                  {items.map(({ id, label, icon: Icon }) => {
                    const isActive = activeView === id;
                    return (
                      <li key={id}>
                        <button
                          onClick={() => handleNav(id)}
                          id={`nav-${id}`}
                          className={cn(
                            "w-full flex items-center gap-3 py-2.5 text-sm font-medium text-left transition-colors",
                            isActive
                              ? "px-[10px] border-l-2 border-black dark:border-white text-black dark:text-white bg-[#F5F5F5] dark:bg-[#0F0F0F]"
                              : "px-3 text-[#6B6B6B] dark:text-[#8A8A8A] hover:text-black dark:hover:text-white hover:bg-[#F9F9F9] dark:hover:bg-[#0A0A0A]"
                          )}
                          aria-current={isActive ? "page" : undefined}
                        >
                          <Icon size={15} strokeWidth={isActive ? 2 : 1.5} className="shrink-0" />
                          <span className="flex-1">{label}</span>
                          {isActive && <ChevronRight size={11} strokeWidth={2} className="opacity-30" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="px-5 py-4 border-t border-[#E5E5E5] dark:border-[#262626] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black dark:bg-white flex items-center justify-center shrink-0">
              <span className="text-[10px] font-bold text-white dark:text-black tracking-wider">YO</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-black dark:text-white truncate">Your Organization</p>
              <p className="text-xs text-[#6B6B6B] dark:text-[#8A8A8A] truncate">Admin · Pro Tier</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
