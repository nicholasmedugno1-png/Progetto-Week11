# Spotify Clone

Applicazione web di scoperta e riproduzione musicale ispirata a Spotify, sviluppata con **React**, **TypeScript**, **React Bootstrap**, **Redux Toolkit** e le API di **Deezer**.

## Funzionalità principali

- **Home page**: sezioni musicali tematiche a scorrimento orizzontale con espansione *Mostra tutto / Comprimi*.
- **Ricerca (`/search?q=...`)**:
  - Ricerca live di brani tramite Deezer API.
  - Filtri per categoria: **Tutti**, **Brani**, **Artisti** e **Album**.
  - Estrazione automatica e deduplicata di artisti e album dai risultati tramite `Map`.
- **Dettaglio Artista (`/artist/:id`)**: immagine profilo, numero di fan, link esterno a Deezer e lista dei brani popolari con riproduzione e preferiti.
- **Dettaglio Album (`/album/:id`)**: copertina, anno di uscita, artista cliccabile, conteggio brani e tracklist completa.
- **Preferiti (`/favorites`)**:
  - Aggiunta/rimozione brani da card e liste di dettaglio.
  - Persistenza su `localStorage` (`spotify_clone_favorites_v1`).
  - Contatore dinamico (badge) nella sidebar e funzione *Svuota tutto*.
- **Layout responsive**: sidebar adattiva su mobile/tablet/desktop, player fisso in basso e pagina di errore `404` (`MyError404`) per rotte non trovate.
- **Elementi UI**: pulsanti **Shuffle**, **Repeat**, **Sign Up / Login** e barra categorie (`CategoryTabs`) implementati come interfaccia grafica.

## Funzionalità extra

- **Player audio globale (`PlayerBar`)**: controlli **Play / Pausa**, **Brano precedente / successivo**, slider **Volume** con **Mute / Unmute** e coda contestuale (`listTrack`).

## Rotte dell'applicazione

Tutte le rotte sono gestite tramite **React Router** all'interno del layout condiviso `MainLayout` (Sidebar + contenuto dinamico + PlayerBar):

| Percorso | Componente | Descrizione |
| --- | --- | --- |
| `/` | `HomePage` | Home con barra categorie (`CategoryTabs`) e sezioni tematiche in evidenza |
| `/search?q=...` | `SearchPage` | Risultati di ricerca live filtrabili per Tutti, Brani, Artisti e Album |
| `/artist/:id` | `ArtistPage` | Dettaglio artista con fan, link a Deezer e top tracklist |
| `/album/:id` | `AlbumPage` | Dettaglio album con copertina, anno di uscita e tracklist completa |
| `/favorites` | `FavoritesPage` | Elenco dei brani salvati nei preferiti (con persistenza `localStorage`) |
| `*` | `MyError404` | Pagina di errore 404 per indirizzi non esistenti |

### Gestione errore `404` (`MyError404`)
La rotta jolly `*` intercetta qualsiasi URL che non corrisponde alle rotte definite dell'applicazione e renderizza **`MyError404`** all'interno di `MainLayout`. In questo modo l'utente resta comunque nella shell dell'app (con sidebar e player accessibili) e visualizza un messaggio chiaro con il pulsante per tornare subito alla **Home** (`/`), evitando schermate vuote o percorsi non gestiti.

## Come funziona (architettura e flusso dati)

### 1. Chiamate API e `fetchDeezerJson` (`src/api/musicApi.ts`)
Tutte le richieste verso le API pubbliche di Deezer passano da una funzione centralizzata chiamata **`fetchDeezerJson`**:
- Costruisce l'URL completo e gestisce la chiamata `fetch(...)`.
- Verifica che la risposta HTTP sia valida (`res.ok`), altrimenti lancia un errore gestito dal componente chiamante.
- Converte il JSON e lo restituisce già tipizzato, evitando di duplicare la logica di rete nei singoli componenti.
- I dati grezzi di Deezer vengono poi mappati nell'interfaccia unificata **`Track`** (con `id`, `title`, `artist`, `artistId`, `album`, `albumId`, `coverUrl`, `durationSec`, `previewUrl`).

