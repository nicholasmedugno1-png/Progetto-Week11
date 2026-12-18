import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Track } from "../type/music";

const STORAGE_KEY = "spotify_clone_favorites_v1";

function loadFavoritesFromStorage(): Track[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Track[]) : [];
  } catch {
    return [];
  }
}

function saveFavoritesToStorage(items: Track[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignora eventuali errori di quota o storage non disponibile
  }
}

interface FavoritesState {
  items: Track[];
}

const initialState: FavoritesState = {
  items: loadFavoritesFromStorage(),
};

const favoritesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    toggleFavorite(state, action: PayloadAction<Track>) {
      const targetId = String(action.payload.id);
      const exists = state.items.some((item) => String(item.id) === targetId);

      if (exists) {
        state.items = state.items.filter(
          (item) => String(item.id) !== targetId
        );
      } else {
        state.items.unshift(action.payload);
      }

      saveFavoritesToStorage(state.items);
    },
    clearFavorites(state) {
      state.items = [];
      saveFavoritesToStorage([]);
    },
  },
});

export const { toggleFavorite, clearFavorites } = favoritesSlice.actions;
export default favoritesSlice.reducer;