export interface Track {
  id: number;
  title: string;
  artist: string;
  artistId?: number;
  artistUrl?: string;
  album: string;
  albumId?: number;
  coverUrl: string;
  previewUrl?: string;
  durationSec?: number;
}