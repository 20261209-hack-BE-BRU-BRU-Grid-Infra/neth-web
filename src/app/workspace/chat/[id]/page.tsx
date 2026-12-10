import { ConversationPage } from "@/features/conversations/ConversationPage";

export default async function ChatDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ConversationPage requestedId={id} />;
}
