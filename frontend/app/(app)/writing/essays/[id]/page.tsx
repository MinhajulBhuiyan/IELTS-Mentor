import { EssayDetail } from "@/components/writing/EssayDetail";

export default async function EssayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EssayDetail id={id} />;
}
