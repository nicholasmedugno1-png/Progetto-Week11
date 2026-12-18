import { Button } from "react-bootstrap";
import { Heart, HeartFill } from "react-bootstrap-icons";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../redux/store";
import { toggleFavorite } from "../redux/favoritesSlice";
import type { Track } from "../type/music";

interface FavoriteButtonProps {
  track: Track;
}

export function FavoriteButton({ track }: FavoriteButtonProps) {
  const dispatch = useDispatch<AppDispatch>();
  const isFavorite = useSelector((state: RootState) =>
    state.favorites.items.some((item) => item.id === track.id)
  );

  return (
    <Button
      variant="link"
      size="sm"
      className={`border-0 p-0 text-decoration-none d-inline-flex align-items-center justify-content-center shadow-none ${
        isFavorite ? "text-danger" : "text-secondary"
      }`}
      onClick={() => dispatch(toggleFavorite(track))}
      aria-label={isFavorite ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti"}
    >
      {isFavorite ? <HeartFill size={16} /> : <Heart size={16} />}
    </Button>
  );
}