import { notFound } from "next/navigation";
import { getInteractiveSlugs, getProblem } from "@/lib/problems";
import { ProblemPageClient } from "@/components/ProblemPageClient";
import type { ProblemApproach, ProblemDefinition } from "@/lib/types";

type PageProps = {
  params: Promise<{ slug: string }>;
};

/** Tier A is prerendered; Tier B resolves on demand. */
export const dynamicParams = true;

export function generateStaticParams() {
  return getInteractiveSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const problem = getProblem(slug);
  if (!problem) return { title: "Problem not found" };
  return {
    title: `${problem.title} · PadhnaThoPadega`,
    description: problem.statement.slice(0, 140),
  };
}

function stripGenerators(problem: ProblemDefinition): ProblemDefinition {
  const serializable = { ...problem };
  delete (serializable as { generateSteps?: unknown }).generateSteps;
  if (serializable.approaches) {
    serializable.approaches = serializable.approaches.map((a) => {
      const { generateSteps: _g, ...rest } = a;
      void _g;
      return rest as ProblemApproach;
    });
  }
  return serializable as ProblemDefinition;
}

export default async function ProblemPage({ params }: PageProps) {
  const { slug } = await params;
  const problem = getProblem(slug);
  if (!problem) notFound();
  return <ProblemPageClient problem={stripGenerators(problem)} />;
}
