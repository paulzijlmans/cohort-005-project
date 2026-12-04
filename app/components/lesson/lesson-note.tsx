import { useState } from "react";
import { useFetcher } from "react-router";
import { CheckCircle2, Lock, NotebookPen } from "lucide-react";
import { describeNoteDraft, type NoteStatus } from "~/modules/lesson-notes";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Textarea } from "~/components/ui/textarea";
import { cn, formatRelativeTime } from "~/lib/utils";

/**
 * The Student's private Note on a Lesson. It shares its frame with the
 * Questions & Discussion card further down the page, so the two read as one
 * set of tools rather than two unrelated boxes.
 */
export function LessonNote({
  note,
}: {
  note: { body: string; updatedAt: string } | null;
}) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [body, setBody] = useState(note?.body ?? "");
  const draft = describeNoteDraft({
    draft: body,
    saved: note,
    saving: fetcher.state !== "idle",
    error: fetcher.data?.error,
  });

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <LessonNoteHeader />

        <fetcher.Form method="post" className="space-y-2">
          <input type="hidden" name="intent" value="save-note" />
          <Textarea
            name="body"
            rows={4}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Jot down what you want to remember from this lesson..."
            aria-label="Your notes"
          />

          <div className="flex items-center gap-3">
            <Button type="submit" size="sm" disabled={!draft.canSave}>
              {draft.status.kind === "saving" ? "Saving..." : "Save note"}
            </Button>

            <NoteStatusText status={draft.status} />

            <span
              className={cn(
                "ml-auto text-xs",
                draft.tooLong ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {draft.length} / {draft.max}
            </span>
          </div>
        </fetcher.Form>
      </CardContent>
    </Card>
  );
}

function LessonNoteHeader() {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <NotebookPen className="size-5 text-primary" />
        <h2 className="text-xl font-semibold">Your notes</h2>
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
        <Lock className="size-3" />
        Only you can see these
      </span>
    </div>
  );
}

function NoteStatusText({ status }: { status: NoteStatus }) {
  switch (status.kind) {
    case "error":
      return (
        <span role="alert" className="text-xs text-destructive">
          {status.message}
        </span>
      );
    case "unsaved":
      return (
        <span className="text-xs text-muted-foreground">Unsaved changes</span>
      );
    case "saved":
      return (
        <span
          suppressHydrationWarning
          className="flex items-center gap-1 text-xs text-muted-foreground"
        >
          <CheckCircle2 className="size-3.5 text-green-600" />
          Saved {formatRelativeTime(status.updatedAt)}
        </span>
      );
    case "saving":
    case "blank":
      return null;
  }
}
