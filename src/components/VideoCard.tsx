import React from "react";
import styles from "../styles/VideoCard.module.scss";
import type { Video } from "../store/videoStore";

interface VideoCardProps {
  video: Video;
  onClick: (id: string) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, onClick }) => {
  return (
    <div className={styles.card} onClick={() => onClick(video.id)}>
      <img src={video.thumbnail} alt={video.title} width={320} height={180} className={styles.thumbnail} />
      <div className={styles.info}>
        <h3>{video.title}</h3>
        <p>{video.description}</p>
      </div>
    </div>
  );
};

export default VideoCard;
