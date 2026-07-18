"use client";

import { useState, useEffect, useMemo } from "react";
import { ChevronUp, ChevronDown, ArrowUpDown, UserPlus, Users, Trash2, MoreHorizontal } from "lucide-react";
import { membersStore, auditStore, type TeamMember } from "@/lib/store";
import { type Role, type UserStatus } from "@/data/mockData";
import { Badge } from "@/components/ui/Badge";
import { RoleSelect } from "@/components/ui/RoleSelect";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

type SortKey = keyof Omit<TeamMember, "id" | "avatarInitials">;
type SortDir = "asc" | "desc";
type FilterStatus = "all" | UserStatus;
type FilterRole = "all" | Role;

const statusVariant: Record<UserStatus, "active" | "invited" | "suspended"> = {
  Active: "active",
  Invited: "invited",
  Suspended: "suspended",
};

function SortIcon({ col, sortKey, sortDir }: { col: SortKey; sortKey: SortKey; sortDir: SortDir }) {
  if (col !== sortKey) return <ArrowUpDown size={11} strokeWidth={1.5} className="text-[#C0C0C0] dark:text-[#404040]" />;
  return sortDir === "asc" ? <ChevronUp size={11} strokeWidth={2} /> : <ChevronDown size={11} strokeWidth={2} />;
}

function makeInitials(email: string, name?: string): string {
  if (name) {
    return name.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
  }
  return email.split("@")[0].split(/[._-]/).slice(0, 2).map((s) => s[0]?.toUpperCase() ?? "").join("") || "??";
}

