// ── localStorage-backed persistence layer ─────────────────────────────────
// A lightweight store so data survives page refresh without a backend.

import { type Role, type UserStatus } from "@/data/mockData";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  joined: string;
  status: UserStatus;
  avatarInitials: string;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  created: string;
  lastUsed: string | null;
  scopes: string[];
}

export interface AuditEvent {
  id: string;
  action: string;
  actor: string;
  target?: string;
  timestamp: string;
  meta?: string;
}

export interface OrgSettings {
  orgName: string;
  orgSlug: string;
  contactEmail: string;
  timezone: string;
  notifyBilling: boolean;
  notifyTeam: boolean;
  notifySecurity: boolean;
  twoFactorRequired: boolean;
  sessionTimeoutHours: number;
}

// ── Storage keys ─────────────────────────────────────────────────────────────

const KEYS = {
  members: "nex:members",
  apiKeys: "nex:apikeys",
  auditLog: "nex:audit",
  settings: "nex:settings",
} as const;

// ── Helpers ──────────────────────────────────────────────────────────────────

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* noop */ }
}

// ── Default settings ─────────────────────────────────────────────────────────

export const defaultSettings: OrgSettings = {
  orgName: "",
  orgSlug: "",
  contactEmail: "",
  timezone: "UTC",
  notifyBilling: true,
  notifyTeam: true,
  notifySecurity: true,
  twoFactorRequired: false,
  sessionTimeoutHours: 24,
};

// ── Members store ─────────────────────────────────────────────────────────────

export const membersStore = {
  get: () => load<TeamMember[]>(KEYS.members, []),
  set: (members: TeamMember[]) => save(KEYS.members, members),
};

// ── API Keys store ────────────────────────────────────────────────────────────

export const apiKeysStore = {
  get: () => load<ApiKey[]>(KEYS.apiKeys, []),
  set: (keys: ApiKey[]) => save(KEYS.apiKeys, keys),
  generate: (name: string, scopes: string[]): { key: ApiKey; secret: string } => {
    const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const rand = (n: number) =>
      Array.from({ length: n }, () => charset[Math.floor(Math.random() * charset.length)]).join("");
    const prefix = "nex_live_" + rand(8);
    const secret = prefix + "_" + rand(32);
    const key: ApiKey = {
      id: `key_${Date.now()}`,
      name,
      prefix: prefix + "_…",
      created: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      lastUsed: null,
      scopes,
    };
    return { key, secret };
  },
};

// ── Audit log store ───────────────────────────────────────────────────────────

export const auditStore = {
  get: () => load<AuditEvent[]>(KEYS.auditLog, []),
  push: (event: Omit<AuditEvent, "id" | "timestamp">) => {
    const events = load<AuditEvent[]>(KEYS.auditLog, []);
    const newEvent: AuditEvent = {
      ...event,
      id: `evt_${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    const updated = [newEvent, ...events].slice(0, 200); // keep last 200
    save(KEYS.auditLog, updated);
    return newEvent;
  },
  clear: () => save(KEYS.auditLog, []),
};

// ── Settings store ────────────────────────────────────────────────────────────

export const settingsStore = {
  get: () => load<OrgSettings>(KEYS.settings, defaultSettings),
  set: (s: OrgSettings) => save(KEYS.settings, s),
};
