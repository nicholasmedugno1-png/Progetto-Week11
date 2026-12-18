import { Link } from "react-router";
import type { Track } from "../type/music";
import { formatDuration } from "../utils/formatSecond";
import { FavoriteButton } from "./FavoritesButton";
import { PlayButton } from "./PlayButton";

interface TrackRowListProps {
  tracks: Track[];
  /** "artist" mostra il nome dell'artista (link a /artist/:id); "album" mostra l'album (link a /album/:id) */
  subtitleMode?: "artist" | "album";
  emptyMessage?: string;
}

export function TrackRowList({
  tracks,
  subtitleMode = "artist",
  emptyMessage = "Nessun brano disponibile.",
}: TrackRowListProps) {
  if (tracks.length === 0) {
    return <p className="text-secondary small mb-0">{emptyMessage}</p>;
  }

  return (
    <ul className="list-unstyled mb-0 border-top border-secondary">
      {tracks.map((track, index) => {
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
                  {subtitleMode === "album" ? (
                    track.albumId ? (
                      <Link
                        to={`/album/${track.albumId}`}
                        className="text-secondary text-decoration-none"
                      >
                        {track.album}
                      </Link>
                    ) : (
                      track.album
                    )
                  ) : track.artistId ? (
                    <Link
                      to={`/artist/${track.artistId}`}
                      className="text-secondary text-decoration-none"
                    >
                      {track.artist}
                    </Link>
                  ) : (
                    track.artist
                  )}
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2 gap-sm-3 flex-shrink-0">
              {duration && (
                <span className="text-secondary small">{duration}</span>
              )}
              <FavoriteButton track={track} />
              <PlayButton track={track} listTrack={tracks} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}