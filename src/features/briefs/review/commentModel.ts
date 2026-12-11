export type ReviewComment = {
  id: string;
  text: string;
  actor: string;
  created_at: number;
  resolved: boolean;
  reviewed_by?: string;
  reviewed_at?: number;
};

export function validCommentText(text: string) {
  return text.trim().length > 0 && Array.from(text.trim()).length <= 2000
    && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(text);
}

function timestamp(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 8_640_000_000_000;
}

function isReviewComment(value: unknown): value is ReviewComment {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string" && record.id.length > 0 && typeof record.actor === "string"
    && record.actor.length > 0 && typeof record.text === "string" && validCommentText(record.text)
    && typeof record.resolved === "boolean" && timestamp(record.created_at)
    && ((record.reviewed_by == null && record.reviewed_at == null)
      || (typeof record.reviewed_by === "string" && record.reviewed_by.length > 0 && timestamp(record.reviewed_at)));
}

export function readComments(value: unknown) {
  if (value === undefined) return { comments: [], unreadable: false };
  if (!Array.isArray(value)) return { comments: [], unreadable: true };
  const comments: ReviewComment[] = [];
  const seen = new Set<string>();
  for (const row of value) {
    if (!isReviewComment(row) || seen.has(row.id)) continue;
    comments.push(row);
    seen.add(row.id);
  }
  return { comments, unreadable: comments.length !== value.length };
}
