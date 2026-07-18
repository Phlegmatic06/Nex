"use client";

import { cn } from "@/lib/utils";

type BadgeVariant = "paid" | "pending" | "failed" | "active" | "invited" | "suspended";

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  paid: "bg-black text-white dark:bg-white dark:text-black border-black dark:border-white",
  pending:
    "bg-transparent text-black dark:text-white border-black dark:border-white",
  failed:
    "bg-transparent text-black dark:text-white border-black dark:border-white border-dashed",
  active:
    "bg-black text-white dark:bg-white dark:text-black border-black dark:border-white",
  invited:
    "bg-transparent text-black dark:text-white border-black dark:border-white",
  suspended:
    "bg-transparent text-black dark:text-white border-black dark:border-white border-dashed",
};

export function Badge({ variant, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider border",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
