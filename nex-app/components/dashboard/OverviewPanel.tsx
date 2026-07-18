"use client";

import { useState, useEffect, useMemo } from "react";
import {
  ArrowUpRight, Calendar, CreditCard, Users, TrendingUp,
  Activity, CheckCircle2, Clock, Zap
} from "lucide-react";
import { membersStore } from "@/lib/store";
import { cn } from "@/lib/utils";

// ── Mini SVG usage chart ──────────────────────────────────────────────────────

function SparkLine({ data, width = 120, height = 32 }: { data: number[]; width?: number; height?: number }) {
  const max = Math.max(...data, 1);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - (v / max) * (height - 4) - 2;
    return `${x},${y}`;
  });
  const path = `M ${pts.join(" L ")}`;
  const fillPath = `M ${pts[0]} L ${pts.join(" L ")} L ${width},${height} L 0,${height} Z`;

  return (
    <div className="w-[80px] sm:w-[100px] xl:w-[120px] shrink-0">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible" aria-hidden>
        <path d={fillPath} className="fill-black/5 dark:fill-white/5" />
        <path d={path} className="fill-none stroke-black dark:stroke-white" vectorEffect="non-scaling-stroke" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        {/* Last point dot */}
        <circle
          cx={(data.length - 1) / (data.length - 1) * width}
          cy={height - (data[data.length - 1] / max) * (height - 4) - 2}
          r={2.5}
          className="fill-black dark:fill-white"
        />
      </svg>
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────

function StatCard({
  label, value, sub, trend, sparkData, icon: Icon, cta, onCta,
}: {
  label: string;
  value: string;
  sub?: string;
  trend?: { pct: number; positive: boolean };
  sparkData?: number[];
  icon: React.ElementType;
  cta?: string;
  onCta?: () => void;
}) {
  return (
    <div className="p-7 flex flex-col gap-0 group">
      <div className="flex items-start justify-between mb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">
          {label}
        </p>
        <Icon size={14} strokeWidth={1.5} className="text-[#C0C0C0] dark:text-[#404040]" />
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-4xl font-bold text-black dark:text-white leading-none mb-1.5 tabular-nums">
            {value}
          </p>
          {sub && <p className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A]">{sub}</p>}
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp
                size={11}
                strokeWidth={2}
                className={cn(trend.positive ? "text-black dark:text-white" : "text-[#6B6B6B] dark:text-[#8A8A8A] rotate-180")}
              />
              <span className="text-xs font-semibold text-black dark:text-white">
                {trend.pct > 0 ? "+" : ""}{trend.pct}%
              </span>
              <span className="text-xs text-[#6B6B6B] dark:text-[#8A8A8A]">vs last month</span>
            </div>
          )}
        </div>
        {sparkData && <SparkLine data={sparkData} />}
      </div>

      {cta && onCta && (
        <button
          onClick={onCta}
          className="mt-5 self-start flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-black dark:text-white border border-black dark:border-white px-3.5 py-2 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors opacity-0 group-hover:opacity-100"
        >
          {cta}
          <ArrowUpRight size={11} strokeWidth={2} />
        </button>
      )}
    </div>
  );
}

// ── Activity feed ─────────────────────────────────────────────────────────────

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

interface ActivityItem {
  id: string;
  icon: React.ElementType;
  text: string;
  time: string;
  type: "success" | "info" | "warning";
}

// ── Main component ─────────────────────────────────────────────────────────────

