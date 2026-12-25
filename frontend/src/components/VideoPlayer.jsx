import { videoMp4 } from "../utils/media";

export default function VideoPlayer({ src, poster, className = "" }) {
  return (
    <video key={src} controls playsInline preload="metadata" poster={poster} className={className}>
      {/* The browser tries the compatible MP4 first, then the original file */}
      <source src={videoMp4(src)} type="video/mp4" />
      <source src={src} />
      Your browser cannot play this video.
    </video>
  );
}