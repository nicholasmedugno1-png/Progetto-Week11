import { useEffect, useRef, useState } from "react";
import { Button, Form } from "react-bootstrap";
import {
  Repeat,
  Shuffle,
  SkipBackwardFill,
  SkipForwardFill,
  VolumeMuteFill,
  VolumeUpFill,
} from "react-bootstrap-icons";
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

  const [volume, setVolume] = useState(0.8);
  const [lastNonZeroVolume, setLastNonZeroVolume] = useState(0.8);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  const canNavigate = Boolean(currentTrack) && listTrack.length > 1;
  const isMuted = volume === 0;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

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

  function handleVolumeChange(nextValue: number) {
    const clamped = Math.max(0, Math.min(1, nextValue));
    setVolume(clamped);
    if (clamped > 0) {
      setLastNonZeroVolume(clamped);
    }
  }

  function handleToggleMute() {
    if (isMuted) {
      setVolume(lastNonZeroVolume > 0 ? lastNonZeroVolume : 0.8);
    } else {
      setLastNonZeroVolume(volume);
      setVolume(0);
    }
  }

  return (
    <footer className="position-fixed bottom-0 start-0 end-0 bg-dark border-top border-secondary px-3 py-3 d-flex align-items-center justify-content-between gap-2 z-3">
      <audio ref={audioRef} onEnded={() => dispatch(playNext())} />

      {/*  info brano corrente */}
      <div
        className="d-flex align-items-center gap-2 text-truncate min-w-0"
        style={{ flex: "1 1 0" }}
      >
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

      {/*  shuffle, indietro, play/pausa, avanti, repeat */}
      <div
        className="d-flex align-items-center justify-content-center gap-1 gap-sm-2 flex-shrink-0"
        style={{ flex: "0 0 auto" }}
      >
        <Button
          type="button"
          variant="link"
          size="sm"
          className={`p-1 d-inline-flex align-items-center justify-content-center ${
            isShuffle ? "text-success" : "text-secondary"
          }`}
          onClick={() => setIsShuffle((prev) => !prev)}
          aria-label="Ripetizione casuale"
          title="Ripetizione casuale"
        >
          <Shuffle size={15} />
        </Button>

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

        <Button
          type="button"
          variant="link"
          size="sm"
          className={`p-1 d-inline-flex align-items-center justify-content-center ${
            isRepeat ? "text-success" : "text-secondary"
          }`}
          onClick={() => setIsRepeat((prev) => !prev)}
          aria-label="Ripeti"
          title="Ripeti"
        >
          <Repeat size={16} />
        </Button>
      </div>

      {/* controllo volume */}
      <div
        className="d-none d-sm-flex align-items-center justify-content-end gap-2"
        style={{ flex: "1 1 0" }}
      >
        <Button
          type="button"
          variant="link"
          size="sm"
          className="text-light p-1 d-inline-flex align-items-center justify-content-center"
          onClick={handleToggleMute}
          aria-label={isMuted ? "Attiva audio" : "Disattiva audio"}
        >
          {isMuted ? <VolumeMuteFill size={18} /> : <VolumeUpFill size={18} />}
        </Button>

        <Form.Range
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => handleVolumeChange(Number(e.target.value))}
          aria-label="Regola volume"
          className="accent-success"
          style={{ width: "95px" }}
        />
      </div>
    </footer>
  );
}