import { describe, expect, it } from "vitest";
import { describeNoteDraft } from "../index";

const saved = {
  body: "Generics are type parameters.",
  updatedAt: "2026-12-01T10:00:00.000Z",
};

describe("describeNoteDraft", () => {
  it("has nothing to save and nothing to report before the Student writes", () => {
    const draft = describeNoteDraft({ draft: "", saved: null, saving: false });

    expect(draft).toEqual({
      length: 0,
      max: 2000,
      tooLong: false,
      canSave: false,
      status: { kind: "blank" },
    });
  });

  it("offers to save new writing and reports it as unsaved", () => {
    const draft = describeNoteDraft({
      draft: "A first thought",
      saved: null,
      saving: false,
    });

    expect(draft.canSave).toBe(true);
    expect(draft.status).toEqual({ kind: "unsaved" });
    expect(draft.length).toBe(15);
  });

  it("reports when the saved Note was last edited while the draft matches it", () => {
    const draft = describeNoteDraft({
      draft: saved.body,
      saved,
      saving: false,
    });

    expect(draft.canSave).toBe(false);
    expect(draft.status).toEqual({ kind: "saved", updatedAt: saved.updatedAt });
  });

  it("ignores surrounding whitespace when comparing with the saved Note, as the server trims it", () => {
    const draft = describeNoteDraft({
      draft: `  ${saved.body}\n`,
      saved,
      saving: false,
    });

    expect(draft.canSave).toBe(false);
    expect(draft.status.kind).toBe("saved");
  });

  it("reports an edit to the saved Note as unsaved", () => {
    const draft = describeNoteDraft({
      draft: `${saved.body} And constraints.`,
      saved,
      saving: false,
    });

    expect(draft.canSave).toBe(true);
    expect(draft.status).toEqual({ kind: "unsaved" });
  });

  it("will not save whitespace alone", () => {
    const draft = describeNoteDraft({
      draft: "   \n ",
      saved: null,
      saving: false,
    });

    expect(draft.canSave).toBe(false);
    expect(draft.status).toEqual({ kind: "blank" });
  });

  it("reports clearing a saved Note as unsaved, but cannot save an empty Note", () => {
    const draft = describeNoteDraft({ draft: "", saved, saving: false });

    expect(draft.canSave).toBe(false);
    expect(draft.status).toEqual({ kind: "unsaved" });
  });

  it("flags a draft over the limit and will not save it", () => {
    const draft = describeNoteDraft({
      draft: "x".repeat(2001),
      saved: null,
      saving: false,
    });

    expect(draft.tooLong).toBe(true);
    expect(draft.canSave).toBe(false);
    expect(draft.length).toBe(2001);
  });

  it("accepts a draft exactly at the limit", () => {
    const draft = describeNoteDraft({
      draft: "x".repeat(2000),
      saved: null,
      saving: false,
    });

    expect(draft.tooLong).toBe(false);
    expect(draft.canSave).toBe(true);
  });

  it("reports saving, and blocks a second save, while a save is in flight", () => {
    const draft = describeNoteDraft({
      draft: "A first thought",
      saved: null,
      saving: true,
      error: "an earlier failure",
    });

    expect(draft.canSave).toBe(false);
    expect(draft.status).toEqual({ kind: "saving" });
  });

  it("reports the server's error ahead of the draft's state", () => {
    const draft = describeNoteDraft({
      draft: "A first thought",
      saved,
      saving: false,
      error: "Your note is over 2,000 characters, so it was not saved.",
    });

    expect(draft.status).toEqual({
      kind: "error",
      message: "Your note is over 2,000 characters, so it was not saved.",
    });
    expect(draft.canSave).toBe(true);
  });
});