function makeName(email: string): string {
  return email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function RoleTable() {
  const { toast } = useToast();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("Viewer");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [filterRole, setFilterRole] = useState<FilterRole>("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  // Hydrate from localStorage
  useEffect(() => {
    setMembers(membersStore.get());
  }, []);

  const persist = (next: TeamMember[]) => {
    setMembers(next);
    membersStore.set(next);
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filtered = useMemo(() => {
    return members.filter((m) => {
      if (filterStatus !== "all" && m.status !== filterStatus) return false;
      if (filterRole !== "all" && m.role !== filterRole) return false;
      return true;
    });
  }, [members, filterStatus, filterRole]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = String(a[sortKey]);
      const bv = String(b[sortKey]);
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }, [filtered, sortKey, sortDir]);

  const handleRoleChange = (id: string, role: Role) => {
    const member = members.find((m) => m.id === id);
    persist(members.map((m) => (m.id === id ? { ...m, role } : m)));
    auditStore.push({ action: "role.changed", actor: "You", target: member?.email, meta: role });
    toast(`Role updated to ${role}`, "success");
  };

  const handleStatusChange = (id: string, status: UserStatus) => {
    const member = members.find((m) => m.id === id);
    persist(members.map((m) => (m.id === id ? { ...m, status } : m)));
    auditStore.push({ action: "member.status_changed", actor: "You", target: member?.email, meta: status });
    toast(`Member ${status.toLowerCase()}`, "success");
    setActiveMenu(null);
  };

  const handleRemove = (id: string) => {
    const member = members.find((m) => m.id === id);
    persist(members.filter((m) => m.id !== id));
    auditStore.push({ action: "member.removed", actor: "You", target: member?.email });
    toast(`${member?.name ?? "Member"} removed`, "info");
    setActiveMenu(null);
    setSelectedIds((prev) => { const s = new Set(prev); s.delete(id); return s; });
  };

  const handleBulkRemove = () => {
    const count = selectedIds.size;
    persist(members.filter((m) => !selectedIds.has(m.id)));
    auditStore.push({ action: "member.bulk_removed", actor: "You", meta: `${count} members` });
    toast(`${count} member${count !== 1 ? "s" : ""} removed`, "info");
    setSelectedIds(new Set());
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    if (members.some((m) => m.email === inviteEmail.trim())) {
      toast("This email is already a member", "error");
      return;
    }
    const email = inviteEmail.trim();
    const newMember: TeamMember = {
      id: `usr_${Date.now()}`,
      name: makeName(email),
      email,
      role: inviteRole,
      joined: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      status: "Invited",
      avatarInitials: makeInitials(email),
    };
    persist([...members, newMember]);
    auditStore.push({ action: "member.invited", actor: "You", target: email, meta: inviteRole });
    toast(`Invite sent to ${email}`, "success");
    setInviteEmail("");
    setInviteRole("Viewer");
    setShowInviteForm(false);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return s;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === sorted.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(sorted.map((m) => m.id)));
  };

  const headerClass = "px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] cursor-pointer select-none hover:text-black dark:hover:text-white transition-colors whitespace-nowrap";

  return (
    <div className="space-y-8">
      {/* Section header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A] mb-2">
            Access Control
          </p>
          <h1 className="text-3xl font-bold text-black dark:text-white">Role Management</h1>
        </div>
        <button
          id="invite-user-btn"
          onClick={() => setShowInviteForm((v) => !v)}
          className="flex items-center gap-2 shrink-0 text-xs font-semibold uppercase tracking-wider text-black dark:text-white border border-black dark:border-white px-4 py-2.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
        >
          <UserPlus size={13} strokeWidth={2} />
          Invite User
        </button>
      </div>

      {/* Invite form */}
      {showInviteForm && (
        <form onSubmit={handleInvite} className="border border-[#E5E5E5] dark:border-[#262626] p-6 flex flex-col sm:flex-row gap-3 bg-[#FAFAFA] dark:bg-[#050505]">
          <input
            type="email" required value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="colleague@company.com"
            id="invite-email-input"
            autoFocus
            className="flex-1 border border-[#E5E5E5] dark:border-[#262626] bg-white dark:bg-black text-sm text-black dark:text-white placeholder:text-[#C0C0C0] dark:placeholder:text-[#404040] px-4 py-2.5 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
          />
          <RoleSelect value={inviteRole} onChange={setInviteRole} />
          <button type="submit" id="invite-submit-btn" className="text-xs font-semibold uppercase tracking-wider bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 hover:bg-[#222] dark:hover:bg-[#E0E0E0] transition-colors shrink-0">
            Send Invite
          </button>
          <button type="button" onClick={() => setShowInviteForm(false)} className="text-xs font-semibold uppercase tracking-wider text-[#6B6B6B] dark:text-[#8A8A8A] border border-[#E5E5E5] dark:border-[#262626] px-4 py-2.5 hover:text-black dark:hover:text-white hover:border-black dark:hover:border-white transition-colors shrink-0">
            Cancel
          </button>
        </form>
      )}

      {/* Filters + bulk actions toolbar */}
      {members.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {/* Status filter */}
            {(["all", "Active", "Invited", "Suspended"] as FilterStatus[]).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={cn(
                  "text-xs font-medium px-3 py-1.5 border transition-colors",
                  filterStatus === s
                    ? "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white"
                    : "text-[#6B6B6B] dark:text-[#8A8A8A] border-[#E5E5E5] dark:border-[#262626] hover:text-black dark:hover:text-white hover:border-black dark:hover:border-white"
                )}
              >
                {s === "all" ? "All" : s}
              </button>
            ))}
            <div className="w-px h-4 bg-[#E5E5E5] dark:bg-[#262626] mx-1" />
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value as FilterRole)}
              className="text-xs font-medium border border-[#E5E5E5] dark:border-[#262626] bg-transparent text-black dark:text-white px-3 py-1.5 focus:outline-none focus:border-black dark:focus:border-white appearance-none cursor-pointer"
            >
              <option value="all">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Editor">Editor</option>
              <option value="Viewer">Viewer</option>
            </select>
          </div>
          {selectedIds.size > 0 && (
            <button
              onClick={handleBulkRemove}
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-black dark:text-white border border-black dark:border-white px-3.5 py-1.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
            >
              <Trash2 size={11} strokeWidth={2} />
              Remove {selectedIds.size} selected
            </button>
          )}
        </div>
      )}

      {/* Empty state */}
      {members.length === 0 ? (
        <div className="border border-[#E5E5E5] dark:border-[#262626] flex flex-col items-center justify-center py-20 px-8 text-center">
          <Users size={36} strokeWidth={1} className="text-[#C0C0C0] dark:text-[#404040] mb-5" />
          <p className="text-base font-semibold text-black dark:text-white mb-2">No team members yet</p>
          <p className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A] mb-6 max-w-xs leading-relaxed">
            Invite your team to collaborate. Each member receives an email to accept their invitation.
          </p>
          <button
            onClick={() => setShowInviteForm(true)}
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-black dark:text-white border border-black dark:border-white px-4 py-2.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
          >
            <UserPlus size={13} strokeWidth={2} />
            Invite First Member
          </button>
        </div>
      ) : sorted.length === 0 ? (
        <div className="border border-[#E5E5E5] dark:border-[#262626] py-12 text-center">
          <p className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A]">No members match the current filters.</p>
          <button onClick={() => { setFilterStatus("all"); setFilterRole("all"); }} className="mt-3 text-xs font-semibold underline text-black dark:text-white">
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div className="border border-[#E5E5E5] dark:border-[#262626] overflow-x-auto" onClick={() => setActiveMenu(null)}>
            <table className="w-full min-w-[720px]">
              <thead>
                <tr className="border-b border-[#E5E5E5] dark:border-[#262626] bg-[#F9F9F9] dark:bg-[#0A0A0A]">
                  <th className="px-5 py-3.5 w-10">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === sorted.length && sorted.length > 0}
                      onChange={toggleSelectAll}
                      className="cursor-pointer accent-black dark:accent-white"
                    />
                  </th>
                  <th className="px-5 py-3.5 w-10 text-left text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#8A8A8A]">#</th>
                  {([["name", "Name"], ["email", "Email"], ["role", "Role"], ["joined", "Joined"], ["status", "Status"]] as [SortKey, string][]).map(([k, l]) => (
                    <th key={k} className={headerClass} onClick={() => handleSort(k)}>
                      <span className="flex items-center gap-1.5">{l} <SortIcon col={k} sortKey={sortKey} sortDir={sortDir} /></span>
                    </th>
                  ))}
                  <th className="px-5 py-3.5 w-10" />
                </tr>
              </thead>
              <tbody>
                {sorted.map((member, idx) => (
                  <tr
                    key={member.id}
                    className={cn(
                      "border-b border-[#E5E5E5] dark:border-[#262626] last:border-b-0 transition-colors group",
                      selectedIds.has(member.id) ? "bg-[#F5F5F5] dark:bg-[#0F0F0F]" : "hover:bg-[#FAFAFA] dark:hover:bg-[#050505]"
                    )}
                  >
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(member.id)}
                        onChange={() => toggleSelect(member.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="cursor-pointer accent-black dark:accent-white"
                      />
                    </td>
                    <td className="px-5 py-4 text-xs font-mono text-[#C0C0C0] dark:text-[#404040]">
                      {String(idx + 1).padStart(2, "0")}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 bg-black dark:bg-white flex items-center justify-center shrink-0">
                          <span className="text-[10px] font-bold text-white dark:text-black">{member.avatarInitials}</span>
                        </div>
                        <span className="text-sm font-semibold text-black dark:text-white whitespace-nowrap">{member.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm font-mono text-[#6B6B6B] dark:text-[#8A8A8A]">{member.email}</span>
                    </td>
                    <td className="px-5 py-4">
                      <RoleSelect value={member.role} onChange={(role) => handleRoleChange(member.id, role)} />
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-[#6B6B6B] dark:text-[#8A8A8A] whitespace-nowrap">{member.joined}</span>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={statusVariant[member.status]}>{member.status}</Badge>
                    </td>
                    <td className="px-5 py-4 relative">
                      <button
                        onClick={(e) => { e.stopPropagation(); setActiveMenu(activeMenu === member.id ? null : member.id); }}
                        className="opacity-0 group-hover:opacity-100 flex items-center justify-center w-7 h-7 border border-[#E5E5E5] dark:border-[#262626] text-[#6B6B6B] dark:text-[#8A8A8A] hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white transition-all"
                        aria-label="Member actions"
                      >
                        <MoreHorizontal size={13} strokeWidth={1.5} />
                      </button>
                      {activeMenu === member.id && (
                        <div className="absolute right-4 top-10 z-10 bg-white dark:bg-black border border-[#E5E5E5] dark:border-[#262626] min-w-[160px] py-1">
                          {member.status !== "Active" && (
                            <button onClick={() => handleStatusChange(member.id, "Active")} className="w-full text-left px-4 py-2.5 text-sm text-black dark:text-white hover:bg-[#F5F5F5] dark:hover:bg-[#111111] transition-colors">
                              Mark as Active
                            </button>
                          )}
                          {member.status !== "Suspended" && (
                            <button onClick={() => handleStatusChange(member.id, "Suspended")} className="w-full text-left px-4 py-2.5 text-sm text-black dark:text-white hover:bg-[#F5F5F5] dark:hover:bg-[#111111] transition-colors">
                              Suspend
                            </button>
                          )}
                          <div className="my-1 border-t border-[#F0F0F0] dark:border-[#1A1A1A]" />
                          <button onClick={() => handleRemove(member.id)} className="w-full text-left px-4 py-2.5 text-sm text-black dark:text-white hover:bg-[#F5F5F5] dark:hover:bg-[#111111] transition-colors flex items-center gap-2">
                            <Trash2 size={12} strokeWidth={1.5} /> Remove
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[#6B6B6B] dark:text-[#8A8A8A]">
            Showing {sorted.length} of {members.length} member{members.length !== 1 ? "s" : ""} ·{" "}
            {members.filter((m) => m.status === "Active").length} active ·{" "}
            {members.filter((m) => m.status === "Invited").length} pending
          </p>
        </>
      )}
    </div>
  );
}
