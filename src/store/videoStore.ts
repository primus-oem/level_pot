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

  constructor() {
    makeAutoObservable(this);
  }

  setVideos(videos: Video[]) {
    this.videos = videos;
    if (videos.length > 0 && !this.currentVideoId) {
      this.currentVideoId = videos[0].id;
    }
  }

  setCurrentVideo(id: string) {
    this.currentVideoId = id;
  }

  playNext() {
    const next = this.nextVideo;
    if (next) this.currentVideoId = next.id;
  }

  get currentVideo(): Video | null {
    return this.videos.find(v => v.id === this.currentVideoId) || this.videos[0] || null;
  }

  get nextVideo(): Video | null {
    if (!this.currentVideoId || this.videos.length === 0) return null;
    const idx = this.videos.findIndex(v => v.id === this.currentVideoId);
    if (idx === -1) return null;
    const nextIdx = (idx + 1) % this.videos.length;
    return this.videos[nextIdx];
  }
}

export const videoStore = new VideoStore();
