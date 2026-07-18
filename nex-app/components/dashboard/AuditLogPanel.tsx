"use client";

import { useState, useEffect, useCallback } from "react";
import { Clock, Filter, Trash2, History } from "lucide-react";
import { auditStore, type AuditEvent } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const ACTION_LABELS: Record<string, string> = {
  "role.changed": "Role changed",
  "member.invited": "Member invited",
  "member.removed": "Member removed",
  "member.status_changed": "Status updated",
  "member.bulk_removed": "Bulk removal",
  "apikey.created": "API key created",
  "apikey.revoked": "API key revoked",
  "settings.updated": "Settings saved",
};

const ACTION_GROUPS = [
  { label: "All", value: "all" },
  { label: "Members", value: "member" },
  { label: "Roles", value: "role" },
  { label: "API Keys", value: "apikey" },
  { label: "Settings", value: "settings" },
];

export function AuditLogPanel() {
  const { toast } = useToast();
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [filter, setFilter] = useState("all");

  const load = useCallback(() => setEvents(auditStore.get()), []);

  useEffect(() => { load(); }, [load]);

  const filtered = filter === "all" ? events : events.filter((e) => e.action.startsWith(filter));

  const handleClear = () => {
    auditStore.clear();
    load();
    toast("Audit log cleared", "info");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] mb-2">
            Developer
          </p>
          <h1 className="text-3xl font-bold text-black dark:text-white">Audit Log</h1>
        </div>
        {events.length > 0 && (
          <button
            onClick={handleClear}
            className="flex items-center gap-2 shrink-0 text-xs font-semibold uppercase tracking-wider text-[#6B6B6B] dark:text-[#8A8A8A] border border-[#E5E5E5] dark:border-[#262626] px-4 py-2.5 hover:text-black dark:hover:text-white hover:border-black dark:hover:border-white transition-colors"
          >
            <Trash2 size={11} strokeWidth={1.5} />
            Clear Log
          </button>
        )}
      </div>

      {/* Filter tabs */}
      {events.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Filter size={12} strokeWidth={1.5} className="text-[#C0C0C0] dark:text-[#404040]" />
          {ACTION_GROUPS.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={cn(
                "text-xs font-medium px-3 py-1.5 border transition-colors",
                filter === value
                  ? "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white"
                  : "text-[#6B6B6B] dark:text-[#8A8A8A] border-[#E5E5E5] dark:border-[#262626] hover:text-black dark:hover:text-white hover:border-black dark:hover:border-white"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Event list */}
      {events.length === 0 ? (
        <div className="border border-[#E5E5E5] dark:border-[#262626] flex flex-col items-center justify-center py-20 px-8 text-center">
          <History size={36} strokeWidth={1} className="text-[#C0C0C0] dark:text-[#404040] mb-5" />
          <p className="text-base font-semibold text-black dark:text-white mb-2">No activity recorded</p>
          <p className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A] max-w-xs leading-relaxed">
            Every action you take — inviting members, changing roles, creating API keys — will be logged here.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="border border-[#E5E5E5] dark:border-[#262626] py-12 text-center">
          <p className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A]">No events for this category.</p>
        </div>
      ) : (
        <div className="border border-[#E5E5E5] dark:border-[#262626]">
          {/* Table header */}
          <div className="grid grid-cols-[1fr_auto_auto] gap-4 px-5 py-3.5 border-b border-[#E5E5E5] dark:border-[#262626] bg-[#F9F9F9] dark:bg-[#0A0A0A]">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">Event</p>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">Actor</p>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">When</p>
          </div>
          <ul className="divide-y divide-[#F0F0F0] dark:divide-[#111111]">
            {filtered.map((event) => (
              <li
                key={event.id}
                className="grid grid-cols-[1fr_auto_auto] gap-4 px-5 py-4 hover:bg-[#FAFAFA] dark:hover:bg-[#050505] transition-colors items-start"
              >
                <div>
                  <p className="text-sm font-semibold text-black dark:text-white">
                    {ACTION_LABELS[event.action] ?? event.action}
                  </p>
                  {event.target && (
                    <p className="text-xs font-mono text-[#6B6B6B] dark:text-[#8A8A8A] mt-0.5">{event.target}</p>
                  )}
                  {event.meta && (
                    <p className="text-xs text-[#C0C0C0] dark:text-[#404040] mt-0.5">{event.meta}</p>
                  )}
                </div>
                <p className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A] whitespace-nowrap">{event.actor}</p>
                <div className="flex items-center gap-1.5 text-xs text-[#C0C0C0] dark:text-[#404040] whitespace-nowrap">
                  <Clock size={11} strokeWidth={1.5} />
                  {timeAgo(event.timestamp)}
                </div>
              </li>
            ))}
          </ul>
          <div className="px-5 py-3 border-t border-[#E5E5E5] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#0A0A0A]">
            <p className="text-xs text-[#C0C0C0] dark:text-[#404040]">
              Showing {filtered.length} event{filtered.length !== 1 ? "s" : ""}. Logs are stored locally for up to 200 entries.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
