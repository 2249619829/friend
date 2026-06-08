type MediaGridProps = {
  images: string[];
};

export function MediaGrid({ images }: MediaGridProps) {
  if (images.length === 0) {
    return null;
  }

  return (
    <div className={`media-grid media-count-${images.length}`} aria-label="动态图片">
      {images.slice(0, 9).map((image, index) => (
        <button className="media-tile" key={`${image}-${index}`} type="button">
          <img src={image} alt={`动态图片 ${index + 1}`} />
        </button>
      ))}
    </div>
  );
}
