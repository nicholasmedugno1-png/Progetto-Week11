import { useEffect, useRef } from "react";
import { Button } from "react-bootstrap";
import { SkipBackwardFill, SkipForwardFill } from "react-bootstrap-icons";
import { useDispatch, useSelector } from "react-redux";
import { playNext, playPrev, setPlaying } from "../redux/playerSlice";
import type { AppDispatch, RootState } from "../redux/store";
import { PlayButton } from "./PlayButton";

export function PlayerBar() {
  const dispatch = useDispatch<AppDispatch>();
  const { currentTrack, listTrack, isPlaying } = useSelector(
    (state: RootState) => state.player
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const canNavigate = Boolean(currentTrack) && listTrack.length > 1;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!currentTrack?.previewUrl) {
      audio.pause();
      return;
    }

    if (audio.src !== currentTrack.previewUrl) {
      audio.src = currentTrack.previewUrl;
      audio.load();
    }

    if (isPlaying) {
      audio.play().catch(() => {
        dispatch(setPlaying(false));
      });
    } else {
      audio.pause();
    }
  }, [currentTrack, isPlaying, dispatch]);

  return (
    <footer className="position-fixed bottom-0 start-0 end-0 bg-dark border-top border-secondary px-3 py-4 d-flex align-items-center justify-content-between gap-3 z-3">
      <audio ref={audioRef} onEnded={() => dispatch(playNext())} />

      <div className="d-flex align-items-center gap-2 text-truncate min-w-0">
        {currentTrack?.coverUrl && (
          <img
            src={currentTrack.coverUrl}
            alt={currentTrack.title}
            width={40}
            height={40}
            className="rounded flex-shrink-0"
          />
        )}
        <div className="text-truncate">
          {currentTrack ? (
            <>
              <div className="fw-semibold small text-truncate">
                {currentTrack.title}
              </div>
              <div className="text-secondary small text-truncate">
                {currentTrack.artist}
              </div>
            </>
          ) : (
            <span className="text-secondary small">
              Nessun brano in riproduzione
            </span>
          )}
        </div>
      </div>

      <div className="d-flex align-items-center gap-2 flex-shrink-0">
        <Button
          type="button"
          variant="link"
          size="sm"
          className="text-light p-1 d-inline-flex align-items-center justify-content-center"
          disabled={!canNavigate}
          onClick={() => dispatch(playPrev())}
          aria-label="Brano precedente"
        >
          <SkipBackwardFill size={18} />
        </Button>

        <PlayButton variantMode="bar" />

        <Button
          type="button"
          variant="link"
          size="sm"
          className="text-light p-1 d-inline-flex align-items-center justify-content-center"
          disabled={!canNavigate}
          onClick={() => dispatch(playNext())}
          aria-label="Brano successivo"
        >
          <SkipForwardFill size={18} />
        </Button>
      </div>
    </footer>
  );
}