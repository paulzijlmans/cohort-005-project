import { getCommentById } from "./lib/thread";
import { computeResult, getQuizById } from "./lib/quiz";
import { markLessonComplete } from "./lib/progress";

export {
  lessonRef,
  loadLessonPage,
  type LessonParams,
} from "./lib/load-lesson-page";

/**
 * The lesson page's data: everything the lesson viewer route reads and writes
 * that is not owned by another module (comments, Bookmarks, Notes, permissions).
 */
export const lessonPage = {
  /** Marks the lesson completed for this Person, creating progress if needed. */
  markComplete(userId: number, lessonId: number) {
    markLessonComplete(userId, lessonId);
  },

  /** True when the comment exists and belongs to this lesson. */
  commentIsOnLesson(commentId: number, lessonId: number) {
    return getCommentById(commentId)?.lessonId === lessonId;
  },

  /** True when the quiz exists and is attached to this lesson. */
  quizIsOnLesson(quizId: number, lessonId: number) {
    return getQuizById(quizId)?.lessonId === lessonId;
  },

  /** Scores and records an attempt. Null when the quiz could not be scored. */
  submitQuiz(
    userId: number,
    quizId: number,
    selectedAnswers: Record<number, number>
  ) {
    return computeResult(userId, quizId, selectedAnswers);
  },
};
