import type { WorkspaceItem } from "@/features/scope/types";
import { readBriefEvidence, readPresentationSlides } from "../evidence";

export type EditorialFields = { title: string; text: string };
export type EditorialTarget = {
  fields: EditorialFields;
  original: EditorialFields;
  author?: string;
  updated?: number;
};
export type EditorialDraft = {
  slide: number;
  base: EditorialFields;
  fields: EditorialFields;
  revision: number;
};

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function signature(author: unknown, updated: unknown) {
  return {
    author: typeof author === "string" && /^[a-f0-9]{64}$/.test(author) ? author : undefined,
    updated: typeof updated === "number" && Number.isSafeInteger(updated) && updated > 0
      && updated < 8640000000000 ? updated : undefined,
  };
}

export function editorialTarget(item: WorkspaceItem, index: number): EditorialTarget | undefined {
  const { body } = item;
  if (item.kind === "brief" && typeof body.text === "string") {
    const original = readBriefEvidence(body)?.generated?.text ?? body.text;
    return {
      fields: { title: "", text: typeof body.editorial_text === "string" ? body.editorial_text : original },
      original: { title: "", text: original },
      ...signature(body.editorial_by, body.editorial_at),
    };
  }
  if (item.kind !== "presentation" || !Number.isInteger(index) || index < 0) return;
  const slide = readPresentationSlides(body)[index];
  const original = Array.isArray(body.slides) ? body.slides[index] : undefined;
  if (!slide || !record(original) || typeof original.title !== "string" || typeof original.body !== "string") return;
  const edit = record(body.slide_overrides) ? body.slide_overrides[String(index)] : undefined;
  const source = record(edit) ? edit : original;
  return {
    fields: { title: slide.title, text: slide.body },
    original: { title: original.title, text: original.body },
    ...signature(source.actor, source.updated_at),
  };
}

export function sameFields(left: EditorialFields, right: EditorialFields) {
  return left.title === right.title && left.text === right.text;
}

export function keepDraft(draft: EditorialDraft, latest: EditorialFields, revision: number): EditorialDraft {
  return { ...draft, revision, base: latest, fields: {
    title: draft.fields.title === draft.base.title ? latest.title : draft.fields.title,
    text: draft.fields.text === draft.base.text ? latest.text : draft.fields.text,
  } };
}

export function validFields(kind: WorkspaceItem["kind"], fields: EditorialFields) {
  const textLength = Array.from(fields.text).length;
  const textValid = fields.text.trim().length > 0
    && textLength <= (kind === "brief" ? 8000 : 4000)
    && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(fields.text);
  const title = fields.title.trim();
  const titleValid = kind === "brief" || (title.length > 0 && Array.from(title).length <= 120
    && !/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(title));
  return { titleValid, textValid };
}
