import { useEffect, useRef, useState, useCallback, type MouseEvent } from "react";
import { observer } from "mobx-react-lite";
import { FaPlay, FaPause, FaStepForward, FaForward, FaBackward, FaExpand } from "react-icons/fa";
import Hls from "hls.js";
import styles from "../styles/VideoPlayer.module.scss";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  onNext?: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = observer(({ src, poster, onNext }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [dragTime, setDragTime] = useState<number | null>(null);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [bufferedRanges, setBufferedRanges] = useState<Array<{ start: number; end: number }>>([]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let hls: Hls | null = null;
    if (Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
    }
    // Always try to play after metadata/canplay
    const tryAutoPlay = () => {
      video.play().catch(() => {});
    };
    video.addEventListener("loadedmetadata", tryAutoPlay);
    video.addEventListener("canplay", tryAutoPlay);
    return () => {
      if (hls) hls.destroy();
      video.removeEventListener("loadedmetadata", tryAutoPlay);
      video.removeEventListener("canplay", tryAutoPlay);
    };
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => setCurrentTime(video.currentTime);
    const onLoadedMetadata = () => setDuration(video.duration);
    const onProgress = () => {
      const ranges: Array<{ start: number; end: number }> = [];
      for (let i = 0; i < video.buffered.length; i++) {
        ranges.push({ start: video.buffered.start(i), end: video.buffered.end(i) });
      }
      setBufferedRanges(ranges);
    };
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("progress", onProgress);
    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("progress", onProgress);
    };
  }, [src]);

  useEffect(() => {
    let timeout: number;
    const show = () => {
      setShowControls(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setShowControls(false), 3000);
    };
    const wrapper = videoRef.current?.parentElement;
    if (wrapper) {
      wrapper.addEventListener("mousemove", show);
      wrapper.addEventListener("touchstart", show);
    }
    return () => {
      if (wrapper) {
        wrapper.removeEventListener("mousemove", show);
        wrapper.removeEventListener("touchstart", show);
      }
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!videoRef.current) return;
      if (e.code === "Space") {
        e.preventDefault();
        handlePlayPause();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        handleSkipForward();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        handleSkipBackward();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const handlePlayPause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play();
    else video.pause();
  }, []);

  const handleVideoClick = () => {
    handlePlayPause();
  };

  const handleSkipForward = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.min(video.duration, video.currentTime + 10);
  }, []);

  const handleSkipBackward = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(0, video.currentTime - 10);
  }, []);

  const getTimelinePercent = (clientX: number): number => {
    const bar = timelineRef.current;
    if (!bar || !duration) return 0;
    const rect = bar.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };
  const handleTimelineMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    setDragging(true);
    const percent = getTimelinePercent(e.clientX);
    setDragTime(percent * duration);
  };
  const handleTimelineMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (dragging) {
      const percent = getTimelinePercent(e.clientX);
      setDragTime(percent * duration);
    } else {
      const percent = getTimelinePercent(e.clientX);
      setHoverTime(percent * duration);
    }
  };
  const handleTimelineMouseUp = (e: MouseEvent<HTMLDivElement>) => {
    if (dragging) {
      setDragging(false);
      const percent = getTimelinePercent(e.clientX);
      if (videoRef.current) {
        videoRef.current.currentTime = percent * duration;
      }
      setDragTime(null);
    }
  };
  const handleTimelineMouseLeave = () => {
    setHoverTime(null);
    setDragging(false);
    setDragTime(null);
  };
  const handleTimelineClick = (e: MouseEvent<HTMLDivElement>) => {
    const percent = getTimelinePercent(e.clientX);
    if (videoRef.current) {
      videoRef.current.currentTime = percent * duration;
    }
  };

  const handleFullscreen = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!isFullscreen) {
      if (video.requestFullscreen) video.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, [isFullscreen]);

  const formatTime = (sec: number) => {
    if (!sec || isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const timelineValue = dragging && dragTime !== null ? dragTime : currentTime;
  const timelinePercent = duration ? (timelineValue / duration) * 100 : 0;
  const hoverPercent = hoverTime !== null && duration ? (hoverTime / duration) * 100 : null;

  useEffect(() => {
    let frame: number;
    const update = () => {
      if (!dragging) {
        setCurrentTime(videoRef.current?.currentTime || 0);
      }
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [dragging]);

  return (
    <div className={styles.playerWrapper}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className={styles.videoElement}
        tabIndex={0}
        autoPlay
        playsInline
        muted
        onClick={handleVideoClick}
      />

      <div className={showControls || !isPlaying ? styles.controlsOverlay : styles.controlsOverlayHidden}>
        <div
          ref={timelineRef}
          className={styles.timelineContainer}
          style={{ cursor: "pointer" }}
          onMouseDown={handleTimelineMouseDown}
          onMouseMove={handleTimelineMouseMove}
          onMouseUp={handleTimelineMouseUp}
          onMouseLeave={handleTimelineMouseLeave}
          onClick={handleTimelineClick}
        >
          <div className={styles.timelineBar}>
            {bufferedRanges.map((range, i) => {
              const startPercent = duration ? (range.start / duration) * 100 : 0;
              const endPercent = duration ? (range.end / duration) * 100 : 0;
              return (
                <div
                  key={i}
                  className={styles.timelineBuffered}
                  style={{ left: `${startPercent}%`, width: `${endPercent - startPercent}%` }}
                />
              );
            })}
            <div className={styles.timelinePlayed} style={{ width: `${timelinePercent}%` }} />
            {hoverPercent !== null && (
              <div className={styles.timelineHover} style={{ left: `${hoverPercent}%` }} />
            )}
            <div className={styles.timelineThumb} style={{ left: `${timelinePercent}%` }} />
          </div>

          {(dragging || hoverTime !== null) && (
            <div
              className={styles.timelinePreview}
              style={{ left: `${hoverPercent !== null ? hoverPercent : timelinePercent}%` }}
            >
              {formatTime(hoverTime !== null ? hoverTime : timelineValue)}
            </div>
          )}
        </div>
        <div className={styles.leftControls}>
          <button className={styles.controlBtn} onClick={handleSkipBackward} aria-label="Back 10 seconds">
            <FaBackward />
          </button>
          <button className={styles.controlBtn} onClick={handlePlayPause} aria-label="Play/Pause">
            {isPlaying ? <FaPause /> : <FaPlay />}
          </button>
          <button className={styles.controlBtn} onClick={handleSkipForward} aria-label="Forward 10 seconds">
            <FaForward />
          </button>
          <button className={styles.controlBtn} onClick={onNext} aria-label="Next Video">
            <FaStepForward />
          </button>
        </div>
        <div className={styles.rightControls}>
          <div className={styles.timelineLabels}>
            <span className={styles.timeLabel}>{formatTime(timelineValue)}</span>
            <span className={styles.timeLabel}>/ {formatTime(duration)}</span>
          </div>
          <button className={styles.controlBtn} onClick={handleFullscreen} aria-label="Fullscreen">
            <FaExpand />
          </button>
        </div>
      </div>
    </div>
  );
});

export default VideoPlayer;
