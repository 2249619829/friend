import { Heart, MessageCircle, MoreHorizontal, Trash2 } from "lucide-react";
import { FormEvent, useState } from "react";
import type { Moment, User } from "../types/moment";
import { formatMomentTime } from "../utils/time";
import { InteractionBox } from "./InteractionBox";
import { MediaGrid } from "./MediaGrid";

type MomentFeedItemProps = {
  moment: Moment;
  currentUser: User;
  onToggleLike: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  onOpenProfile: (user: User) => void;
  onRemoveMoment: (postId: string) => void;
  onRemoveComment: (postId: string, commentId: string) => void;
};

export function MomentFeedItem({
  currentUser,
  moment,
  onAddComment,
  onOpenProfile,
  onRemoveMoment,
  onRemoveComment,
  onToggleLike
}: MomentFeedItemProps) {
  const [isActionOpen, setIsActionOpen] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [comment, setComment] = useState("");
  const hasLiked = moment.likes.includes(currentUser.name);
  const canDeleteMoment = moment.author.id === currentUser.id;

  const handleCommentSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!comment.trim()) {
      return;
    }
    onAddComment(moment.id, comment);
    setComment("");
    setIsCommenting(false);
  };

  return (
    <article className="moment-card">
      <button
        className="avatar-button"
        type="button"
        aria-label={`查看${moment.author.name}的朋友圈`}
        onClick={() => onOpenProfile(moment.author)}
      >
        <img className="moment-avatar" src={moment.author.avatar} alt="" />
      </button>
      <div className="moment-content">
        <div className="moment-header">
          <strong>{moment.author.name}</strong>
          <div className="moment-action-wrap">
            <button
              className="more-button"
              type="button"
              aria-label="更多操作"
              onClick={() => setIsActionOpen((value) => !value)}
            >
              <MoreHorizontal size={21} strokeWidth={2.4} />
            </button>
            {isActionOpen ? (
              <div className="action-popover">
                <button
                  type="button"
                  onClick={() => {
                    onToggleLike(moment.id);
                    setIsActionOpen(false);
                  }}
                >
                  <Heart size={18} />
                  {hasLiked ? "取消赞" : "赞"}
                </button>
                <span aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => {
                    setIsCommenting(true);
                    setIsActionOpen(false);
                  }}
                >
                  <MessageCircle size={18} />
                  评论
                </button>
                {canDeleteMoment ? (
                  <>
                    <span aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => {
                        onRemoveMoment(moment.id);
                        setIsActionOpen(false);
                      }}
                    >
                      <Trash2 size={18} />
                      删除
                    </button>
                  </>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
        <p className="moment-text">{moment.content}</p>
        <MediaGrid images={moment.images} />
        <time className="moment-time" dateTime={moment.createdAt}>
          {formatMomentTime(moment.createdAt)}
        </time>
        <InteractionBox currentUser={currentUser} moment={moment} onRemoveComment={onRemoveComment} />
        {isCommenting ? (
          <form className="comment-form" onSubmit={handleCommentSubmit}>
            <input
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="评论"
              autoFocus
            />
            <button type="submit">发送评论</button>
          </form>
        ) : null}
      </div>
    </article>
  );
}
