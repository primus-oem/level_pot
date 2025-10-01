import React from "react";
import { FaPlay, FaPause, FaStepForward, FaForward, FaBackward, FaExpand } from "react-icons/fa";
import styles from "../styles/Controls.module.scss";

interface ControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  handlePlayPause: () => void;
  handleSkipBackward: () => void;
  handleSkipForward: () => void;
  handleNext: () => void;
  handleSeek: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleFullscreen: () => void;
}

const formatTime = (sec: number) => {
  if (!sec || isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

const Controls: React.FC<ControlsProps> = ({
  isPlaying,
  currentTime,
  duration,
  handlePlayPause,
  handleSkipBackward,
  handleSkipForward,
  handleNext,
  handleSeek,
  handleFullscreen,
}) => (
  <div className={styles.controlsOverlay}>
    <button className={styles.controlBtn} onClick={handleSkipBackward} aria-label="Back 10 seconds">
      <FaBackward />
    </button>
    <button className={styles.controlBtn} onClick={handlePlayPause} aria-label="Play/Pause">
      {isPlaying ? <FaPause /> : <FaPlay />}
    </button>
    <button className={styles.controlBtn} onClick={handleSkipForward} aria-label="Forward 10 seconds">
      <FaForward />
    </button>
    <button className={styles.controlBtn} onClick={handleNext} aria-label="Next Video">
      <FaStepForward />
    </button>
    <input
      type="range"
      min={0}
      max={duration || 0}
      value={currentTime}
      onChange={handleSeek}
      className={styles.timeline}
    />
    <span className={styles.timeLabel}>
      {formatTime(currentTime)} / {formatTime(duration)}
    </span>
    <button className={styles.controlBtn} onClick={handleFullscreen} aria-label="Fullscreen">
      <FaExpand />
    </button>
  </div>
);

export default Controls;
