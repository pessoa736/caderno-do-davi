"use client";
import { dueIds, useProgress } from "@/lib/progress";

export function ReviewBadge() {
  const n = dueIds(useProgress()).length;
  if (!n) return null;
  return (
    <span className="absolute -right-1 -top-0.5 min-w-4 rounded-full bg-destructive px-1 text-center text-[10px] font-bold leading-4 text-[#f5efe3]">
      {n > 99 ? "99+" : n}
    </span>
  );
}
