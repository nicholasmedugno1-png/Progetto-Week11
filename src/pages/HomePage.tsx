import { CategoryTabs } from "../components/CategoryTabs";
import { TrackList } from "../components/TrackList";

export function HomePage() {
  return (
    <div>
        <CategoryTabs/>
      <TrackList
        title="Brani di tendenza"
        search="top hits 2026"
        favoriteLabel="Preferito"
        horizontal
      />

      <TrackList
        title="Classici Rock — Pink Floyd"
        search="pink floyd"
        favoriteLabel="Preferito"
        horizontal
      />

      <TrackList
        title="Selezione Hip-Hop — Eminem"
        search="eminem"
        favoriteLabel="Preferito"
        horizontal
      />
    </div>
  );
}