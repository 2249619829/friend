import { useEffect, useState } from "react";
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
  const [moments, setMoments] = useState<Moment[]>([]);
  const [error, setError] = useState("");
  const currentUser = demoUsers.current;

  useEffect(() => {
    let isMounted = true;

    loadMoments()
      .then((nextMoments) => {
        if (isMounted) {
          setMoments(nextMoments);
        }
      })
      .catch(() => {
        if (isMounted) {
          setError("朋友圈加载失败，请确认 Spring Boot 后端已启动");
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handlePublish = async (content: string, images: File[]) => {
    setMoments(await createMoment({ content, images }));
  };

  const handleToggleLike = async (postId: string) => {
    setMoments(await toggleLike(postId));
  };

  const handleAddComment = async (postId: string, content: string) => {
    setMoments(await addComment(postId, content));
  };

  const handleRemoveComment = async (postId: string, commentId: string) => {
    setMoments(await removeComment(postId, commentId));
  };

  return (
    <main className="app-shell">
      <section className="phone-frame" aria-label="朋友圈页面">
        <ProfileCover user={currentUser} />
        <MomentComposer currentUser={currentUser} onPublish={handlePublish} />
        {error ? <p className="load-error">{error}</p> : null}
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
