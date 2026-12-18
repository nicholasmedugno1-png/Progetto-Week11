import { useEffect, useState } from "react";
import { Alert, Button, Spinner } from "react-bootstrap";
import { ArrowLeft, BoxArrowUpRight } from "react-bootstrap-icons";
import { useNavigate, useParams } from "react-router";
import { getArtistById, type ArtistDetail } from "../api/musicApi";
import { TrackRowList } from "../components/TrackRowList";

export function ArtistPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [artist, setArtist] = useState<ArtistDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError("ID artista non valido.");
      setLoading(false);
      return;
    }

    const artistId = id;
    let isCancelled = false;

    async function loadArtist() {
      setLoading(true);
      setError(null);

      try {
        const detail = await getArtistById(artistId);
        if (!isCancelled) {
          setArtist(detail);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Impossibile caricare l'artista."
          );
          setArtist(null);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadArtist();

    return () => {
      isCancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="d-flex align-items-center gap-2 text-secondary py-5">
        <Spinner animation="border" size="sm" variant="success" />
        <span>Caricamento artista...</span>
      </div>
    );
  }

  if (error || !artist) {
    return (
      <div className="py-4">
        <Alert variant="danger" className="mb-3">
          {error ?? "Artista non trovato."}
        </Alert>
        <Button
          type="button"
          variant="outline-light"
          size="sm"
          className="d-inline-flex align-items-center gap-1"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={14} />
          <span>Torna indietro</span>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <Button
        type="button"
        variant="link"
        className="text-secondary text-decoration-none d-inline-flex align-items-center gap-1 px-0 mb-3"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={15} />
        <span className="small">Indietro</span>
      </Button>

      <header className="d-flex flex-column flex-sm-row align-items-sm-end gap-4 mb-4 pb-4 border-bottom border-secondary">
        {artist.pictureUrl && (
          <img
            src={artist.pictureUrl}
            alt={artist.name}
            className="rounded-circle shadow flex-shrink-0"
            style={{ width: "180px", height: "180px", objectFit: "cover" }}
          />
        )}

        <div className="min-w-0">
          <div className="text-uppercase small fw-semibold text-success mb-1">
            Artista
          </div>
          <h1 className="h2 fw-bold text-white mb-2 text-break">
            {artist.name}
          </h1>

          <div className="d-flex flex-wrap align-items-center gap-2 text-secondary small">
            {typeof artist.nbFan === "number" && (
              <span>{artist.nbFan.toLocaleString()} fan</span>
            )}

            {artist.artistUrl && (
              <>
                {typeof artist.nbFan === "number" && <span>•</span>}
                <a
                  href={artist.artistUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-success text-decoration-none d-inline-flex align-items-center gap-1"
                >
                  <span>Apri su Deezer</span>
                  <BoxArrowUpRight size={11} />
                </a>
              </>
            )}

            {artist.tracks.length > 0 && (
              <>
                <span>•</span>
                <span>{artist.tracks.length} brani popolari</span>
              </>
            )}
          </div>
        </div>
      </header>

      <h2 className="h5 fw-bold text-white mb-3">Brani popolari</h2>
      <TrackRowList
        tracks={artist.tracks}
        subtitleMode="album"
        emptyMessage="Nessun brano disponibile per questo artista."
      />
    </div>
  );
}