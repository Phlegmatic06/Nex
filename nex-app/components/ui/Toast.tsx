"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

// ── Types ────────────────────────────────────────────────────────────────────

export type ToastVariant = "success" | "error" | "info";

export interface Toast {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (message: string, variant?: ToastVariant) => void;
}

// ── Context ──────────────────────────────────────────────────────────────────

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

// ── Toast item ───────────────────────────────────────────────────────────────

const icons: Record<ToastVariant, React.ElementType> = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
};

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: () => void }) {
  const Icon = icons[toast.variant];
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Animate in
    const t = setTimeout(() => setVisible(true), 10);
    // Auto-dismiss after 3.5s
    const d = setTimeout(() => {
      setVisible(false);
      setTimeout(onRemove, 200);
    }, 3500);
    return () => { clearTimeout(t); clearTimeout(d); };
  }, [onRemove]);

  return (
    <div
      className={cn(
        "flex items-start gap-3 px-4 py-3.5 border bg-white dark:bg-black min-w-[300px] max-w-[400px]",
        "transition-all duration-200 ease-in-out",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2",
        toast.variant === "success" && "border-black dark:border-white",
        toast.variant === "error" && "border-black dark:border-white",
        toast.variant === "info" && "border-[#E5E5E5] dark:border-[#262626]",
      )}
    >
      <Icon
        size={14}
        strokeWidth={2}
        className={cn(
          "shrink-0 mt-0.5",
          toast.variant === "success" && "text-black dark:text-white",
          toast.variant === "error" && "text-black dark:text-white",
          toast.variant === "info" && "text-[#6B6B6B] dark:text-[#8A8A8A]",
        )}
      />
      <p className="text-sm text-black dark:text-white flex-1 leading-snug">{toast.message}</p>
      <button
        onClick={() => { setVisible(false); setTimeout(onRemove, 200); }}
        className="text-[#6B6B6B] dark:text-[#8A8A8A] hover:text-black dark:hover:text-white transition-colors shrink-0"
        aria-label="Dismiss"
      >
        <X size={12} strokeWidth={2} />
      </button>
    </div>
  );
}

// ── Provider ─────────────────────────────────────────────────────────────────

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, variant: ToastVariant = "info") => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
  }, []);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* Toast portal */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 items-end pointer-events-none">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onRemove={() => remove(t.id)} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
