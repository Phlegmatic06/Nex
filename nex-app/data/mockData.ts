// ── Shared types used across the dashboard ────────────────────────────────
// Data is now managed per-component and should be fetched from your API.

export type Role = "Admin" | "Editor" | "Viewer";
export type UserStatus = "Active" | "Invited" | "Suspended";
export type InvoiceStatus = "Paid" | "Pending" | "Failed";
