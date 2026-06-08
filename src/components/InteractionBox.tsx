import { Heart } from "lucide-react";
import type { Moment, User } from "../types/moment";

type InteractionBoxProps = {
  moment: Moment;
  currentUser: User;
  onRemoveComment: (postId: string, commentId: string) => void;
};

export function InteractionBox({ currentUser, moment, onRemoveComment }: InteractionBoxProps) {
  if (moment.likes.length === 0 && moment.comments.length === 0) {
    return null;
  }

  return (
    <div className="interaction-box">
      {moment.likes.length > 0 ? (
        <div className="likes-row">
          <Heart size={15} strokeWidth={1.9} />
          <span>{moment.likes.join("，")}</span>
        </div>
      ) : null}
      {moment.comments.length > 0 ? (
        <div className="comments-list">
          {moment.comments.map((comment) => (
            <p key={comment.id}>
              <strong>{comment.author}：</strong>
              <span>{comment.content}</span>
              {comment.authorId === currentUser.id ? (
                <button type="button" onClick={() => onRemoveComment(moment.id, comment.id)}>
                  删除
                </button>
              ) : null}
            </p>
          ))}
        </div>
      ) : null}
    </div>
  );
}
