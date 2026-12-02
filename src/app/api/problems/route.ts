import { NextResponse } from "next/server";
import { problems, summary } from "@/content/problems";

// GET /api/problems?subject=quimica&topic=gases-ideais
export function GET(req: Request) {
  const u = new URL(req.url);
  const subject = u.searchParams.get("subject");
  const topic = u.searchParams.get("topic");
  const list = problems.filter((p) => (!subject || p.subject === subject) && (!topic || p.topic === topic)).map(summary);
  return NextResponse.json({ count: list.length, problems: list });
}
