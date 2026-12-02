"use client";
import { useEffect } from "react";
import { markVisited } from "@/lib/progress";

export function VisitMarker({ k }: { k: string }) {
  useEffect(() => markVisited(k), [k]);
  return null;
}