export function OverviewPanel({ onNavigate }: { onNavigate?: (v: "roles" | "billing" | "apikeys" | "settings") => void }) {
  const [memberCount, setMemberCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const members = membersStore.get();
    setMemberCount(members.length);
    setActiveCount(members.filter((m) => m.status === "Active").length);
  }, []);

  // Simulated sparkline data (would come from API in production)
  const apiCallData = [12, 19, 28, 22, 35, 41, 38, 52, 44, 61, 55, 72];
  const uptimeData = [99, 100, 100, 99, 100, 100, 99, 100, 100, 100, 100, 100];

  const recentActivity: ActivityItem[] = useMemo(() => [
    { id: "a1", icon: CheckCircle2, text: "Subscription renewed successfully", time: new Date(1780000000000 - 2 * 60 * 60 * 1000).toISOString(), type: "success" },
    { id: "a2", icon: Users, text: "Role Management accessed", time: new Date(1780000000000 - 5 * 60 * 60 * 1000).toISOString(), type: "info" },
    { id: "a3", icon: Zap, text: "API rate limit at 80% of quota", time: new Date(1780000000000 - 18 * 60 * 60 * 1000).toISOString(), type: "warning" },
    { id: "a4", icon: Clock, text: "Monthly invoice generated", time: new Date(1780000000000 - 3 * 24 * 60 * 60 * 1000).toISOString(), type: "info" },
    { id: "a5", icon: Activity, text: "System health check passed", time: new Date(1780000000000 - 7 * 24 * 60 * 60 * 1000).toISOString(), type: "success" },
  ], []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] mb-2">
            Dashboard
          </p>
          <h1 className="text-3xl font-bold text-black dark:text-white">Overview</h1>
        </div>
      </div>

      {/* Plan banner */}
      <div className="border border-black dark:border-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-7 py-5">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] mb-1">
              Active Plan
            </p>
            <p className="text-xl font-bold text-black dark:text-white">Pro Tier</p>
          </div>
          <div className="h-8 w-px bg-[#E5E5E5] dark:bg-[#262626]" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] mb-1">
              Monthly Cost
            </p>
            <p className="text-xl font-bold text-black dark:text-white font-mono">₹12,499</p>
          </div>
          <div className="h-8 w-px bg-[#E5E5E5] dark:bg-[#262626]" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] mb-1">
              Next Renewal
            </p>
            <p className="text-xl font-bold text-black dark:text-white flex items-center gap-2">
              <Calendar size={14} strokeWidth={1.5} />
              Aug 1, 2026
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate?.("billing")}
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-black dark:text-white border border-black dark:border-white px-4 py-2.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors shrink-0"
        >
          <CreditCard size={12} strokeWidth={2} />
          View Billing
        </button>
      </div>

      {/* Metric grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border border-[#E5E5E5] dark:border-[#262626] divide-y xl:divide-y-0 xl:divide-x divide-[#E5E5E5] dark:divide-[#262626]">
        <StatCard
          label="Team Members"
          value={mounted ? String(memberCount) : "—"}
          sub={mounted ? (memberCount > 0 ? `${activeCount} active` : "None invited yet") : "Loading…"}
          icon={Users}
          cta="Manage team"
          onCta={() => onNavigate?.("roles")}
        />
        <StatCard
          label="API Calls"
          value="—"
          sub="Connect API to track"
          sparkData={apiCallData}
          icon={Activity}
          cta="View API keys"
          onCta={() => onNavigate?.("apikeys")}
        />
        <StatCard
          label="Uptime"
          value="99.9%"
          sub="Last 90 days"
          sparkData={uptimeData}
          trend={{ pct: 0.1, positive: true }}
          icon={Zap}
        />
        <StatCard
          label="Seats"
          value={mounted ? `${memberCount}/20` : "—/20"}
          sub={mounted ? `${20 - memberCount} available` : "Loading…"}
          icon={Users}
          cta="Invite member"
          onCta={() => onNavigate?.("roles")}
        />
      </div>

      {/* Lower section: Activity + Plan features */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-0 border border-[#E5E5E5] dark:border-[#262626]">
        {/* Recent activity — 2/3 width */}
        <div className="xl:col-span-2 border-b xl:border-b-0 xl:border-r border-[#E5E5E5] dark:border-[#262626]">
          <div className="px-7 py-5 border-b border-[#E5E5E5] dark:border-[#262626] flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">
              Recent Activity
            </p>
            <span className="text-[10px] text-[#C0C0C0] dark:text-[#404040] uppercase tracking-wider">Last 7 days</span>
          </div>
          <ul className="divide-y divide-[#F0F0F0] dark:divide-[#111111]">
            {recentActivity.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id} className="flex items-start gap-4 px-7 py-4 hover:bg-[#FAFAFA] dark:hover:bg-[#050505] transition-colors">
                  <div className={cn(
                    "mt-0.5 w-6 h-6 border flex items-center justify-center shrink-0",
                    item.type === "success" && "border-black dark:border-white bg-black dark:bg-white",
                    item.type === "info" && "border-[#E5E5E5] dark:border-[#262626]",
                    item.type === "warning" && "border-black dark:border-white",
                  )}>
                    <Icon
                      size={11}
                      strokeWidth={2}
                      className={cn(
                        item.type === "success" && "text-white dark:text-black",
                        item.type === "info" && "text-[#6B6B6B] dark:text-[#8A8A8A]",
                        item.type === "warning" && "text-black dark:text-white",
                      )}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-black dark:text-white">{item.text}</p>
                  </div>
                  <span className="text-xs text-[#C0C0C0] dark:text-[#404040] shrink-0 whitespace-nowrap">
                    {timeAgo(item.time)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Plan features — 1/3 width */}
        <div>
          <div className="px-7 py-5 border-b border-[#E5E5E5] dark:border-[#262626]">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">
              Plan Features
            </p>
          </div>
          <ul className="divide-y divide-[#F0F0F0] dark:divide-[#111111]">
            {[
              { label: "API Calls", value: "Unlimited" },
              { label: "Data Retention", value: "24 months" },
              { label: "Integrations", value: "All" },
              { label: "Support", value: "Priority" },
              { label: "Custom Domains", value: "5" },
              { label: "Audit Log", value: "90 days" },
              { label: "SSO", value: "Included" },
            ].map(({ label, value }) => (
              <li key={label} className="flex items-center justify-between px-7 py-3.5 hover:bg-[#FAFAFA] dark:hover:bg-[#050505] transition-colors">
                <span className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A]">{label}</span>
                <span className="text-sm font-semibold text-black dark:text-white">{value}</span>
              </li>
            ))}
          </ul>
          <div className="px-7 py-5 border-t border-[#E5E5E5] dark:border-[#262626]">
            <button
              onClick={() => onNavigate?.("billing")}
              className="w-full flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-black dark:text-white border border-black dark:border-white px-4 py-2.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
            >
              Upgrade Plan
              <ArrowUpRight size={11} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
