"use client";

import { useState, useEffect } from "react";
import { Key, Plus, Copy, Trash2, Eye, EyeOff, AlertTriangle, Check, ShieldCheck } from "lucide-react";
import { apiKeysStore, auditStore, type ApiKey } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const ALL_SCOPES = ["read:users", "write:users", "read:billing", "write:billing", "read:settings", "admin"];

function timeAgo(iso: string | null) {
  if (!iso) return "Never";
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// ── New key banner (shown once after creation) ─────────────────────────────

function SecretBanner({ secret, onDismiss }: { secret: string; onDismiss: () => void }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(secret).then(() => {
      setCopied(true);
      toast("API key copied to clipboard", "success");
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="border border-black dark:border-white bg-[#F9F9F9] dark:bg-[#0A0A0A] p-5">
      <div className="flex items-start gap-3 mb-4">
        <ShieldCheck size={16} strokeWidth={1.5} className="text-black dark:text-white shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-black dark:text-white mb-0.5">Save your API key — it won&apos;t be shown again</p>
          <p className="text-xs text-[#6B6B6B] dark:text-[#8A8A8A]">Copy it now and store it in a secure location.</p>
        </div>
      </div>
      <div className="flex items-center gap-2 bg-white dark:bg-black border border-[#E5E5E5] dark:border-[#262626] px-4 py-3">
        <code className="flex-1 text-xs font-mono text-black dark:text-white break-all select-all">{secret}</code>
        <button onClick={copy} className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-black dark:text-white border border-[#E5E5E5] dark:border-[#262626] px-3 py-1.5 hover:border-black dark:hover:border-white transition-colors">
          {copied ? <Check size={11} strokeWidth={2.5} /> : <Copy size={11} strokeWidth={1.5} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <button onClick={onDismiss} className="mt-3 text-xs text-[#6B6B6B] dark:text-[#8A8A8A] hover:text-black dark:hover:text-white transition-colors underline">
        I&apos;ve saved the key — dismiss
      </button>
    </div>
  );
}

// ── Create key form ──────────────────────────────────────────────────────────

function CreateKeyForm({ onCreated, onCancel }: { onCreated: (secret: string) => void; onCancel: () => void }) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState<string[]>(["read:users", "read:billing"]);

  const toggleScope = (s: string) => {
    setScopes((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (scopes.length === 0) { toast("Select at least one scope", "error"); return; }
    const { key, secret } = apiKeysStore.generate(name.trim(), scopes);
    const keys = apiKeysStore.get();
    apiKeysStore.set([...keys, key]);
    auditStore.push({ action: "apikey.created", actor: "You", target: name.trim() });
    onCreated(secret);
  };

  return (
    <form onSubmit={handleSubmit} className="border border-[#E5E5E5] dark:border-[#262626] p-6 space-y-5 bg-[#FAFAFA] dark:bg-[#050505]">
      <div>
        <label htmlFor="key-name" className="block text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] mb-2">Key Name</label>
        <input
          id="key-name" type="text" required value={name} onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Production Server, CI Pipeline"
          autoFocus
          className="w-full border border-[#E5E5E5] dark:border-[#262626] bg-white dark:bg-black text-sm text-black dark:text-white placeholder:text-[#C0C0C0] dark:placeholder:text-[#404040] px-4 py-2.5 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
        />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] mb-3">Permissions</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ALL_SCOPES.map((s) => (
            <label key={s} className={cn(
              "flex items-center gap-2.5 px-3.5 py-2.5 border cursor-pointer transition-colors",
              scopes.includes(s) ? "border-black dark:border-white bg-black dark:bg-white text-white dark:text-black" : "border-[#E5E5E5] dark:border-[#262626] text-black dark:text-white hover:border-black dark:hover:border-white"
            )}>
              <input type="checkbox" checked={scopes.includes(s)} onChange={() => toggleScope(s)} className="sr-only" />
              <span className="text-xs font-mono">{s}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" className="text-xs font-semibold uppercase tracking-wider bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 hover:bg-[#222] dark:hover:bg-[#E0E0E0] transition-colors">
          Generate Key
        </button>
        <button type="button" onClick={onCancel} className="text-xs font-semibold uppercase tracking-wider text-[#6B6B6B] dark:text-[#8A8A8A] border border-[#E5E5E5] dark:border-[#262626] px-4 py-2.5 hover:text-black dark:hover:text-white hover:border-black dark:hover:border-white transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}

// ── Main panel ───────────────────────────────────────────────────────────────

export function ApiKeysPanel() {
  const { toast } = useToast();
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [visiblePrefixes, setVisiblePrefixes] = useState<Set<string>>(new Set());

  useEffect(() => { setKeys(apiKeysStore.get()); }, []);

  const persist = (next: ApiKey[]) => { setKeys(next); apiKeysStore.set(next); };

  const handleCreated = (secret: string) => {
    setKeys(apiKeysStore.get());
    setShowForm(false);
    setNewSecret(secret);
  };

  const handleDelete = (id: string) => {
    const key = keys.find((k) => k.id === id);
    persist(keys.filter((k) => k.id !== id));
    auditStore.push({ action: "apikey.revoked", actor: "You", target: key?.name });
    toast(`API key "${key?.name}" revoked`, "info");
    setConfirmDelete(null);
  };

  const togglePrefix = (id: string) => {
    setVisiblePrefixes((prev) => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return s;
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] mb-2">Developer</p>
          <h1 className="text-3xl font-bold text-black dark:text-white">API Keys</h1>
        </div>
        {!showForm && (
          <button
            onClick={() => { setShowForm(true); setNewSecret(null); }}
            id="create-key-btn"
            className="flex items-center gap-2 shrink-0 text-xs font-semibold uppercase tracking-wider text-black dark:text-white border border-black dark:border-white px-4 py-2.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
          >
            <Plus size={13} strokeWidth={2} />
            New API Key
          </button>
        )}
      </div>

      {/* New key secret banner */}
      {newSecret && <SecretBanner secret={newSecret} onDismiss={() => setNewSecret(null)} />}

      {/* Create form */}
      {showForm && <CreateKeyForm onCreated={handleCreated} onCancel={() => setShowForm(false)} />}

      {/* Keys list */}
      {keys.length === 0 && !showForm ? (
        <div className="border border-[#E5E5E5] dark:border-[#262626] flex flex-col items-center justify-center py-20 px-8 text-center">
          <Key size={36} strokeWidth={1} className="text-[#C0C0C0] dark:text-[#404040] mb-5" />
          <p className="text-base font-semibold text-black dark:text-white mb-2">No API keys</p>
          <p className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A] mb-6 max-w-xs leading-relaxed">
            Generate API keys to authenticate your applications and services against the Nex API.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-black dark:text-white border border-black dark:border-white px-4 py-2.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
          >
            <Plus size={13} strokeWidth={2} />
            Create First Key
          </button>
        </div>
      ) : keys.length > 0 ? (
        <div className="border border-[#E5E5E5] dark:border-[#262626] overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-[#E5E5E5] dark:border-[#262626] bg-[#F9F9F9] dark:bg-[#0A0A0A]">
                {["Name", "Key", "Scopes", "Created", "Last Used", ""].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <tr key={key.id} className="border-b border-[#E5E5E5] dark:border-[#262626] last:border-b-0 hover:bg-[#FAFAFA] dark:hover:bg-[#050505] transition-colors group">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <Key size={13} strokeWidth={1.5} className="text-[#6B6B6B] dark:text-[#8A8A8A] shrink-0" />
                      <span className="text-sm font-semibold text-black dark:text-white">{key.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <code className="text-xs font-mono text-[#6B6B6B] dark:text-[#8A8A8A]">
                        {visiblePrefixes.has(key.id) ? key.prefix : "••••••••••••••••"}
                      </code>
                      <button onClick={() => togglePrefix(key.id)} className="opacity-0 group-hover:opacity-100 text-[#C0C0C0] dark:text-[#404040] hover:text-black dark:hover:text-white transition-all">
                        {visiblePrefixes.has(key.id) ? <EyeOff size={11} strokeWidth={1.5} /> : <Eye size={11} strokeWidth={1.5} />}
                      </button>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1">
                      {key.scopes.slice(0, 3).map((s) => (
                        <span key={s} className="text-[10px] font-mono border border-[#E5E5E5] dark:border-[#262626] px-1.5 py-0.5 text-[#6B6B6B] dark:text-[#8A8A8A]">{s}</span>
                      ))}
                      {key.scopes.length > 3 && (
                        <span className="text-[10px] font-mono text-[#C0C0C0] dark:text-[#404040]">+{key.scopes.length - 3} more</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4"><span className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A] whitespace-nowrap">{key.created}</span></td>
                  <td className="px-5 py-4"><span className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A] whitespace-nowrap">{timeAgo(key.lastUsed)}</span></td>
                  <td className="px-5 py-4 text-right">
                    {confirmDelete === key.id ? (
                      <div className="flex items-center gap-2 justify-end">
                        <span className="text-xs text-black dark:text-white">Confirm?</span>
                        <button onClick={() => handleDelete(key.id)} className="text-xs font-semibold uppercase tracking-wider bg-black dark:bg-white text-white dark:text-black px-3 py-1.5 hover:bg-[#333] dark:hover:bg-[#E0E0E0] transition-colors">Yes</button>
                        <button onClick={() => setConfirmDelete(null)} className="text-xs text-[#6B6B6B] dark:text-[#8A8A8A] hover:text-black dark:hover:text-white transition-colors">No</button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDelete(key.id)}
                        className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 text-xs font-semibold text-[#6B6B6B] dark:text-[#8A8A8A] hover:text-black dark:hover:text-white border border-transparent hover:border-[#E5E5E5] dark:hover:border-[#262626] px-2.5 py-1.5 transition-all ml-auto"
                      >
                        <Trash2 size={11} strokeWidth={1.5} /> Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Security note */}
      <div className="flex items-start gap-3 border border-[#E5E5E5] dark:border-[#262626] px-5 py-4">
        <AlertTriangle size={14} strokeWidth={1.5} className="text-[#6B6B6B] dark:text-[#8A8A8A] shrink-0 mt-0.5" />
        <p className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A] leading-relaxed">
          API keys grant access to your account. Never share them in public repositories or client-side code. Rotate keys regularly and revoke any that are no longer in use.
        </p>
      </div>
    </div>
  );
}
