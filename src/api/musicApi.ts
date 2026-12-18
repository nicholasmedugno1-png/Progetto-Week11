import type { Track } from "../type/music";

const BASE_URL = "https://striveschool-api.herokuapp.com/api/deezer";
const REQUEST_TIMEOUT_MS = 8000;
const FALLBACK_COVER =
  "https://placehold.co/300x300/212529/ffffff?text=No+Cover";

export class MusicApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "MusicApiError";
    this.status = status;
  }
}

export interface AlbumDetail {
  id: number;
  title: string;
  artist: string;
  artistUrl?: string;
  coverUrl: string;
  releaseDate?: string;
  tracks: Track[];
}

function getHttpErrorMessage(status: number): string {
  if (status === 404) return "Risorsa musicale non trovata (404).";
  if (status === 429) {
    return "Troppe richieste verso il servizio musicale. Riprova tra poco (429).";
  }
  if (status >= 500) {
    return `Il servizio musicale ha risposto con un errore del server (${status}).`;
  }
  return `Errore di comunicazione con il servizio musicale (${status}).`;
}

function mapDeezerTrack(item: any): Track {
  return {
    id: item.id,
    title: item.title,
    artist: item.artist?.name ?? "Artista sconosciuto",
    artistUrl: item.artist?.link,
    album: item.album?.title ?? "Singolo / Album",
    albumId: item.album?.id,
    coverUrl:
      item.album?.cover_medium ?? item.album?.cover_big ?? FALLBACK_COVER,
    previewUrl: item.preview,
    durationSec: item.duration,
  };
}

// Helper unico per chiamate GET con timeout e gestione errori
async function fetchDeezerJson(path: string): Promise<any> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

  try {
    const res = await fetch(`${BASE_URL}${path}`, { signal: controller.signal });

    if (!res.ok) {
      throw new MusicApiError(getHttpErrorMessage(res.status), res.status);
    }

    return await res.json();
  } catch (err) {
    if (err instanceof MusicApiError) throw err;

    if (err instanceof DOMException && err.name === "AbortError") {
      throw new MusicApiError(
        "La richiesta ha impiegato troppo tempo. Controlla la connessione e riprova."
      );
    }

    if (err instanceof TypeError) {
      throw new MusicApiError(
        "Errore di rete o connessione assente durante la richiesta."
      );
    }

    throw new MusicApiError("Si è verificato un errore imprevisto.");
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function searchTracks(query: string): Promise<Track[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const json = await fetchDeezerJson(
    `/search?q=${encodeURIComponent(trimmed)}`
  );

  if (!json || !Array.isArray(json.data)) {
    throw new MusicApiError("Formato dei dati ricevuto non valido.");
  }

  return json.data
    .filter((item: any) => Boolean(item && item.id && item.title))
    .map(mapDeezerTrack);
}

export async function getAlbumById(
  albumId: string | number
): Promise<AlbumDetail> {
  const normalizedId = String(albumId).trim();
  if (!normalizedId) {
    throw new MusicApiError("ID album non valido.");
  }

  const json = await fetchDeezerJson(
    `/album/${encodeURIComponent(normalizedId)}`
  );

  if (!json || !json.id || !json.title) {
    throw new MusicApiError("Formato dei dati dell'album non valido.");
  }

  const coverUrl: string =
    json.cover_medium ?? json.cover_big ?? json.cover ?? FALLBACK_COVER;
  const artistName: string = json.artist?.name ?? "Artista sconosciuto";
  const artistUrl: string | undefined = json.artist?.link;
  const rawTracks: any[] = Array.isArray(json.tracks?.data)
    ? json.tracks.data
    : [];

  const tracks: Track[] = rawTracks
    .filter((item: any) => Boolean(item && item.id && item.title))
    .map((item: any) =>
      mapDeezerTrack({
        ...item,
        artist: item.artist ?? { name: artistName, link: artistUrl },
        album: {
          id: json.id,
          title: json.title,
          cover_medium: item.album?.cover_medium ?? coverUrl,
          cover_big: item.album?.cover_big ?? coverUrl,
        },
      })
    );

  return {
    id: json.id,
    title: json.title,
    artist: artistName,
    artistUrl,
    coverUrl,
    releaseDate: json.release_date,
    tracks,
  };
}