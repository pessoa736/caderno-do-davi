import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProblem, problems, toPublic } from "@/content/problems";
import { getTopic } from "@/content/registry";
import { Md } from "@/lib/md";
import { LuaLab } from "@/components/playground/lua-lab";
import { luaSpecs } from "@/content/problems/lua";
import { Badge } from "@/components/ui/badge";

export function generateStaticParams() {
  return problems.filter((p) => luaSpecs[p.id]).map((p) => ({ id: p.id }));
}

type P = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  return { title: getProblem((await params).id)?.title };
}

export default async function ProblemPage({ params }: P) {
  const p = getProblem((await params).id);
  const spec = p && luaSpecs[p.id];
  if (!p || !spec) notFound();
  const pub = toPublic(p);
  const t = getTopic(p.subject, p.topic);
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="space-y-1">
        {t && (
          <Link href={`/${p.subject}/${p.topic}`} className="text-xs text-muted-foreground underline-offset-2 hover:underline">
            {t.subject.short} · {t.topic.title}
          </Link>
        )}
        <h1 className="flex items-center gap-2 text-xl font-bold">
          {p.title} <Badge variant="outline">{"●".repeat(p.difficulty) + "○".repeat(3 - p.difficulty)}</Badge>
        </h1>
      </div>
      <Md text={p.statement} className="text-[15px]" />
      <LuaLab p={pub} spec={spec} submissionEnabled={process.env.GITHUB_PAGES !== "true"} />
    </div>
  );
}
