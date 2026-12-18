import type { Track } from "../type/music";

const BASE_URL = "https://striveschool-api.herokuapp.com/api/deezer";
const FALLBACK_COVER =
  "https://placehold.co/300x300/212529/ffffff?text=No+Cover";

export interface AlbumDetail {
  id: number;
  title: string;
  artist: string;
  artistId?: number;
  artistUrl?: string;
  coverUrl: string;
  releaseDate?: string;
  tracks: Track[];
}

export interface ArtistDetail {
  id: number;
  name: string;
  pictureUrl: string;
  artistUrl?: string;
  nbFan?: number;
  tracks: Track[];
}

// Unica funzione fetch condivisa per tutte le chiamate all'API
async function fetchDeezerJson(path: string): Promise<any> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) {
    throw new Error(`Errore API (${res.status})`);
  }
  return res.json();
}

function mapDeezerTrack(
  item: any,
  fallbackAlbum?: { id: number; title: string; coverUrl: string },
  fallbackArtist?: { id?: number; name: string; link?: string }
): Track {
  return {
    id: item.id,
    title: item.title,
    artist: item.artist?.name ?? fallbackArtist?.name ?? "Artista sconosciuto",
    artistId: item.artist?.id ?? fallbackArtist?.id,
    artistUrl: item.artist?.link ?? fallbackArtist?.link,
    album: item.album?.title ?? fallbackAlbum?.title ?? "Singolo / Album",
    albumId: item.album?.id ?? fallbackAlbum?.id,
    coverUrl:
      item.album?.cover_medium ??
      item.album?.cover_big ??
      fallbackAlbum?.coverUrl ??
      FALLBACK_COVER,
    previewUrl: item.preview,
    durationSec: item.duration,
  };
}

export async function searchTracks(query: string): Promise<Track[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const json = await fetchDeezerJson(
    `/search?q=${encodeURIComponent(trimmed)}`
  );

  if (!Array.isArray(json?.data)) return [];

  return json.data
    .filter((item: any) => item?.id && item?.title)
    .map((item: any) => mapDeezerTrack(item));
}

export async function getAlbumById(
  albumId: string | number
): Promise<AlbumDetail> {
  const normalizedId = String(albumId).trim();
  if (!normalizedId) {
    throw new Error("ID album non valido.");
  }

  const json = await fetchDeezerJson(
    `/album/${encodeURIComponent(normalizedId)}`
  );

  if (!json?.id || !json?.title) {
    throw new Error("Album non trovato.");
  }

  const coverUrl =
    json.cover_medium ?? json.cover_big ?? json.cover ?? FALLBACK_COVER;
  const artistInfo = {
    id: json.artist?.id,
    name: json.artist?.name ?? "Artista sconosciuto",
    link: json.artist?.link,
  };
  const albumInfo = {
    id: json.id,
    title: json.title,
    coverUrl,
  };

  const rawTracks = Array.isArray(json.tracks?.data) ? json.tracks.data : [];
  const tracks = rawTracks
    .filter((item: any) => item?.id && item?.title)
    .map((item: any) => mapDeezerTrack(item, albumInfo, artistInfo));

  return {
    id: json.id,
    title: json.title,
    artist: artistInfo.name,
    artistId: artistInfo.id,
    artistUrl: artistInfo.link,
    coverUrl,
    releaseDate: json.release_date,
    tracks,
  };
}

export async function getArtistById(
  artistId: string | number
): Promise<ArtistDetail> {
  const normalizedId = String(artistId).trim();
  if (!normalizedId) {
    throw new Error("ID artista non valido.");
  }

  const artistJson = await fetchDeezerJson(
    `/artist/${encodeURIComponent(normalizedId)}`
  );

  if (!artistJson?.id || !artistJson?.name) {
    throw new Error("Artista non trovato.");
  }

  const pictureUrl =
    artistJson.picture_medium ??
    artistJson.picture_big ??
    artistJson.picture ??
    FALLBACK_COVER;

  const artistInfo = {
    id: artistJson.id,
    name: artistJson.name,
    link: artistJson.link,
  };

  let tracks: Track[] = [];
  try {
    const topJson = await fetchDeezerJson(
      `/artist/${encodeURIComponent(normalizedId)}/top?limit=15`
    );
    if (Array.isArray(topJson?.data)) {
      tracks = topJson.data
        .filter((item: any) => item?.id && item?.title)
        .map((item: any) => mapDeezerTrack(item, undefined, artistInfo));
    }
  } catch {
    tracks = [];
  }

  return {
    id: artistJson.id,
    name: artistJson.name,
    pictureUrl,
    artistUrl: artistJson.link,
    nbFan: artistJson.nb_fan,
    tracks,
  };
}