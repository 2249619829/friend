import { ImagePlus, X } from "lucide-react";
import { ChangeEvent, FormEvent, useRef, useState } from "react";
import type { NewMomentInput, User } from "../types/moment";

type MomentComposerProps = {
  currentUser: User;
  onPublish: (input: NewMomentInput) => Promise<void>;
};

type SelectedImage = {
  file: File;
  previewUrl: string;
};

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result)));
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(file);
  });

export function MomentComposer({ currentUser, onPublish }: MomentComposerProps) {
  const [content, setContent] = useState("");
  const [images, setImages] = useState<SelectedImage[]>([]);
  const [visibility, setVisibility] = useState<NewMomentInput["visibility"]>("FRIENDS");
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canPublish = content.trim().length > 0 || images.length > 0;

  const handleImagesChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, 9 - images.length);
    const selectedImages = await Promise.all(
      files.map(async (file) => ({
        file,
        previewUrl: await readFileAsDataUrl(file)
      }))
    );
    setImages((current) => [...current, ...selectedImages].slice(0, 9));
    event.target.value = "";
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canPublish || isPublishing) {
      return;
    }

    setIsPublishing(true);
    try {
      await onPublish({ content, images: images.map((image) => image.file), visibility });
      setContent("");
      setImages([]);
      setVisibility("FRIENDS");
      setIsExpanded(false);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <form className={`composer ${isExpanded ? "composer-expanded" : ""}`} onSubmit={handleSubmit}>
      <img className="composer-avatar" src={currentUser.avatar} alt="" />
      <div className="composer-body">
        <div className="composer-input-row">
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            onFocus={() => setIsExpanded(true)}
            placeholder="分享此刻..."
            rows={isExpanded ? 3 : 1}
          />
          <button
            className="image-picker"
            type="button"
            aria-label="选择图片"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus size={24} strokeWidth={1.8} />
          </button>
        </div>
        <input
          ref={fileInputRef}
          className="sr-only"
          type="file"
          accept="image/*"
          multiple
          onChange={handleImagesChange}
        />
        {images.length > 0 ? (
          <div className="composer-preview" aria-label="图片预览">
            {images.map((image, index) => (
              <figure key={`${image.file.name}-${image.previewUrl}`}>
                <img src={image.previewUrl} alt={`预览图片 ${index + 1}`} />
                <button
                  type="button"
                  aria-label={`移除图片 ${index + 1}`}
                  onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                >
                  <X size={14} />
                </button>
              </figure>
            ))}
          </div>
        ) : null}
        {isExpanded ? (
          <div className="composer-actions">
            <label className="visibility-control">
              <span>可见范围</span>
              <select
                value={visibility}
                onChange={(event) => setVisibility(event.target.value as NewMomentInput["visibility"])}
              >
                <option value="FRIENDS">好友可见</option>
                <option value="PRIVATE">仅自己可见</option>
              </select>
            </label>
            <button
              type="button"
              className="ghost-button"
              onClick={() => {
                setContent("");
                setImages([]);
                setVisibility("FRIENDS");
                setIsExpanded(false);
              }}
            >
              取消
            </button>
            <button className="publish-button" type="submit" disabled={!canPublish || isPublishing}>
              {isPublishing ? "发布中" : "发布"}
            </button>
          </div>
        ) : null}
      </div>
    </form>
  );
}
