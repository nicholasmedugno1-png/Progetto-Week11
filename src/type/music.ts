export interface Track {
  id: number;
  title: string;
  artist: string;
  artistUrl?: string;
  album: string;
  albumId?: number;
  coverUrl: string;
  previewUrl?: string;
  durationSec?: number;
}