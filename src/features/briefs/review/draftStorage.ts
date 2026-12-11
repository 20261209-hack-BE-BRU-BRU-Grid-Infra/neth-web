import type { EditorialDraft, EditorialFields } from "./editorModel";

const prefix = "neth.document.draft.v1.";

export function draftStorageKey(actor: string, customer: string, item: string) {
  return prefix + JSON.stringify([actor, customer, item]);
}

function fields(value: unknown): value is EditorialFields {
  return !!value && typeof value === "object" && "title" in value && "text" in value
    && typeof value.title === "string" && typeof value.text === "string";
}

export function readEditorialDraft(key: string) {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw || raw.length > 100000) return null;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const draft = value as Partial<EditorialDraft>;
    if (!Number.isSafeInteger(draft.revision) || (draft.revision ?? 0) < 1
      || !Number.isSafeInteger(draft.slide) || (draft.slide ?? -1) < 0
      || !fields(draft.fields) || !fields(draft.base)) return null;
    return draft as EditorialDraft;
  } catch {
    // Private browsing can disable tab storage. In-memory editing stays available.
    return null;
  }
}

export function storeEditorialDraft(key: string, draft: EditorialDraft | null) {
  try {
    if (draft) window.sessionStorage.setItem(key, JSON.stringify(draft));
    else window.sessionStorage.removeItem(key);
  } catch { /* A full tab store must not prevent saving the document. */ }
}

export function clearEditorialDrafts() {
  try {
    const store = window.sessionStorage;
    for (let index = store.length - 1; index >= 0; index--) {
      const key = store.key(index);
      if (key?.startsWith(prefix)) store.removeItem(key);
    }
  } catch { /* Sign-out stays available when tab storage is disabled. */ }
}
