import { useEffect, useMemo, useState } from "react";
import { Button, Card, Col, Row, Spinner } from "react-bootstrap";
import { BoxArrowUpRight, PersonCircle } from "react-bootstrap-icons";
import { Link, useSearchParams } from "react-router";
import { searchTracks } from "../api/musicApi";
import { TrackList } from "../components/TrackList";
import type { Track } from "../type/music";

type SearchFilter = "all" | "tracks" | "artists" | "albums";

interface ArtistItem {
  name: string;
  url?: string;
  coverUrl?: string;
}

interface AlbumItem {
  id?: number;
  title: string;
  artist: string;
  coverUrl: string;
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
        if (!isCancelled) {
          setResults(tracks);
        }
      } catch {
        if (!isCancelled) {
          setResults([]);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      isCancelled = true;
    };
  }, [query]);

  // Estrae gli artisti unici dai brani trovati
  const artists = useMemo<ArtistItem[]>(() => {
    const map = new Map<string, ArtistItem>();

    for (const track of results) {
      const key = track.artist.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          name: track.artist,
          url: track.artistUrl,
          coverUrl: track.coverUrl,
        });
      }
    }

    return Array.from(map.values());
  }, [results]);

  // Estrae gli album unici dai brani trovati
  const albums = useMemo<AlbumItem[]>(() => {
    const map = new Map<string, AlbumItem>();

    for (const track of results) {
      const key = track.albumId
        ? String(track.albumId)
        : track.album.toLowerCase();

      if (!map.has(key)) {
        map.set(key, {
          id: track.albumId,
          title: track.album,
          artist: track.artist,
          coverUrl: track.coverUrl,
        });
      }
    }

    return Array.from(map.values());
  }, [results]);

  if (!query) {
    return (
      <p className="text-secondary small mb-0">
        Scrivi un brano, un artista o un album nella barra di ricerca.
      </p>
    );
  }

  const FILTER_OPTIONS: { value: SearchFilter; label: string }[] = [
  { value: "all", label: "Tutti" },
  { value: "tracks", label: "Brani" },
  { value: "artists", label: "Artisti" },
  { value: "albums", label: "Album" },
];

  return (
    <div>
      {/* Pulsanti filtro stile Spotify */}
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
                    <Col key={artist.name}>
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
                          <Card.Title className="small fw-semibold mb-1 text-truncate">
                            {artist.name}
                          </Card.Title>

                          {artist.url && (
                            <a
                              href={artist.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-success small text-decoration-none d-inline-flex align-items-center gap-1"
                            >
                              <span>Pagina artista</span>
                              <BoxArrowUpRight size={11} />
                            </a>
                          )}
                        </Card.Body>
                      </Card>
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
                  {albums.map((album) => {
                    const cardContent = (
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
                    );

                    return (
                      <Col key={album.id ?? album.title}>
                        {album.id ? (
                          <Link
                            to={`/album/${album.id}`}
                            className="text-decoration-none d-block h-100"
                          >
                            {cardContent}
                          </Link>
                        ) : (
                          cardContent
                        )}
                      </Col>
                    );
                  })}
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