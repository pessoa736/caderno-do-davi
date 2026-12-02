"use client";
import { CheckCircle2, Circle } from "lucide-react";
import { useProgress } from "@/lib/progress";

export function SolvedMark({ id }: { id: string }) {
  const s = useProgress();
  return s.solved[id] ? <CheckCircle2 className="size-4 shrink-0 text-ok" /> : <Circle className="size-4 shrink-0 opacity-30" />;
}
