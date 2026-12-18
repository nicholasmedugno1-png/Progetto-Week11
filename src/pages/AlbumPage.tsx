import { useEffect, useState } from "react";
import { Alert, Button, Spinner } from "react-bootstrap";
import { ArrowLeft, BoxArrowUpRight } from "react-bootstrap-icons";
import { useNavigate, useParams } from "react-router";
import { getAlbumById, type AlbumDetail } from "../api/musicApi";
import { PlayButton } from "../components/PlayButton";

function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return "";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function AlbumPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [album, setAlbum] = useState<AlbumDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError("ID album non valido.");
      setLoading(false);
      return;
    }

    let isCancelled = false;

    async function loadAlbum() {
      setLoading(true);
      setError(null);

      try {
        const detail = await getAlbumById(id!);
        if (!isCancelled) {
          setAlbum(detail);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Impossibile caricare l'album."
          );
          setAlbum(null);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadAlbum();

    return () => {
      isCancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="d-flex align-items-center gap-2 text-secondary py-5">
        <Spinner animation="border" size="sm" variant="success" />
        <span>Caricamento album...</span>
      </div>
    );
  }

  if (error || !album) {
    return (
      <div className="py-4">
        <Alert variant="danger" className="mb-3">
          {error ?? "Album non trovato."}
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

  const releaseYear = album.releaseDate
    ? album.releaseDate.slice(0, 4)
    : undefined;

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
        {album.coverUrl && (
          <img
            src={album.coverUrl}
            alt={album.title}
            className="rounded-2 shadow flex-shrink-0"
            style={{ width: "180px", height: "180px", objectFit: "cover" }}
          />
        )}

        <div className="min-w-0">
          <div className="text-uppercase small fw-semibold text-success mb-1">
            Album
          </div>
          <h1 className="h2 fw-bold text-white mb-2 text-break">
            {album.title}
          </h1>

          <div className="d-flex flex-wrap align-items-center gap-2 text-secondary small">
            <span className="fw-semibold text-light">{album.artist}</span>

            {album.artistUrl && (
              <a
                href={album.artistUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-success text-decoration-none d-inline-flex align-items-center gap-1"
              >
                <span>Pagina artista</span>
                <BoxArrowUpRight size={11} />
              </a>
            )}

            {releaseYear && (
              <>
                <span>•</span>
                <span>{releaseYear}</span>
              </>
            )}

            <span>•</span>
            <span>{album.tracks.length} brani</span>
          </div>
        </div>
      </header>

      <h2 className="h5 fw-bold text-white mb-3">Brani</h2>

      {album.tracks.length === 0 ? (
        <p className="text-secondary small mb-0">
          Nessun brano disponibile per questo album.
        </p>
      ) : (
        <ul className="list-unstyled mb-0 border-top border-secondary">
          {album.tracks.map((track, index) => {
            const duration = formatDuration(track.durationSec);

            return (
              <li
                key={track.id}
                className="d-flex align-items-center justify-content-between gap-3 py-2 px-2 border-bottom border-secondary"
              >
                <div className="d-flex align-items-center gap-3 min-w-0">
                  <span
                    className="text-secondary small text-end flex-shrink-0"
                    style={{ width: "24px" }}
                  >
                    {index + 1}
                  </span>

                  <div className="min-w-0">
                    <div className="fw-semibold small text-white text-truncate">
                      {track.title}
                    </div>
                    <div className="text-secondary small text-truncate">
                      {track.artist}
                    </div>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-3 flex-shrink-0">
                  {duration && (
                    <span className="text-secondary small">{duration}</span>
                  )}
                  <PlayButton track={track} listTrack={album.tracks} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}