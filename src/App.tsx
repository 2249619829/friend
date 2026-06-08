import { useState } from "react";
import { MomentComposer } from "./components/MomentComposer";
import { MomentFeedItem } from "./components/MomentFeedItem";
import { ProfileCover } from "./components/ProfileCover";
import { demoUsers } from "./data/demoData";
import {
  addComment,
  createMoment,
  loadMoments,
  removeComment,
  toggleLike
} from "./services/momentService";
import type { Moment } from "./types/moment";

export default function App() {
  const [moments, setMoments] = useState<Moment[]>(() => loadMoments());
  const currentUser = demoUsers.current;

  const handlePublish = (content: string, images: string[]) => {
    setMoments((current) => createMoment(current, { author: currentUser, content, images }));
  };

  const handleToggleLike = (postId: string) => {
    setMoments((current) => toggleLike(current, postId, currentUser));
  };

  const handleAddComment = (postId: string, content: string) => {
    setMoments((current) => addComment(current, postId, currentUser, content));
  };

  const handleRemoveComment = (postId: string, commentId: string) => {
    setMoments((current) => removeComment(current, postId, commentId, currentUser));
  };

  return (
    <main className="app-shell">
      <section className="phone-frame" aria-label="朋友圈页面">
        <ProfileCover user={currentUser} />
        <MomentComposer currentUser={currentUser} onPublish={handlePublish} />
        <section className="feed" aria-label="朋友圈动态">
          {moments.map((moment) => (
            <MomentFeedItem
              key={moment.id}
              moment={moment}
              currentUser={currentUser}
              onAddComment={handleAddComment}
              onRemoveComment={handleRemoveComment}
              onToggleLike={handleToggleLike}
            />
          ))}
        </section>
      </section>
    </main>
  );
}
