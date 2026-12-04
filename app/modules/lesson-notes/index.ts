import {
  describeNoteDraft as describe,
  type NoteDraftInput,
} from "./lib/note-draft";

export type { NoteDraft, NoteStatus } from "./lib/note-draft";

/**
 * What the Note editor on the Lesson page should show for the current draft:
 * the character count against the limit, whether Save is enabled, and the
 * status beside it (saving, failed, unsaved changes, or when it was saved).
 * Safe to call from the browser.
 */
export function describeNoteDraft(input: NoteDraftInput) {
  return describe(input);
}
