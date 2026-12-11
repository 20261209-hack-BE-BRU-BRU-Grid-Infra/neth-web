export type ProjectFile = { name: string; text: string };
export type ProjectMaterials = { notes: string; sources: string[]; files: ProjectFile[] };

export const MATERIAL_LIMITS = {
  notesBytes: 4096, sources: 8, urlBytes: 2048, files: 4, fileBytes: 8192,
  totalFileBytes: 24576, bodyBytes: 65536,
} as const;

type MaterialError = "format" | "notes" | "sources" | "url" | "files" | "file" | "size";

export class ProjectMaterialsError extends Error {
  constructor(readonly code: MaterialError) {
    super(code);
    this.name = "ProjectMaterialsError";
  }
}

const encoder = new TextEncoder();
const byteLength = (value: string) => encoder.encode(value).byteLength;
const plainText = (value: string) => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\ud800-\udfff]/u.test(value);

export function emptyProjectMaterials(): ProjectMaterials {
  return { notes: "", sources: [], files: [] };
}

function hasFields(value: unknown, expected: readonly string[]): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  return keys.length === expected.length && expected.every(key => Object.hasOwn(value, key));
}

export function normalizeProjectSource(raw: string): string {
  const value = raw.trim();
  if (!/^https:\/\//i.test(value) || /[\s\\]/u.test(value) || !plainText(value) || byteLength(value) > MATERIAL_LIMITS.urlBytes) {
    throw new ProjectMaterialsError("url");
  }
  let url: URL;
  try { url = new URL(value); } catch { throw new ProjectMaterialsError("url"); }
  if (!url.hostname || url.username || url.password || byteLength(url.href) > MATERIAL_LIMITS.urlBytes) {
    throw new ProjectMaterialsError("url");
  }
  return url.href;
}

function validFilename(name: string): boolean {
  return /\.(md|txt)$/i.test(name) && !/[/\\\r\n\t]/u.test(name) && plainText(name) &&
    name === name.trim() && byteLength(name) <= 255;
}

const fileKey = (file: ProjectFile) => file.name.normalize("NFC").toLowerCase();

export async function readProjectFile(file: File): Promise<ProjectFile> {
  if (!validFilename(file.name)) throw new ProjectMaterialsError("file");
  if (file.size > MATERIAL_LIMITS.fileBytes) throw new ProjectMaterialsError("size");
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
  } catch { throw new ProjectMaterialsError("file"); }
  if (!plainText(text)) throw new ProjectMaterialsError("file");
  return { name: file.name, text };
}

function fileList(value: unknown): ProjectFile[] {
  if (!Array.isArray(value) || value.length > MATERIAL_LIMITS.files) throw new ProjectMaterialsError("files");
  const names = new Set<string>();
  let total = 0;
  return value.map(file => {
    if (!hasFields(file, ["name", "text"]) || typeof file.name !== "string" || typeof file.text !== "string" ||
      !validFilename(file.name) || !plainText(file.text)) throw new ProjectMaterialsError("file");
    const entry = { name: file.name, text: file.text };
    const key = fileKey(entry);
    if (names.has(key)) throw new ProjectMaterialsError("files");
    names.add(key);
    const size = byteLength(file.text);
    total += size;
    if (size > MATERIAL_LIMITS.fileBytes || total > MATERIAL_LIMITS.totalFileBytes) throw new ProjectMaterialsError("size");
    return entry;
  });
}

function validate(notes: unknown, sourceList: unknown, files: unknown): ProjectMaterials {
  if (typeof notes !== "string" || !plainText(notes) || byteLength(notes) > MATERIAL_LIMITS.notesBytes) {
    throw new ProjectMaterialsError("notes");
  }
  if (!Array.isArray(sourceList) || sourceList.length > MATERIAL_LIMITS.sources) throw new ProjectMaterialsError("sources");
  const sources = sourceList.map(source => {
    if (typeof source !== "string") throw new ProjectMaterialsError("url");
    return normalizeProjectSource(source);
  });
  if (new Set(sources).size !== sources.length) throw new ProjectMaterialsError("sources");
  return { notes, sources, files: fileList(files) };
}

export function readProjectMaterials(body: Record<string, unknown>): ProjectMaterials {
  if (!Object.hasOwn(body, "materials")) return emptyProjectMaterials();
  const stored = body.materials;
  if (!hasFields(stored, ["version", "notes", "sources", "files"]) || stored.version !== 1) {
    throw new ProjectMaterialsError("format");
  }
  return validate(stored.notes, stored.sources, stored.files);
}

export function withProjectMaterials(body: Record<string, unknown>, draft: ProjectMaterials): Record<string, unknown> {
  readProjectMaterials(body);
  const materials = validate(draft.notes, draft.sources, draft.files);
  const next = { ...body };
  if (materials.notes || materials.sources.length || materials.files.length) next.materials = { version: 1, ...materials };
  else delete next.materials;
  if (byteLength(JSON.stringify(next)) > MATERIAL_LIMITS.bodyBytes) throw new ProjectMaterialsError("size");
  return next;
}

export function mergeProjectMaterials(base: ProjectMaterials, draft: ProjectMaterials, latest: ProjectMaterials): ProjectMaterials {
  const addedUrls = draft.sources.filter(url => !base.sources.includes(url));
  const removedUrls = base.sources.filter(url => !draft.sources.includes(url));
  const sources = new Set([...latest.sources.filter(url => !removedUrls.includes(url)), ...addedUrls]);
  const originals = new Map(base.files.map(file => [fileKey(file), file]));
  const edited = new Map(draft.files.map(file => [fileKey(file), file]));
  const mergedFiles = new Map(latest.files.map(file => [fileKey(file), file]));
  for (const key of originals.keys()) {
    if (!edited.has(key)) mergedFiles.delete(key);
  }
  for (const [key, file] of edited) {
    const before = originals.get(key);
    if (!before || before.text !== file.text || before.name !== file.name) mergedFiles.set(key, file);
  }
  return {
    notes: draft.notes === base.notes ? latest.notes : draft.notes,
    sources: Array.from(sources),
    files: Array.from(mergedFiles.values()),
  };
}
