import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { observer } from "mobx-react-lite";
import videoStore from "../app/VideoStore";
import VideoPlayer from "../components/VideoPlayer";
import styles from "../styles/VideoPage.module.scss";
import { getVideos } from "../lib/_mockApi";

const VideoPage = observer(() => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    if (videoStore.videos.length === 0) {
      videoStore.setVideos(getVideos());
    }
    if (id) {
      videoStore.setCurrentVideo(id);
    }
  }, [id]);

  const video = videoStore.videos.find((v) => v.id === id);

  if (!video) return <div>Video not found</div>;

  const handleNext = () => {
    const idx = videoStore.videos.findIndex((v) => v.id === id);
    const nextIdx = (idx + 1) % videoStore.videos.length;
    const nextVideo = videoStore.videos[nextIdx];
    if (nextVideo) {
      videoStore.setCurrentVideo(nextVideo.id);
      navigate(`/video/${nextVideo.id}`);
    }
  };

  return (
    <div className={styles.videoPageContainer}>
      <div className={styles.mainContent}>
        <VideoPlayer src={video.src} poster={video.thumbnail} onNext={handleNext} />
        <div className={styles.videoInfo}>
          <h2>{video.title}</h2>
        </div>
      </div>
      <aside className={styles.sidebar}>
        <h2>Suggested Videos</h2>
        {videoStore.videos
          .filter((v) => v.id !== video.id)
          .map((v) => (
            <div
              key={v.id}
              className={styles.suggestedVideo}
              onClick={() => {
                videoStore.setCurrentVideo(v.id);
                navigate(`/video/${v.id}`);
              }}
            >
              <img src={v.thumbnail} alt={v.title} width={64} height={36} />
              <div>{v.title}</div>
            </div>
          ))}
      </aside>
    </div>
  );
});

export default VideoPage;
