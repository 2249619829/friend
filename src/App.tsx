import { useEffect, useState } from "react";
import { MomentComposer } from "./components/MomentComposer";
import { MomentFeedItem } from "./components/MomentFeedItem";
import { ProfileCover } from "./components/ProfileCover";
import { demoUsers } from "./data/demoData";
import {
  addComment,
  createMoment,
  loadAlbum,
  loadMoments,
  removeMoment,
  removeComment,
  toggleLike
} from "./services/momentService";
import type { Moment, NewMomentInput, User } from "./types/moment";

type ViewState =
  | { type: "timeline"; user: User }
  | { type: "album"; user: User };

export default function App() {
  const [moments, setMoments] = useState<Moment[]>([]);
  const [error, setError] = useState("");
  const currentUser = demoUsers.current;
  const [view, setView] = useState<ViewState>({ type: "timeline", user: currentUser });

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

  const refreshView = async (nextView = view) => {
    if (nextView.type === "album") {
      setMoments(await loadAlbum(nextView.user.id));
      return;
    }
    setMoments(await loadMoments());
  };

  const openAlbum = async (user: User) => {
    const nextView: ViewState = { type: "album", user };
    setView(nextView);
    setMoments(await loadAlbum(user.id));
  };

  const returnToTimeline = async () => {
    const nextView: ViewState = { type: "timeline", user: currentUser };
    setView(nextView);
    setMoments(await loadMoments());
  };

  const handlePublish = async (input: NewMomentInput) => {
    setView({ type: "timeline", user: currentUser });
    setMoments(await createMoment(input));
  };

  const handleToggleLike = async (postId: string) => {
    const nextMoments = await toggleLike(postId);
    if (view.type === "album") {
      await refreshView();
      return;
    }
    setMoments(nextMoments);
  };

  const handleAddComment = async (postId: string, content: string) => {
    const nextMoments = await addComment(postId, content);
    if (view.type === "album") {
      await refreshView();
      return;
    }
    setMoments(nextMoments);
  };

  const handleRemoveComment = async (postId: string, commentId: string) => {
    const nextMoments = await removeComment(postId, commentId);
    if (view.type === "album") {
      await refreshView();
      return;
    }
    setMoments(nextMoments);
  };

  const handleRemoveMoment = async (postId: string) => {
    const nextMoments = await removeMoment(postId);
    if (view.type === "album") {
      await refreshView();
      return;
    }
    setMoments(nextMoments);
  };

  return (
    <main className="app-shell">
      <section className="phone-frame" aria-label="朋友圈页面">
        <ProfileCover user={view.user} canGoBack={view.type === "album"} onBack={returnToTimeline} />
        {view.type === "timeline" ? <MomentComposer currentUser={currentUser} onPublish={handlePublish} /> : null}
        {error ? <p className="load-error">{error}</p> : null}
        <section className="feed" aria-label="朋友圈动态">
          {moments.map((moment) => (
            <MomentFeedItem
              key={moment.id}
              moment={moment}
              currentUser={currentUser}
              onAddComment={handleAddComment}
              onOpenProfile={openAlbum}
              onRemoveComment={handleRemoveComment}
              onRemoveMoment={handleRemoveMoment}
              onToggleLike={handleToggleLike}
            />
          ))}
        </section>
      </section>
    </main>
  );
}
