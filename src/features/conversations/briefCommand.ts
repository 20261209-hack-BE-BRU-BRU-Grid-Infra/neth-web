import type { Locale } from "@/features/preferences/locale";
import type { WorkspaceCommand, WorkspaceCommandResult, WorkspaceItem } from "@/features/scope/types";

type Source =
  | { kind: "shared"; chatId: string; question?: string }
  | { kind: "personal" };

type BriefCommand = Extract<WorkspaceCommand, { action: "create_brief" }> & { id: string; customer_id: string };

// RFC 9562 UUIDv5 URL namespace. This is a repeatable document identifier, never an access credential.
const urlNamespace = Uint8Array.of(0x6b, 0xa7, 0xb8, 0x11, 0x9d, 0xad, 0x11, 0xd1,
  0x80, 0xb4, 0x00, 0xc0, 0x4f, 0xd4, 0x30, 0xc8);

export async function savedBriefId(actor: string, customer: string, parent: string, chat: string | null, answer: string) {
  const name = new TextEncoder().encode("urn:neth:answer-brief:v1:" + JSON.stringify([actor, customer, parent, chat, answer]));
  const input = new Uint8Array(urlNamespace.length + name.length);
  input.set(urlNamespace);
  input.set(name, urlNamespace.length);
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-1", input)).subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

export function buildBriefCommand(
  id: string, answerId: string, customerId: string, parentId: string, fallbackTitle: string, source: Source, locale?: Locale,
): BriefCommand {
  // The remainder of a multiline prompt may contain an attachment. Keep only the question's first line.
  const line = source.kind === "shared" ? source.question?.trim().split(/[\r\n]/u, 1)[0] : "";
  const question = line?.replace(/[\p{Cc}\s]+/gu, " ").trim() ?? "";
  const letters = Array.from(question);
  const title = letters.length > 120 ? letters.slice(0, 119).join("").trimEnd() + "…" : question;
  return {
    action: "create_brief", id, answer_id: answerId, customer_id: customerId, parent_id: parentId,
    title: title || fallbackTitle, ...(source.kind === "shared" ? { chat_id: source.chatId } : {}), ...(locale && { locale }),
  };
}

export async function saveBrief(
  request: BriefCommand, submit: (payload: BriefCommand) => Promise<WorkspaceCommandResult>,
  read: (id: string) => Promise<WorkspaceItem>,
): Promise<string> {
  let brief: WorkspaceItem | undefined;
  try {
    brief = (await submit(request)).item;
  } catch (error) {
    // A previously saved answer may already have a revised title or notes.
    if (!(error instanceof Error) || !("status" in error) || error.status !== 409) throw error;
    brief = await read(request.id);
  }
  if (brief?.id !== request.id || brief.kind !== "brief" || brief.customer_id !== request.customer_id ||
      brief.parent_id !== request.parent_id || brief.body.answer_id !== request.answer_id ||
      (brief.body.chat_id ?? undefined) !== request.chat_id) {
    throw new Error("The saved brief did not match the selected answer and destination.");
  }
  return brief.id;
}
