import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Button, Card, Col, Row, Spinner } from "react-bootstrap";
import { PersonCircle } from "react-bootstrap-icons";
import { Link, useSearchParams } from "react-router";
import { searchTracks } from "../api/musicApi";
import { TrackList } from "../components/TrackList";
import type { Track } from "../type/music";

type SearchFilter = "all" | "tracks" | "artists" | "albums";

const FILTER_OPTIONS: { value: SearchFilter; label: string }[] = [
  { value: "all", label: "Tutti" },
  { value: "tracks", label: "Brani" },
  { value: "artists", label: "Artisti" },
  { value: "albums", label: "Album" },
];

interface ArtistItem {
  id?: number;
  name: string;
  coverUrl?: string;
}

interface AlbumItem {
  id?: number;
  title: string;
  artist: string;
  coverUrl: string;
}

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

function OptionalLink({
  to,
  children,
}: {
  to?: string;
  children: ReactNode;
}) {
  if (!to) return <>{children}</>;
  return (
    <Link to={to} className="text-decoration-none d-block h-100">
      {children}
    </Link>
  );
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

  const artists = useMemo<ArtistItem[]>(
    () =>
      extractUnique(
        results,
        (t) => (t.artistId ? String(t.artistId) : t.artist.trim().toLowerCase()),
        (t) => ({ id: t.artistId, name: t.artist, coverUrl: t.coverUrl })
      ),
    [results]
  );

  const albums = useMemo<AlbumItem[]>(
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
      {/* Pulsanti filtro */}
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
          {/* Sezione Artisti */}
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
                      <OptionalLink
                        to={artist.id ? `/artist/${artist.id}` : undefined}
                      >
                        <Card
                          bg="dark"
                          text="light"
                          className="h-100 border-0 bg-transparent text-center p-2"
                        >
                          {artist.coverUrl ? (
                            <Card.Img
                              src={artist.coverUrl}
                              alt={artist.name}
                              className="rounded-circle mx-auto mb-2"
                              style={{
                                width: "120px",
                                height: "120px",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <PersonCircle
                              size={120}
                              className="text-secondary mx-auto mb-2"
                            />
                          )}
                          <Card.Body className="p-0">
                            <Card.Title className="small fw-semibold mb-1 text-truncate text-white">
                              {artist.name}
                            </Card.Title>
                            <Card.Text className="text-secondary small mb-0">
                              Artista
                            </Card.Text>
                          </Card.Body>
                        </Card>
                      </OptionalLink>
                    </Col>
                  ))}
                </Row>
              )}
            </section>
          )}

          {/* Sezione Album */}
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
                      <OptionalLink
                        to={album.id ? `/album/${album.id}` : undefined}
                      >
                        <Card
                          bg="dark"
                          text="light"
                          className="h-100 border-0 bg-transparent"
                        >
                          <Card.Img
                            variant="top"
                            src={album.coverUrl}
                            alt={album.title}
                            className="rounded-2 mb-2"
                            style={{ aspectRatio: "1 / 1", objectFit: "cover" }}
                          />
                          <Card.Body className="p-0">
                            <Card.Title
                              className="small fw-semibold mb-1 text-truncate text-white"
                              title={album.title}
                            >
                              {album.title}
                            </Card.Title>
                            <Card.Text className="text-secondary small mb-0 text-truncate">
                              {album.artist}
                            </Card.Text>
                          </Card.Body>
                        </Card>
                      </OptionalLink>
                    </Col>
                  ))}
                </Row>
              )}
            </section>
          )}

          {/* Sezione Brani */}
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