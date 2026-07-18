"use client";

import { useState, useEffect, useCallback } from "react";
import { Sidebar, type View } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { OverviewPanel } from "@/components/dashboard/OverviewPanel";
import { RoleTable } from "@/components/dashboard/RoleTable";
import { BillingTable } from "@/components/dashboard/BillingTable";
import { ApiKeysPanel } from "@/components/dashboard/ApiKeysPanel";
import { AuditLogPanel } from "@/components/dashboard/AuditLogPanel";
import { SettingsPanel } from "@/components/dashboard/SettingsPanel";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { ToastProvider } from "@/components/ui/Toast";

// ── Breadcrumb labels ─────────────────────────────────────────────────────────

const viewLabels: Record<View, string> = {
  overview: "Overview",
  roles: "Role Management",
  billing: "Billing History",
  apikeys: "API Keys",
  auditlog: "Audit Log",
  settings: "Settings",
};

const viewGroups: Record<View, string> = {
  overview: "Workspace",
  roles: "Workspace",
  billing: "Workspace",
  apikeys: "Developer",
  auditlog: "Developer",
  settings: "Account",
};

// ── Shell ─────────────────────────────────────────────────────────────────────

function DashboardShell() {
  const [activeView, setActiveView] = useState<View>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Sync dark state
  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  // ⌘K / Ctrl+K global shortcut
  const handleGlobalKey = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      setPaletteOpen((v) => !v);
    }
    // Dismiss sidebar on Escape (mobile)
    if (e.key === "Escape" && sidebarOpen) setSidebarOpen(false);
  }, [sidebarOpen]);

  useEffect(() => {
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [handleGlobalKey]);

  const toggleTheme = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("nex-theme", next ? "dark" : "light");
    setIsDark(next);
  };

  const panel = {
    overview: <OverviewPanel onNavigate={(v) => setActiveView(v as View)} />,
    roles: <RoleTable />,
    billing: <BillingTable />,
    apikeys: <ApiKeysPanel />,
    auditlog: <AuditLogPanel />,
    settings: <SettingsPanel />,
  }[activeView];

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Sidebar */}
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      {/* Main wrapper */}
      <div className="flex flex-col min-h-screen md:pl-[240px]">
        {/* Mobile top bar */}
        <TopBar activeView={activeView} onOpenSidebar={() => setSidebarOpen(true)} />

        {/* Desktop header */}
        <header className="hidden md:flex items-center justify-between px-10 h-14 border-b border-[#E5E5E5] dark:border-[#262626] bg-white dark:bg-black shrink-0">
          <nav className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">
            <span>Nex</span>
            <span className="text-[#D0D0D0] dark:text-[#303030]">/</span>
            <span className="text-[#6B6B6B] dark:text-[#8A8A8A]">{viewGroups[activeView]}</span>
            <span className="text-[#D0D0D0] dark:text-[#303030]">/</span>
            <span className="text-black dark:text-white font-semibold">{viewLabels[activeView]}</span>
          </nav>
          <div className="flex items-center gap-3">
            {/* Keyboard shortcut hint */}
            <button
              onClick={() => setPaletteOpen(true)}
              className="hidden lg:flex items-center gap-2 text-xs text-[#C0C0C0] dark:text-[#404040] border border-[#E5E5E5] dark:border-[#262626] px-3 py-1.5 hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white transition-colors"
              aria-label="Open command palette"
            >
              <span>Search &amp; commands</span>
              <kbd className="font-mono">⌘K</kbd>
            </button>
            <span className="text-xs font-mono text-[#6B6B6B] dark:text-[#8A8A8A] border border-[#E5E5E5] dark:border-[#262626] px-2.5 py-1">
              Pro Tier
            </span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 w-full">
          <div className="px-6 py-8 md:px-10 md:py-10 max-w-6xl">
            {panel}
          </div>
        </main>

        {/* Desktop footer */}
        <footer className="hidden md:flex items-center justify-between px-10 py-3.5 border-t border-[#E5E5E5] dark:border-[#262626]">
          <p className="text-[11px] text-[#C0C0C0] dark:text-[#404040]">
            Nex Portal · v1.0.0 · Built on Next.js 16
          </p>
          <p className="text-[11px] text-[#C0C0C0] dark:text-[#404040]">
            Press <kbd className="font-mono border border-[#E5E5E5] dark:border-[#262626] px-1.5 py-0.5 text-[10px]">⌘K</kbd> for commands
          </p>
        </footer>
      </div>

      {/* Command palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={setActiveView}
        onToggleTheme={toggleTheme}
        isDark={isDark}
      />
    </div>
  );
}

// ── Page export with ToastProvider ────────────────────────────────────────────

export default function DashboardPage() {
  return (
    <ToastProvider>
      <DashboardShell />
    </ToastProvider>
  );
}
