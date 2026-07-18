"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Search, LayoutDashboard, Users, Receipt, Settings, Key, Moon, Sun, ArrowRight, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { type View } from "@/components/layout/Sidebar";

// ── Types ────────────────────────────────────────────────────────────────────

interface Command {
  id: string;
  label: string;
  description?: string;
  icon: React.ElementType;
  group: string;
  action: () => void;
  kbd?: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (view: View) => void;
  onToggleTheme: () => void;
  isDark: boolean;
}

// ── Component ────────────────────────────────────────────────────────────────

export function CommandPalette({ open, onClose, onNavigate, onToggleTheme, isDark }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const commands: Command[] = [
    { id: "nav-overview", label: "Go to Overview", icon: LayoutDashboard, group: "Navigate", action: () => { onNavigate("overview"); onClose(); }, kbd: "G O" },
    { id: "nav-roles", label: "Go to Role Management", icon: Users, group: "Navigate", action: () => { onNavigate("roles"); onClose(); }, kbd: "G R" },
    { id: "nav-billing", label: "Go to Billing History", icon: Receipt, group: "Navigate", action: () => { onNavigate("billing"); onClose(); }, kbd: "G B" },
    { id: "nav-apikeys", label: "Go to API Keys", icon: Key, group: "Navigate", action: () => { onNavigate("apikeys"); onClose(); } },
    { id: "nav-settings", label: "Go to Settings", icon: Settings, group: "Navigate", action: () => { onNavigate("settings"); onClose(); }, kbd: "G S" },
    { id: "invite-user", label: "Invite a Team Member", description: "Send an invite link via email", icon: UserPlus, group: "Actions", action: () => { onNavigate("roles"); onClose(); } },
    { id: "toggle-theme", label: isDark ? "Switch to Light Mode" : "Switch to Dark Mode", icon: isDark ? Sun : Moon, group: "Preferences", action: () => { onToggleTheme(); onClose(); } },
  ];

  const filtered = query.trim()
    ? commands.filter(
        (c) =>
          c.label.toLowerCase().includes(query.toLowerCase()) ||
          c.description?.toLowerCase().includes(query.toLowerCase()) ||
          c.group.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  // Group filtered commands
  const groups = filtered.reduce<Record<string, Command[]>>((acc, cmd) => {
    if (!acc[cmd.group]) acc[cmd.group] = [];
    acc[cmd.group].push(cmd);
    return acc;
  }, {});

  const flat = Object.values(groups).flat();

  useEffect(() => {
    if (open) {
      setQuery("");
      setCursor(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  const handleKey = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(c + 1, flat.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
    if (e.key === "Enter") { e.preventDefault(); flat[cursor]?.action(); }
    if (e.key === "Escape") { onClose(); }
  }, [flat, cursor, onClose]);

  // Scroll cursor into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${cursor}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center pt-[15vh]"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/25 dark:bg-black/60 backdrop-blur-[2px]" />

      {/* Palette */}
      <div
        className="relative w-full max-w-[560px] mx-4 bg-white dark:bg-black border border-[#E5E5E5] dark:border-[#262626] flex flex-col max-h-[65vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKey}
        role="dialog"
        aria-label="Command palette"
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E5E5E5] dark:border-[#262626]">
          <Search size={15} strokeWidth={1.5} className="text-[#6B6B6B] dark:text-[#8A8A8A] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search commands…"
            className="flex-1 text-sm bg-transparent text-black dark:text-white placeholder:text-[#C0C0C0] dark:placeholder:text-[#404040] focus:outline-none"
          />
          <kbd className="text-[10px] font-mono text-[#C0C0C0] dark:text-[#404040] border border-[#E5E5E5] dark:border-[#262626] px-1.5 py-0.5">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="overflow-y-auto flex-1">
          {flat.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-[#6B6B6B] dark:text-[#8A8A8A]">
              No results for &ldquo;{query}&rdquo;
            </div>
          ) : (
            Object.entries(groups).map(([group, cmds]) => (
              <div key={group}>
                <div className="px-4 py-2 text-[10px] font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] border-b border-[#F0F0F0] dark:border-[#1A1A1A]">
                  {group}
                </div>
                {cmds.map((cmd) => {
                  const globalIdx = flat.indexOf(cmd);
                  const Icon = cmd.icon;
                  const active = globalIdx === cursor;
                  return (
                    <button
                      key={cmd.id}
                      data-idx={globalIdx}
                      onClick={cmd.action}
                      onMouseEnter={() => setCursor(globalIdx)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                        active
                          ? "bg-black dark:bg-white text-white dark:text-black"
                          : "text-black dark:text-white hover:bg-[#F5F5F5] dark:hover:bg-[#111111]"
                      )}
                    >
                      <Icon size={14} strokeWidth={active ? 2 : 1.5} className="shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{cmd.label}</p>
                        {cmd.description && (
                          <p className={cn("text-xs truncate mt-0.5", active ? "text-white/70 dark:text-black/60" : "text-[#6B6B6B] dark:text-[#8A8A8A]")}>
                            {cmd.description}
                          </p>
                        )}
                      </div>
                      {cmd.kbd && (
                        <kbd className={cn("text-[10px] font-mono shrink-0", active ? "text-white/60 dark:text-black/50" : "text-[#C0C0C0] dark:text-[#404040]")}>
                          {cmd.kbd}
                        </kbd>
                      )}
                      <ArrowRight size={11} strokeWidth={1.5} className="shrink-0 opacity-40" />
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 px-4 py-2.5 border-t border-[#E5E5E5] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#050505]">
          {[["↑↓", "Navigate"], ["↵", "Select"], ["ESC", "Close"]].map(([k, l]) => (
            <span key={k} className="flex items-center gap-1.5">
              <kbd className="text-[10px] font-mono text-[#6B6B6B] dark:text-[#8A8A8A] border border-[#E5E5E5] dark:border-[#262626] px-1.5 py-0.5">
                {k}
              </kbd>
              <span className="text-[10px] text-[#C0C0C0] dark:text-[#404040]">{l}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
