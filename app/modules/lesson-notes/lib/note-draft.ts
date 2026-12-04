import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteStatus =
  | { kind: "blank" }
  | { kind: "unsaved" }
  | { kind: "saved"; updatedAt: string }
  | { kind: "saving" }
  | { kind: "error"; message: string };

export type NoteDraftInput = {
  /** What is in the textarea right now. */
  draft: string;
  /** The Note as last saved, or null if the Student has never saved one. */
  saved: { body: string; updatedAt: string } | null;
  saving: boolean;
  /** The error the last save came back with, if it failed. */
  error?: string;
};

export type NoteDraft = {
  length: number;
  max: number;
  tooLong: boolean;
  canSave: boolean;
  status: NoteStatus;
};

export function describeNoteDraft({
  draft,
  saved,
  saving,
  error,
}: NoteDraftInput): NoteDraft {
  // The server trims before it stores, so a draft that differs only in
  // surrounding whitespace is already saved.
  const trimmed = draft.trim();
  const changed = trimmed !== (saved?.body ?? "");
  const tooLong = draft.length > MAX_NOTE_LENGTH;

  return {
    length: draft.length,
    max: MAX_NOTE_LENGTH,
    tooLong,
    canSave: !saving && changed && trimmed.length > 0 && !tooLong,
    status: statusOf({ saving, error, changed, saved }),
  };
}

function statusOf({
  saving,
  error,
  changed,
  saved,
}: {
  saving: boolean;
  error: string | undefined;
  changed: boolean;
  saved: NoteDraftInput["saved"];
}): NoteStatus {
  if (saving) return { kind: "saving" };
  if (error) return { kind: "error", message: error };
  if (changed) return { kind: "unsaved" };
  if (saved) return { kind: "saved", updatedAt: saved.updatedAt };
  return { kind: "blank" };
}
