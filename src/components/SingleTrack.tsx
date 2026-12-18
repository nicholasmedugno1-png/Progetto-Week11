import { Card } from "react-bootstrap";
import { BoxArrowUpRight } from "react-bootstrap-icons";
import { Link } from "react-router";
import type { Track } from "../type/music";
import { FavoriteButton } from "./FavoritesButton";
import { PlayButton } from "./PlayButton";

interface SingleTrackProps {
  track: Track;
  listTrack?: Track[];
  favoriteLabel?: string;
}

export function SingleTrack({ track, listTrack }: SingleTrackProps) {
  return (
    <Card bg="dark" text="light" className="h-100 border-0 bg-transparent">
      <div className="position-relative mb-2">
        <Card.Img
          variant="top"
          src={track.coverUrl}
          alt={track.title}
          className="rounded-2"
          style={{ aspectRatio: "1 / 1", objectFit: "cover" }}
        />
        <div className="position-absolute bottom-0 end-0 p-2">
          <PlayButton track={track} listTrack={listTrack} />
        </div>
      </div>

      <Card.Body className="p-0 d-flex flex-column">
        <Card.Title
          className="small fw-semibold mb-1 text-truncate"
          title={track.title}
        >
          {track.title}
        </Card.Title>

        <div className="d-flex align-items-center justify-content-between gap-2">
          <div className="text-secondary small mb-0 text-truncate">
            {track.artistId ? (
              <Link
                to={`/artist/${track.artistId}`}
                className="text-secondary text-decoration-none"
              >
                {track.artist}
              </Link>
            ) : (
              track.artist
            )}
            {track.albumId && (
              <>
                {" • "}
                <Link
                  to={`/album/${track.albumId}`}
                  className="text-secondary text-decoration-none"
                >
                  {track.album}
                </Link>
              </>
            )}
          </div>

          <div className="flex-shrink-0">
            <FavoriteButton track={track} />
          </div>
        </div>

        {track.artistUrl && (
          <a
            href={track.artistUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-success small text-decoration-none d-inline-flex align-items-center gap-1 mt-2 pt-1"
          >
            <span>Pagina artista</span>
            <BoxArrowUpRight size={12} />
          </a>
        )}
      </Card.Body>
    </Card>
  );
}