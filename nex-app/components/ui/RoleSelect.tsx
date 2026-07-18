"use client";

import { ChevronDown } from "lucide-react";
import { type Role } from "@/data/mockData";
import { cn } from "@/lib/utils";

interface RoleSelectProps {
  value: Role;
  onChange: (role: Role) => void;
  className?: string;
}

const roles: Role[] = ["Admin", "Editor", "Viewer"];

export function RoleSelect({ value, onChange, className }: RoleSelectProps) {
  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Role)}
        className="appearance-none bg-transparent border border-[#E5E5E5] dark:border-[#262626] text-black dark:text-white text-sm font-medium pl-3 pr-8 py-2 cursor-pointer focus:outline-none focus:border-black dark:focus:border-white transition-colors"
      >
        {roles.map((r) => (
          <option
            key={r}
            value={r}
            className="bg-white dark:bg-black text-black dark:text-white"
          >
            {r}
          </option>
        ))}
      </select>
      <ChevronDown
        size={11}
        strokeWidth={2}
        className="absolute right-2.5 pointer-events-none text-black dark:text-white"
      />
    </div>
  );
}
