import { Button } from "react-bootstrap";
import { PauseFill, PlayFill } from "react-bootstrap-icons";
import { useDispatch, useSelector } from "react-redux";
import { playTrack, togglePlay } from "../redux/playerSlice";
import type { AppDispatch, RootState } from "../redux/store";
import type { Track } from "../type/music";

interface PlayButtonProps {
  /** Se passato, controlla questo brano (es. in SingleTrack); altrimenti controlla currentTrack */
  track?: Track;
  /** Lista di brani contestuale per avanti/indietro in PlayerBar */
  listTrack?: Track[];
  /** "card" per i brani nelle liste/griglie, "bar" per il controllo in PlayerBar */
  variantMode?: "card" | "bar";
  className?: string;
}

export function PlayButton({
  track,
  listTrack,
  variantMode = "card",
  className = "",
}: PlayButtonProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { currentTrack, isPlaying } = useSelector(
    (state: RootState) => state.player
  );

  const targetTrack = track ?? currentTrack;
  const isThisTrack = track
    ? String(currentTrack?.id) === String(track.id)
    : Boolean(currentTrack);
  const activePlaying = isThisTrack && isPlaying;
  const hasPreview = Boolean(targetTrack?.previewUrl);

  function handleClick() {
    if (!targetTrack || !hasPreview) return;

    if (track) {
      if (String(currentTrack?.id) === String(track.id)) {
        dispatch(togglePlay());
      } else {
        dispatch(playTrack({ track, listTrack }));
      }
      return;
    }

    dispatch(togglePlay());
  }

  const isBar = variantMode === "bar";
  const sizePx = isBar ? 36 : 40;
  const iconSize = isBar ? 16 : 18;

  return (
    <Button
      type="button"
      variant={isBar || isThisTrack ? "success" : "dark"}
      size="sm"
      className={`rounded-circle p-0 flex-shrink-0 d-inline-flex align-items-center justify-content-center border-0 shadow ${className}`}
      style={{ width: `${sizePx}px`, height: `${sizePx}px` }}
      disabled={!hasPreview}
      onClick={handleClick}
      aria-label={
        activePlaying
          ? `Metti in pausa ${targetTrack?.title ?? "brano"}`
          : `Riproduci ${targetTrack?.title ?? "brano"}`
      }
    >
      {activePlaying ? (
        <PauseFill size={iconSize} />
      ) : (
        <PlayFill size={iconSize} />
      )}
    </Button>
  );
}