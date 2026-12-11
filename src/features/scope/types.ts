import type { Locale } from "@/features/preferences/locale";

export type WorkspaceRole = "owner" | "editor";
export type WorkspaceKind = "project" | "folder" | "chat" | "canvas" | "brief" | "presentation";
export type WorkspaceMember = { actor: string; role: WorkspaceRole; label?: string };
export type WorkspaceCustomer = { id: string; name: string; country: string; role: WorkspaceRole };

export type WorkspaceItem = {
  id: string;
  customer_id: string;
  parent_id: string | null;
  kind: WorkspaceKind;
  title: string;
  body: Record<string, unknown>;
  revision: number;
  updated_by: string;
};

export type WorkspaceSnapshot = {
  actor: string;
  customer: WorkspaceCustomer;
  customers: WorkspaceCustomer[];
  members: WorkspaceMember[];
  items: WorkspaceItem[];
  cursor: number;
};

export type WorkspaceCommand =
  | { action: "create_customer"; id?: string; name: string; country: string }
  | { action: "join"; token: string }
  | { action: "create_invite"; customer_id?: string }
  | { action: "remove_member"; customer_id?: string; member: string }
  | { action: "create_item"; customer_id?: string; id?: string; parent_id?: string | null; kind: "project" | "folder" | "chat" | "canvas"; title: string; body?: Record<string, unknown> }
  | { action: "update_item"; customer_id?: string; id: string; revision: number; title?: string; body?: Record<string, unknown> }
  | { action: "add_comment"; customer_id?: string; id: string; comment_id: string; text: string }
  | { action: "review_comment"; customer_id?: string; id: string; comment_id: string; resolved: boolean }
  | { action: "create_brief"; customer_id?: string; id?: string; parent_id: string; chat_id?: string; answer_id: string; title: string; locale?: Locale }
  | { action: "project_brief"; customer_id?: string; id: string; revision: number; brief_id: string }
  | { action: "create_presentation"; customer_id?: string; id?: string; parent_id?: string; brief_id: string; title: string; locale?: Locale };

export type WorkspaceCommandResult = {
  item?: WorkspaceItem;
  customer?: WorkspaceCustomer;
  token?: string;
  expires_at?: string | number;
  ok?: boolean;
};
