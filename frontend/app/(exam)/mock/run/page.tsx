import { MockRunner, type MockSection } from "@/components/mock/MockRunner";

const VALID: MockSection[] = ["listening", "reading", "writing1", "writing2"];

export default async function MockRunPage({ searchParams }: { searchParams: Promise<{ sections?: string; timed?: string }> }) {
  const sp = await searchParams;
  const sections = (sp.sections ?? VALID.join(",")).split(",").filter((s): s is MockSection => (VALID as string[]).includes(s));
  return <MockRunner key={sections.join()} sections={sections.length ? sections : VALID} timed={sp.timed !== "0"} />;
}
