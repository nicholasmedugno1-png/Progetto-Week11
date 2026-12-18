import { useEffect, useMemo, useState } from "react";
import { Button, Col, Row, Spinner } from "react-bootstrap";
import { useSearchParams } from "react-router";
import { searchTracks } from "../api/musicApi";
import { AlbumCard, type AlbumCardData } from "../components/AlbumCard";
import { ArtistCard, type ArtistCardData } from "../components/ArtistCard";
import { TrackList } from "../components/TrackList";
import type { Track } from "../type/music";

type SearchFilter = "all" | "tracks" | "artists" | "albums";

const FILTER_OPTIONS: { value: SearchFilter; label: string }[] = [
  { value: "all", label: "Tutti" },
  { value: "tracks", label: "Brani" },
  { value: "artists", label: "Artisti" },
  { value: "albums", label: "Album" },
];

function extractUnique<T>(
  tracks: Track[],
  getKey: (track: Track) => string,
  mapItem: (track: Track) => T
): T[] {
  const map = new Map<string, T>();
  for (const track of tracks) {
    const key = getKey(track);
    if (key && !map.has(key)) {
      map.set(key, mapItem(track));
    }
  }
  return Array.from(map.values());
}

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();

  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<SearchFilter>("all");

  useEffect(() => {
    if (!query) {
      setResults([]);
      setLoading(false);
      return;
    }

    let isCancelled = false;

    async function load() {
      setLoading(true);
      setFilter("all");
      try {
        const tracks = await searchTracks(query);
        if (!isCancelled) setResults(tracks);
      } catch {
        if (!isCancelled) setResults([]);
      } finally {
        if (!isCancelled) setLoading(false);
      }
    }

    load();
    return () => {
      isCancelled = true;
    };
  }, [query]);

  const artists = useMemo<ArtistCardData[]>(
    () =>
      extractUnique(
        results,
        (t) => (t.artistId ? String(t.artistId) : t.artist.trim().toLowerCase()),
        (t) => ({ id: t.artistId, name: t.artist, coverUrl: t.coverUrl })
      ),
    [results]
  );

  const albums = useMemo<AlbumCardData[]>(
    () =>
      extractUnique(
        results,
        (t) => (t.albumId ? String(t.albumId) : t.album.trim().toLowerCase()),
        (t) => ({
          id: t.albumId,
          title: t.album,
          artist: t.artist,
          coverUrl: t.coverUrl,
        })
      ),
    [results]
  );

  if (!query) {
    return (
      <p className="text-secondary small mb-0">
        Scrivi un brano, un artista o un album nella barra di ricerca.
      </p>
    );
  }

  return (
    <div>
      <div className="d-flex align-items-center flex-wrap gap-2 mb-4">
        {FILTER_OPTIONS.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={filter === option.value ? "success" : "outline-secondary"}
            className="rounded-pill px-3 fw-semibold"
            onClick={() => setFilter(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      {loading && (
        <div className="d-flex align-items-center gap-2 text-secondary py-4">
          <Spinner animation="border" size="sm" variant="success" />
          <span>Caricamento...</span>
        </div>
      )}

      {!loading && (
        <>
          {(filter === "all" || filter === "artists") && (
            <section className="mb-5">
              <h2 className="h5 fw-bold mb-3 text-white">Artisti</h2>
              {artists.length === 0 ? (
                <p className="text-secondary small mb-0">
                  Nessun artista trovato per &quot;{query}&quot;.
                </p>
              ) : (
                <Row xs={2} sm={3} md={4} lg={5} className="g-3">
                  {artists.map((artist) => (
                    <Col key={artist.id ?? artist.name}>
                      <ArtistCard artist={artist} />
                    </Col>
                  ))}
                </Row>
              )}
            </section>
          )}

          {(filter === "all" || filter === "albums") && (
            <section className="mb-5">
              <h2 className="h5 fw-bold mb-3 text-white">Album</h2>
              {albums.length === 0 ? (
                <p className="text-secondary small mb-0">
                  Nessun album trovato per &quot;{query}&quot;.
                </p>
              ) : (
                <Row xs={2} sm={3} md={4} lg={5} className="g-3">
                  {albums.map((album) => (
                    <Col key={album.id ?? album.title}>
                      <AlbumCard album={album} />
                    </Col>
                  ))}
                </Row>
              )}
            </section>
          )}

          {(filter === "all" || filter === "tracks") && (
            <TrackList
              title={`Brani per "${query}"`}
              tracks={results}
              horizontal={false}
              emptyMessage={`Nessun brano trovato per "${query}".`}
            />
          )}
        </>
      )}
    </div>
  );
}