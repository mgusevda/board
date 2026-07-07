import { FormEvent, useState } from "react";
import { addComment, Comment } from "../api/comments";
import { formatUtcTime } from "../lib/formatUtc";

interface CommentsPanelProps {
  ticketId: number;
  comments: Comment[];
  onCommentAdded: (comment: Comment) => void;
}

export function CommentsPanel({ ticketId, comments, onCommentAdded }: CommentsPanelProps) {
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim()) {
      setError("Comment must not be empty");
      return;
    }
    setPosting(true);
    setError(null);
    try {
      const comment = await addComment(ticketId, draft);
      onCommentAdded(comment);
      setDraft("");
    } catch {
      setError("Failed to post comment");
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="comments-panel">
      <div className="comments-panel__header">
        <span>Comments</span>
        <span>{comments.length}</span>
      </div>

      <div className="comments-panel__list">
        {comments.length === 0 && (
          <p className="comments-panel__empty">No comments yet</p>
        )}
        {comments.map((comment) => (
          <div key={comment.id} className="comment">
            <div className="comment__meta">
              <span className="comment__author">{comment.author_email}</span>
              <span className="comment__time">{formatUtcTime(comment.created_at)}</span>
            </div>
            <p className="comment__body">{comment.body}</p>
          </div>
        ))}
      </div>

      <form className="comments-panel__add" onSubmit={handleSubmit}>
        <span className="field__label">Add comment</span>
        <textarea
          rows={3}
          placeholder="Write a comment..."
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        {error && <p className="field-error">{error}</p>}
        <button type="submit" className="button button--primary" disabled={posting}>
          {posting ? "Posting…" : "Post comment"}
        </button>
      </form>
    </div>
  );
}
