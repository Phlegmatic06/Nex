"use client";

import { useState, useEffect } from "react";
import { Save, AlertTriangle, Trash2, Shield, Bell, Globe } from "lucide-react";
import { settingsStore, auditStore, membersStore, apiKeysStore, type OrgSettings } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

type Tab = "general" | "security" | "notifications" | "danger";

const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "general", label: "General", icon: Globe },
  { id: "security", label: "Security", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "danger", label: "Danger Zone", icon: AlertTriangle },
];

// ── Toggle switch ────────────────────────────────────────────────────────────

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative w-10 h-5 border transition-colors shrink-0",
        checked ? "bg-black dark:bg-white border-black dark:border-white" : "bg-transparent border-[#E5E5E5] dark:border-[#262626]"
      )}
    >
      <span className={cn(
        "absolute top-0.5 w-4 h-4 transition-all",
        checked
          ? "left-[calc(100%-18px)] bg-white dark:bg-black"
          : "left-0.5 bg-[#C0C0C0] dark:bg-[#404040]"
      )} />
    </button>
  );
}

// ── Form field ────────────────────────────────────────────────────────────────

function Field({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 py-5 border-b border-[#F0F0F0] dark:border-[#111111] last:border-b-0">
      <div className="flex-1 min-w-0 max-w-xs">
        <p className="text-sm font-semibold text-black dark:text-white">{label}</p>
        {description && <p className="text-xs text-[#6B6B6B] dark:text-[#8A8A8A] mt-0.5 leading-relaxed">{description}</p>}
      </div>
      <div className="shrink-0 w-full sm:w-auto">{children}</div>
    </div>
  );
}

// ── Tabs ─────────────────────────────────────────────────────────────────────

export function SettingsPanel() {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("general");
  const [settings, setSettings] = useState<OrgSettings>(settingsStore.get());
  const [dirty, setDirty] = useState(false);

  useEffect(() => { setSettings(settingsStore.get()); }, []);

  const update = <K extends keyof OrgSettings>(key: K, value: OrgSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const save = () => {
    settingsStore.set(settings);
    auditStore.push({ action: "settings.updated", actor: "You" });
    setDirty(false);
    toast("Settings saved", "success");
  };

  const handleDangerClear = () => {
    membersStore.set([]);
    apiKeysStore.set([]);
    auditStore.clear();
    toast("All data cleared. Refresh to see changes.", "info");
  };

  const input = "w-full sm:w-72 border border-[#E5E5E5] dark:border-[#262626] bg-white dark:bg-black text-sm text-black dark:text-white placeholder:text-[#C0C0C0] dark:placeholder:text-[#404040] px-4 py-2.5 focus:outline-none focus:border-black dark:focus:border-white transition-colors";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] mb-2">Configuration</p>
          <h1 className="text-3xl font-bold text-black dark:text-white">Settings</h1>
        </div>
        {dirty && (
          <button
            onClick={save}
            className="flex items-center gap-2 shrink-0 text-xs font-semibold uppercase tracking-wider bg-black dark:bg-white text-white dark:text-black px-4 py-2.5 hover:bg-[#222] dark:hover:bg-[#E0E0E0] transition-colors"
          >
            <Save size={12} strokeWidth={2} />
            Save Changes
          </button>
        )}
      </div>

      {/* Tab nav */}
      <div className="border-b border-[#E5E5E5] dark:border-[#262626]">
        <div className="flex gap-0">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cn(
                "flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 -mb-px transition-colors",
                tab === id
                  ? "border-black dark:border-white text-black dark:text-white"
                  : "border-transparent text-[#6B6B6B] dark:text-[#8A8A8A] hover:text-black dark:hover:text-white"
              )}
            >
              <Icon size={13} strokeWidth={tab === id ? 2 : 1.5} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* General tab */}
      {tab === "general" && (
        <div className="border border-[#E5E5E5] dark:border-[#262626]">
          <div className="px-7 py-5 border-b border-[#E5E5E5] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#050505]">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">Organization</p>
          </div>
          <div className="px-7">
            <Field label="Organization Name" description="The name displayed across the portal and on invoices.">
              <input className={input} value={settings.orgName} onChange={(e) => update("orgName", e.target.value)} placeholder="Acme Corporation" />
            </Field>
            <Field label="URL Slug" description="Used in your portal URL: app.nex.io/your-slug">
              <div className="flex items-center border border-[#E5E5E5] dark:border-[#262626] focus-within:border-black dark:focus-within:border-white transition-colors w-full sm:w-72">
                <span className="px-3 py-2.5 text-sm text-[#6B6B6B] dark:text-[#8A8A8A] border-r border-[#E5E5E5] dark:border-[#262626] whitespace-nowrap bg-[#F5F5F5] dark:bg-[#0F0F0F]">nex.io/</span>
                <input className="flex-1 bg-transparent text-sm text-black dark:text-white px-3 py-2.5 focus:outline-none placeholder:text-[#C0C0C0] dark:placeholder:text-[#404040]" value={settings.orgSlug} onChange={(e) => update("orgSlug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} placeholder="acme" />
              </div>
            </Field>
            <Field label="Billing Contact Email" description="Invoices and billing alerts are sent here.">
              <input className={input} type="email" value={settings.contactEmail} onChange={(e) => update("contactEmail", e.target.value)} placeholder="billing@company.com" />
            </Field>
            <Field label="Timezone" description="Used for reports and scheduled notifications.">
              <select value={settings.timezone} onChange={(e) => update("timezone", e.target.value)} className={cn(input, "cursor-pointer appearance-none")}>
                {["UTC", "America/New_York", "America/Los_Angeles", "America/Chicago", "Europe/London", "Europe/Paris", "Europe/Berlin", "Asia/Kolkata", "Asia/Tokyo", "Asia/Singapore", "Australia/Sydney"].map((tz) => (
                  <option key={tz} value={tz} className="bg-white dark:bg-black">{tz}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="px-7 py-4 border-t border-[#E5E5E5] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#050505] flex items-center justify-between">
            <p className="text-xs text-[#6B6B6B] dark:text-[#8A8A8A]">Changes are saved immediately after clicking Save.</p>
            <button onClick={save} className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-black dark:bg-white text-white dark:text-black px-4 py-2.5 hover:bg-[#222] dark:hover:bg-[#E0E0E0] transition-colors">
              <Save size={12} strokeWidth={2} /> Save
            </button>
          </div>
        </div>
      )}

      {/* Security tab */}
      {tab === "security" && (
        <div className="border border-[#E5E5E5] dark:border-[#262626]">
          <div className="px-7 py-5 border-b border-[#E5E5E5] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#050505]">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">Security Policy</p>
          </div>
          <div className="px-7">
            <Field label="Two-Factor Authentication" description="Require all team members to enable 2FA on their accounts.">
              <Toggle checked={settings.twoFactorRequired} onChange={(v) => update("twoFactorRequired", v)} />
            </Field>
            <Field label="Session Timeout" description="Automatically sign out inactive sessions.">
              <select value={settings.sessionTimeoutHours} onChange={(e) => update("sessionTimeoutHours", Number(e.target.value))} className={cn(input, "cursor-pointer appearance-none")}>
                {[1, 4, 8, 24, 48, 168].map((h) => (
                  <option key={h} value={h} className="bg-white dark:bg-black">{h < 24 ? `${h} hour${h > 1 ? "s" : ""}` : `${h / 24} day${h / 24 > 1 ? "s" : ""}`}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="px-7 py-4 border-t border-[#E5E5E5] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#050505] flex justify-end">
            <button onClick={save} className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-black dark:bg-white text-white dark:text-black px-4 py-2.5 hover:bg-[#222] dark:hover:bg-[#E0E0E0] transition-colors">
              <Save size={12} strokeWidth={2} /> Save
            </button>
          </div>
        </div>
      )}

      {/* Notifications tab */}
      {tab === "notifications" && (
        <div className="border border-[#E5E5E5] dark:border-[#262626]">
          <div className="px-7 py-5 border-b border-[#E5E5E5] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#050505]">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">Email Notifications</p>
          </div>
          <div className="px-7">
            <Field label="Billing Alerts" description="Payment confirmations, failed charges, and upcoming renewals.">
              <Toggle checked={settings.notifyBilling} onChange={(v) => update("notifyBilling", v)} />
            </Field>
            <Field label="Team Activity" description="When members are invited, roles change, or access is revoked.">
              <Toggle checked={settings.notifyTeam} onChange={(v) => update("notifyTeam", v)} />
            </Field>
            <Field label="Security Alerts" description="New logins, API key creation, and suspicious activity.">
              <Toggle checked={settings.notifySecurity} onChange={(v) => update("notifySecurity", v)} />
            </Field>
          </div>
          <div className="px-7 py-4 border-t border-[#E5E5E5] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#050505] flex justify-end">
            <button onClick={save} className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-black dark:bg-white text-white dark:text-black px-4 py-2.5 hover:bg-[#222] dark:hover:bg-[#E0E0E0] transition-colors">
              <Save size={12} strokeWidth={2} /> Save
            </button>
          </div>
        </div>
      )}

      {/* Danger zone */}
      {tab === "danger" && (
        <div className="border border-black dark:border-white">
          <div className="px-7 py-5 border-b border-black dark:border-white flex items-center gap-2 bg-black dark:bg-white">
            <AlertTriangle size={14} strokeWidth={2} className="text-white dark:text-black" />
            <p className="text-xs font-semibold uppercase tracking-widest text-white dark:text-black">Danger Zone</p>
          </div>
          <div className="px-7 py-5 space-y-0 divide-y divide-[#F0F0F0] dark:divide-[#111111]">
            {[
              {
                label: "Clear All Portal Data",
                description: "Removes all team members, API keys, and the audit log from local storage. This action cannot be undone.",
                action: handleDangerClear,
                buttonLabel: "Clear Data",
              },
            ].map(({ label, description, action, buttonLabel }) => (
              <div key={label} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-5">
                <div>
                  <p className="text-sm font-semibold text-black dark:text-white">{label}</p>
                  <p className="text-xs text-[#6B6B6B] dark:text-[#8A8A8A] mt-0.5 max-w-sm leading-relaxed">{description}</p>
                </div>
                <button
                  onClick={action}
                  className="shrink-0 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-black dark:text-white border border-black dark:border-white px-4 py-2.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                >
                  <Trash2 size={11} strokeWidth={2} />
                  {buttonLabel}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