Gli endpoint principali utilizzati sono:
- **`/search?q=...`**: usato da `SearchPage` e dalle sezioni in `HomePage` tramite `searchTracks(query)`.
- **`/album/:id`**: usato da `AlbumPage` per recuperare copertina, anno di uscita, artista e tracklist completa.
- **`/artist/:id`** e **`/artist/:id/top`**: usati da `ArtistPage` per caricare i dettagli dell'artista (immagine, numero fan, link) e la classifica dei suoi brani più popolari.

### 2. Gestione dello stato asincrono nei componenti
Nelle pagine con fetch (`SearchPage`, `AlbumPage`, `ArtistPage`) il caricamento avviene dentro `useEffect`:
- Viene gestito uno stato **`loading`** per mostrare lo spinner mentre arrivano i dati.
- È presente un flag di cleanup (`isCancelled`) nel `return` di `useEffect`: se l'utente cambia pagina o digita una nuova ricerca prima che la vecchia chiamata finisca, la risposta obsoleta viene ignorata evitando race condition o stati incoerenti.

### 3. Stato globale con Redux Toolkit (`src/redux/`)
- **`playerSlice.ts`**: mantiene il brano corrente (`currentTrack`), la coda di riproduzione (`listTrack`) e lo stato `isPlaying`. Quando si preme play su un brano dentro una lista, viene salvata l'intera lista come coda contestuale così `playNext` e `playPrev` sanno quali brani riprodurre (saltando automaticamente eventuali tracce senza `previewUrl`).
- **`favoritesSlice.ts`**: gestisce l'aggiunta/rimozione dei brani preferiti (`toggleFavorite`) confrontando gli ID come stringhe (`String(item.id)`) per evitare duplicati o mismatch di tipo. Ogni modifica viene salvata subito in **`localStorage`** (`spotify_clone_favorites_v1`) e ricaricata all'avvio dell'app.

### 4. Deduplicazione in ricerca (`SearchPage.tsx`)
Dai brani restituiti dalla ricerca, `SearchPage` ricava automaticamente le liste di **Artisti** e **Album** unici usando `useMemo` e una `Map`: usa l'`id` (se presente, altrimenti il nome normalizzato in minuscolo) come chiave univoca, garantendo che non appaiano card duplicate.

## Tecnologie utilizzate

- **React** + **TypeScript**
- **Vite**
- **React Router**
- **Redux Toolkit** & **React Redux**
- **React Bootstrap** & **React Bootstrap Icons**
- **Deezer API** (tramite helper centralizzato `fetchDeezerJson`)

## Struttura del progetto

```text
src/
├── api/
│   └── musicApi.ts           # Chiamate centralizzate a Deezer API (search, album, artist)
├── components/
│   ├── AlbumCard.tsx         # Card album con link a /album/:id
│   ├── ArtistCard.tsx        # Card artista circolare con link a /artist/:id
│   ├── CategoryTabs.tsx      # Barra categorie orizzontale (UI)
│   ├── FavoriteButton.tsx    # Toggle aggiunta/rimozione preferiti
│   ├── MainLayout.tsx        # Layout principale con Sidebar, contenuto e PlayerBar
│   ├── PlayerBar.tsx         # Barra audio fissa in basso
│   ├── PlayButton.tsx        # Pulsante play/pausa riutilizzabile (card e bar)
│   ├── SearchBar.tsx         # Barra di ricerca con svuotamento rapido
│   ├── SideBar.tsx           # Navigazione laterale responsive con badge preferiti
│   ├── SingleTrack.tsx       # Card singolo brano
│   ├── TrackList.tsx         # Griglia/carosello brani con fetch integrato
│   └── TrackRowList.tsx      # Lista a righe riutilizzabile per Album e Artista
├── pages/
│   ├── AlbumPage.tsx         # Dettaglio album
│   ├── ArtistPage.tsx        # Dettaglio artista
│   ├── FavoritesPage.tsx     # Brani salvati nei preferiti
│   ├── HomePage.tsx          # Home con categorie e sezioni in evidenza
│   ├── MyError404.tsx        # Pagina di errore 404
│   └── SearchPage.tsx        # Risultati di ricerca con filtri
├── redux/
│   ├── favoritesSlice.ts     # Stato preferiti + persistenza localStorage
│   ├── playerSlice.ts        # Stato riproduzione e coda brani
│   └── store.ts              # Configurazione Redux store
├── type/
│   └── music.ts              # Interfacce TypeScript (Track, ecc.)
└── utils/
    └── formatSecond.ts       # Helper formattazione durata (m:ss)