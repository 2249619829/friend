import { Camera, ChevronLeft } from "lucide-react";
import { coverImage } from "../data/demoData";
import type { User } from "../types/moment";

type ProfileCoverProps = {
  user: User;
  canGoBack?: boolean;
  onBack?: () => void;
};

export function ProfileCover({ canGoBack = false, onBack, user }: ProfileCoverProps) {
  return (
    <header className="profile-cover">
      <img className="cover-image" src={coverImage} alt="" />
      <div className="cover-topbar">
        <button
          className="icon-button cover-icon"
          type="button"
          aria-label={canGoBack ? "返回朋友圈" : "返回"}
          onClick={onBack}
        >
          <ChevronLeft size={28} strokeWidth={2.2} />
        </button>
        <h1>朋友圈</h1>
        <button className="icon-button cover-icon" type="button" aria-label="拍照发布">
          <Camera size={25} strokeWidth={2.1} />
        </button>
      </div>
      <div className="cover-profile">
        <div className="cover-copy">
          <strong>{user.name}</strong>
          <span>遇见美好，记录生活</span>
        </div>
        <img className="cover-avatar" src={user.avatar} alt={`${user.name}头像`} />
      </div>
    </header>
  );
}
