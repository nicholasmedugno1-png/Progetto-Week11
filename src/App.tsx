import { Route, Routes } from "react-router";
import { MainLayout } from "./components/MainLayout";
import { FavoritesPage } from "./pages/FavoritesPage";
import { HomePage } from "./pages/HomePage";
import { SearchPage } from "./pages/SearchPage";
import { MyError404 } from "./components/MyError404";
import { ArtistPage } from "./pages/ArtistPage";
import { AlbumPage } from "./pages/AlbumPage";
function App() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/search" element={<SearchPage/>} />
        <Route path="/album/:id" element={<AlbumPage/>} />
        <Route path="/artist/:id" element={<ArtistPage />} />
        <Route path="*" element={<MyError404/>} />
      </Routes>
    </MainLayout>
  );
}

export default App;