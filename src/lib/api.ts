import type { Video } from '../store/videoStore';

const HLS_SOURCES = [
  'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
  'https://test-streams.mux.dev/tears-of-steel/playlist.m3u8',
  'https://mtoczko.github.io/hls-test-streams/test-program-time/playlist.m3u8',
  'https://ireplay.tv/test/blender.m3u8',
];

const FALLBACK_VIDEOS: Video[] = [
  {
    id: '1',
    title: 'Big Buck Bunny',
    description: 'Fallback: Famous Blender open movie demo in HLS format.',
    thumbnail: 'https://peach.blender.org/wp-content/uploads/title_anouncement.jpg',
    src: HLS_SOURCES[0],
  },
  {
    id: '2',
    title: 'Sintel Trailer',
    description: 'Fallback: Open source movie trailer from Blender Foundation.',
    thumbnail: 'https://durian.blender.org/wp-content/uploads/2010/05/sintel_poster.jpg',
    src: HLS_SOURCES[1],
  },
  {
    id: '3',
    title: 'Tears of Steel',
    description: 'Fallback: Blender Foundation open movie (sci-fi short).',
    thumbnail: 'https://mango.blender.org/wp-content/uploads/2013/05/tears_of_steel_poster.jpg',
    src: HLS_SOURCES[2],
  },
  {
    id: '4',
    title: 'Environment Documentary',
    description: 'Fallback: Demo video stream for adaptive bitrate test.',
    thumbnail: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca',
    src: HLS_SOURCES[3],
  },
  {
    id: '5',
    title: 'Parcour in Greece',
    description: 'Fallback: Demo video',
    thumbnail: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
    src: HLS_SOURCES[4],
  },
];

export async function fetchVideos(limit = 5): Promise<Video[]> {
  try {
    const res = await fetch('https://gist.githubusercontent.com/poudyalanil/ca84582cbeb4fc123a13290a586da925/raw/14a27bd0bcd0cd323b35ad79cf3b493dddf6216b/videos.json');
    if (!res.ok) throw new Error('API error');
    const items = await res.json();
    console.log('Fetched items:', items);
    if (!Array.isArray(items) || items.length < limit) throw new Error('Not enough items');
    return items.slice(0, limit).map((item, idx) => ({
      id: String(item.id),
      title: item.title,
      description: item.description,
      thumbnail: item.thumbnailUrl,
      src: HLS_SOURCES[idx % HLS_SOURCES.length],
      duration: item.duration,
      uploadTime: item.uploadTime,
      views: item.views,
      author: item.author,
      subscriber: item.subscriber,
      isLive: item.isLive,
    }));
  } catch (e) {
    console.error('Error fetching videos:', e);
    return FALLBACK_VIDEOS;
  }
}
