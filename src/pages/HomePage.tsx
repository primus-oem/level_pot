import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import videoStore from "../app/VideoStore";
import VideoCard from "../components/VideoCard";
import Loader from "../components/Loader";
import styles from "../styles/Home.module.scss";
import { fetchVideos } from "../lib/api";

const HomePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadVideos() {
      const videos = await fetchVideos(5);
      videoStore.setVideos(videos);
      setLoading(false);
    }
    loadVideos();
  }, []);

  return (
    <div className={styles.homeContainer}>
      {loading ? (
        <Loader />
      ) : (
        <div className={styles.videoGrid}>
          {videoStore.videos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onClick={() => {
                videoStore.setCurrentVideo(video.id);
                navigate(`/video/${video.id}`);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;
