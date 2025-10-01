import { makeAutoObservable } from 'mobx';

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  src: string;
}

class VideoStore {
  videos: Video[] = [];
  currentVideoId: string | null = null;
  currentTime: number = 0;
  duration: number = 0;
  volume: number = 1;
  isPlaying: boolean = false;
  buffered: number = 0;
  isFullscreen: boolean = false;

  constructor() {
    makeAutoObservable(this);
  }

  setVideos(videos: Video[]) {
    this.videos = videos;
  }

  setCurrentVideo(id: string) {
    this.currentVideoId = id;
    this.currentTime = 0;
    this.duration = 0;
    this.isPlaying = false;
    this.buffered = 0;
  }

  setCurrentTime(time: number) {
    this.currentTime = time;
  }

  setDuration(duration: number) {
    this.duration = duration;
  }

  setVolume(volume: number) {
    this.volume = volume;
  }

  setPlaying(isPlaying: boolean) {
    this.isPlaying = isPlaying;
  }

  setBuffered(buffered: number) {
    this.buffered = buffered;
  }

  setFullscreen(isFullscreen: boolean) {
    this.isFullscreen = isFullscreen;
  }
}

const videoStore = new VideoStore();
export default videoStore;
