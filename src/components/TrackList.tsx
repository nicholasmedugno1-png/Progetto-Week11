import { useEffect, useRef, useState } from "react";
import { Alert, Button, Col, Row, Spinner } from "react-bootstrap";
import { ChevronLeft, ChevronRight } from "react-bootstrap-icons";
import { searchTracks } from "../api/musicApi";
import type { Track } from "../type/music";
import { SingleTrack } from "./SingleTrack";

interface TrackListProps {
  title?: string;
  tracks?: Track[];
  search?: string;
  emptyMessage?: string;
  favoriteLabel?: string;
  /** Se true, mostra una riga scorrevole con frecce come nella home stile Spotify */
  horizontal?: boolean;
}

export function TrackList({
  title,
  tracks,
  search,
  emptyMessage = "Nessun brano trovato.",
  favoriteLabel,
  horizontal = true,
}: TrackListProps) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const [showAll, setShowAll] = useState(false);

  const [fetchedTracks, setFetchedTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(Boolean(search?.trim()));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setShowAll(false);
  }, [search, tracks]);

  useEffect(() => {
    const trimmedQuery = search?.trim();
    if (!trimmedQuery) {
      setFetchedTracks([]);
      setLoading(false);
      setError(null);
      return;
    }

    const validQuery: string = trimmedQuery;
    let isCancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const res = await searchTracks(validQuery);
        if (!isCancelled) {
          setFetchedTracks(res);
        }
      } catch (err) {
        if (!isCancelled) {
          setFetchedTracks([]);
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

    load();

    return () => {
      isCancelled = true;
    };
  }, [search]);

  const items = search?.trim() ? fetchedTracks : tracks ?? [];
  const isCarousel = horizontal && !showAll;

  function scrollByAmount(direction: "prev" | "next") {
    const el = rowRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.75, 240);
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  }

  return (
    <section className="mb-5">
      {(title || (horizontal && items.length > 4)) && (
        <div className="d-flex align-items-baseline justify-content-between gap-2 mb-3">
          {title && <h2 className="h5 fw-bold mb-0 text-white">{title}</h2>}

          {horizontal && items.length > 4 && (
            <Button
              variant="link"
              size="sm"
              className="text-secondary text-decoration-none p-0 fw-semibold"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll ? "Comprimi" : "Mostra tutto"}
            </Button>
          )}
        </div>
      )}

      {loading ? (
        <div className="d-flex align-items-center gap-2 text-secondary py-2">
          <Spinner animation="border" size="sm" variant="success" />
          <span>Caricamento...</span>
        </div>
      ) : error ? (
        <Alert variant="danger" className="py-2 mb-0">
          {error}
        </Alert>
      ) : items.length === 0 ? (
        <p className="text-secondary small mb-0">{emptyMessage}</p>
      ) : isCarousel ? (
        <div className="position-relative">
          <Button
            variant="dark"
            size="sm"
            className="position-absolute top-50 start-0 translate-middle-y z-2 rounded-circle border border-secondary d-flex align-items-center justify-content-center shadow"
            style={{ width: "36px", height: "36px" }}
            onClick={() => scrollByAmount("prev")}
            aria-label="Scorri a sinistra"
          >
            <ChevronLeft size={16} />
          </Button>

          <div
            ref={rowRef}
            className="d-flex flex-nowrap gap-3 overflow-x-auto pb-2"
            style={{ scrollBehavior: "smooth", scrollbarWidth: "none" }}
          >
            {items.map((track) => (
              <div
                key={track.id}
                className="flex-shrink-0"
                style={{ width: "185px" }}
              >
                <SingleTrack
                  track={track}
                  listTrack={items}
                  favoriteLabel={favoriteLabel}
                />
              </div>
            ))}
          </div>

          <Button
            variant="dark"
            size="sm"
            className="position-absolute top-50 end-0 translate-middle-y z-2 rounded-circle border border-secondary d-flex align-items-center justify-content-center shadow"
            style={{ width: "36px", height: "36px" }}
            onClick={() => scrollByAmount("next")}
            aria-label="Scorri a destra"
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      ) : (
        <Row xs={2} sm={3} md={4} lg={5} className="g-3">
          {items.map((track) => (
            <Col key={track.id}>
              <SingleTrack
                track={track}
                listTrack={items}
                favoriteLabel={favoriteLabel}
              />
            </Col>
          ))}
        </Row>
      )}
    </section>
  );
}