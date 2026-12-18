import { Button } from "react-bootstrap";
import { Trash } from "react-bootstrap-icons";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../redux/store";
import { clearFavorites } from "../redux/favoritesSlice";
import { TrackList } from "../components/TrackList";

export function FavoritesPage() {
  const dispatch = useDispatch<AppDispatch>();
  const favorites = useSelector((state: RootState) => state.favorites.items);

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
        <div className="text-secondary small">
          {favorites.length === 1
            ? "1 brano salvato"
            : `${favorites.length} brani salvati`}
        </div>

        {favorites.length > 0 && (
          <Button
            variant="outline-danger"
            size="sm"
            className="d-inline-flex align-items-center gap-1"
            onClick={() => dispatch(clearFavorites())}
          >
            <Trash size={14} />
            <span>Svuota tutto</span>
          </Button>
        )}
      </div>

      <TrackList
        title="I tuoi preferiti"
        tracks={favorites}
        favoriteLabel="Rimuovi"
        horizontal={false}
        emptyMessage="Non hai ancora aggiunto brani ai preferiti. Clicca sul pulsante Preferito su una card per salvarli qui."
      />
    </div>
  );
}