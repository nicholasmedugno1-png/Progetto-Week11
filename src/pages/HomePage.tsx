import { useEffect, useState } from "react";
import { Alert, Spinner } from "react-bootstrap";
import { useSearchParams } from "react-router";
import { searchTracks } from "../api/musicApi";
import { TrackList } from "../components/TrackList";
import type { Track } from "../type/music";

export function HomePage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();

  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query) {
      setSearchResults([]);
      setError(null);
      setLoading(false);
      return;
    }

    let isCancelled = false;

    async function loadSearch() {
      setLoading(true);
      setError(null);

      try {
        const res = await searchTracks(query);
        if (!isCancelled) {
          setSearchResults(res);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Errore durante la ricerca dei brani."
          );
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadSearch();

    return () => {
      isCancelled = true;
    };
  }, [query]);

  return (
    <div>
      {query ? (
        <>
          {loading && (
            <div className="d-flex align-items-center gap-2 text-secondary py-4">
              <Spinner animation="border" size="sm" variant="success" />
              <span>Caricamento...</span>
            </div>
          )}

          {error && (
            <Alert variant="danger" className="py-2">
              {error}
            </Alert>
          )}

          {!loading && !error && (
            <TrackList
              title={`Risultati per "${query}"`}
              tracks={searchResults}
              favoriteLabel="Preferito"
              horizontal={false}
              emptyMessage={`Nessun brano trovato per "${query}".`}
            />
          )}
        </>
      ) : (
        <>
          <TrackList
            title="Brani di tendenza"
            search="top hits 2026"
            favoriteLabel="Preferito"
            horizontal
          />

          <TrackList
            title="Classici Rock — Pink Floyd"
            search="pink floyd"
            favoriteLabel="Preferito"
            horizontal
          />

          <TrackList
            title="Selezione Hip-Hop — Eminem"
            search="eminem"
            favoriteLabel="Preferito"
            horizontal
          />
        </>
      )}
    </div>
  );
}