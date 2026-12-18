import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Track } from "../type/music";

interface PlayerState {
  currentTrack: Track | null;
  listTrack: Track[];
  isPlaying: boolean;
}

interface PlayTrackPayload {
  track: Track;
  listTrack?: Track[];
}

const initialState: PlayerState = {
  currentTrack: null,
  listTrack: [],
  isPlaying: false,
};

function findPlayableIndex(
  list: Track[],
  startIndex: number,
  step: 1 | -1
): number {
  const len = list.length;
  for (let offset = 1; offset <= len; offset++) {
    const idx = (startIndex + step * offset + len * 2) % len;
    if (list[idx]?.previewUrl) {
      return idx;
    }
  }
  return -1;
}

export const playerSlice = createSlice({
  name: "player",
  initialState,
  reducers: {
    playTrack(state, action: PayloadAction<Track | PlayTrackPayload>) {
      const payload =
        "track" in action.payload ? action.payload : { track: action.payload };

      state.currentTrack = payload.track;
      state.isPlaying = Boolean(payload.track?.previewUrl);

      if (payload.listTrack && payload.listTrack.length > 0) {
        state.listTrack = payload.listTrack;
      } else if (
        !state.listTrack.some(
          (item) => String(item.id) === String(payload.track.id)
        )
      ) {
        state.listTrack = [...state.listTrack, payload.track];
      }
    },
    setListTrack(state, action: PayloadAction<Track[]>) {
      state.listTrack = action.payload;
    },
    togglePlay(state) {
      if (!state.currentTrack || !state.currentTrack.previewUrl) return;
      state.isPlaying = !state.isPlaying;
    },
    setPlaying(state, action: PayloadAction<boolean>) {
      state.isPlaying = action.payload;
    },
    playNext(state) {
      if (!state.currentTrack || state.listTrack.length === 0) return;

      const currentIndex = state.listTrack.findIndex(
        (item) => String(item.id) === String(state.currentTrack?.id)
      );

      if (currentIndex === -1) return;

      const nextIndex = findPlayableIndex(state.listTrack, currentIndex, 1);
      if (nextIndex === -1) return;

      state.currentTrack = state.listTrack[nextIndex];
      state.isPlaying = true;
    },
    playPrev(state) {
      if (!state.currentTrack || state.listTrack.length === 0) return;

      const currentIndex = state.listTrack.findIndex(
        (item) => String(item.id) === String(state.currentTrack?.id)
      );

      if (currentIndex === -1) return;

      const prevIndex = findPlayableIndex(state.listTrack, currentIndex, -1);
      if (prevIndex === -1) return;

      state.currentTrack = state.listTrack[prevIndex];
      state.isPlaying = true;
    },
  },
});

export const {
  playTrack,
  setListTrack,
  togglePlay,
  setPlaying,
  playNext,
  playPrev,
} = playerSlice.actions;

export default playerSlice.reducer;