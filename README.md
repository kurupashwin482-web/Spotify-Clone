# Spotify Clone

A full-stack music streaming web application inspired by Spotify, built with **React, Vite, Tailwind CSS, Node.js, Express, MongoDB Atlas, and ImageKit**.

Listeners can browse and stream uploaded tracks, search by title/artist/genre, and manage personal playlists. Artist accounts can upload and manage audio tracks with cover artwork and organize releases into albums.

---

## Live Deployment

- **Frontend (GitHub Pages):** https://kurupashwin482-web.github.io/Spotify-Clone/
- **Backend API (Render Web Service):** _Pending Render deployment URL (`spotify-clone-backend`)_
- **GitHub Repository:** https://github.com/kurupashwin482-web/Spotify-Clone

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite, JavaScript, Tailwind CSS v4, React Router DOM (`HashRouter`), Axios, Lucide React |
| **Backend** | Node.js, Express 5, Multer, cookie-parser, cors, dotenv |
| **Database** | MongoDB Atlas, Mongoose |
| **Authentication** | JWT (access + refresh tokens), HTTP-only cookies, refresh-token rotation, bcryptjs |
| **Media Storage** | ImageKit (`@imagekit/nodejs`) |
| **CI/CD & Hosting** | GitHub Actions, GitHub Pages (Frontend), Render (Backend) |

---

## Features

### Implemented Features
- **Authentication & Role-Based Access Control**
  - User registration (`Listener` / `user` and `Artist` / `artist` roles) and login via username or email.
  - JWT access tokens (15m) and rotating refresh tokens (7d) stored exclusively in HTTP-only cookies and tracked in MongoDB `Session` documents.
  - Automatic single-flight token refresh interceptor in Axios (`withCredentials: true`).
  - Role-protected Artist Studio route and server-side ownership checks.
- **Music Discovery & Streaming**
  - Home catalog with recently added songs, genre filter chips, albums, and playlists.
  - Client-side search across song titles, artists, genres, albums, and playlists.
  - Persistent bottom HTML5 audio player with play/pause, queue previous/next, seek bar, duration/progress timers, and volume/mute controls.
  - Dedicated song detail view (`/songs/:id`).
- **Artist Studio (Artist Role Only)**
  - Upload songs (`multipart/form-data`) with drag-and-drop audio & optional cover image, file type/size validation (max 50 MB), and upload progress bar.
  - Edit song metadata, replace audio/artwork, and delete uploaded songs (cleaning up ImageKit files).
  - Create, edit, and delete albums; add/remove the artist's own uploaded tracks.
- **Playlists (All Authenticated Users)**
  - Create, edit, and delete personal playlists with optional cover art.
  - Add songs from any artist (duplicate additions prevented) and remove tracks.

### Future Enhancements (Not Currently Implemented)
- Server-side full-text search & pagination.
- Likes/favourites, user/artist following, and listening history.
- Lyrics integration and collaborative playlists.
- Same-site custom domain reverse proxy for universal third-party cookie compatibility across strict browsers.

---

## Architecture

```text
┌──────────────────────────────┐        HTTPS + CORS (withCredentials)        ┌────────────────────────────────┐
│   GitHub Pages (Frontend)    │ ───────────────────────────────────────────► │  Render Web Service (Backend)  │
│  React + Vite + HashRouter   │ ◄─────────────────────────────────────────── │  Node.js + Express + Multer    │
└──────────────────────────────┘         JSON + HTTP-Only Auth Cookies        └───────────┬────────────┬───────┘
                                                                                          │            │
                                                                                          ▼            ▼
                                                                               ┌───────────────┐ ┌───────────┐
                                                                               │ MongoDB Atlas │ │ ImageKit  │
                                                                               └───────────────┘ └───────────┘
```

---

## Project Structure

```text
Spotify-Clone/
├── .github/
│   └── workflows/
│       └── deploy.yml              # GitHub Actions workflow for GitHub Pages
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/             # Reusable UI cards, player, sidebar, navbar, modals
│   │   ├── context/                # AuthContext, PlayerContext, LibraryContext, ToastContext
│   │   ├── hooks/                  # useAuth, usePlayer, useLibrary, useToast
│   │   ├── layouts/                # MainLayout (sidebar + main panel + persistent player)
│   │   ├── pages/                  # Home, Search, Library, Details, ArtistDashboard, Auth
│   │   ├── services/               # Centralized Axios instance + API modules
│   │   ├── utils/                  # Formatters and file validators
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── src/
│   ├── controller/                 # Auth, music, album, playlist controllers
│   ├── db/                         # MongoDB Atlas connection
│   ├── middlewares/                # JWT auth, artist role check, Multer validation
│   ├── models/                     # User, Session, Music, Album, Playlist schemas
│   ├── routes/                     # Express route definitions
│   ├── services/                   # ImageKit upload & delete helpers
│   └── app.js                      # Express app, CORS, health routes, API router
├── .env.example
├── .gitignore
├── package.json
├── server.js                       # Express entrypoint (binds process.env.PORT)
└── README.md
```

---

## Local Development Setup

### Prerequisites
- Node.js 20+ and npm
- MongoDB Atlas cluster URI
- ImageKit account (private key)

### 1. Clone the repository
```bash
git clone https://github.com/kurupashwin482-web/Spotify-Clone.git
cd Spotify-Clone
```

### 2. Backend Setup
```bash
npm install
cp .env.example .env
```
Populate `.env` with your local/Atlas values (see [Environment Variables](#environment-variables)), then run:
```bash
npm run dev
```
The backend will start at `http://localhost:3000` (health check: `GET /api/health`).

### 3. Frontend Setup
In a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
The frontend will start at `http://localhost:5173`.

---

## Environment Variables

### Backend (`.env` / Render Environment)

| Variable | Purpose | Secret | Where to Obtain |
|---|---|---|---|
| `PORT` | HTTP port for Express server | No | Defaults to `3000` locally; injected automatically by Render |
| `NODE_ENV` | Controls `Secure` and `SameSite` cookie flags (`production` on Render) | No | Set to `production` in Render, `development` locally |
| `MONGO_URI` | MongoDB Atlas connection string | **Yes** | MongoDB Atlas Dashboard → Connect → Drivers |
| `JWT_SECRET` | Signs 15-minute access tokens | **Yes** | Generate a strong random string (e.g. `openssl rand -hex 32`) |
| `JWT_REFRESH_SECRET` | Signs 7-day refresh tokens | **Yes** | Generate a separate strong random string |
| `IMAGEKIT_PRIVATE_KEY` | Authenticates audio & cover uploads/deletions | **Yes** | ImageKit Dashboard → Developer Options → API Keys |
| `FRONTEND_URL` | Allowed CORS origin(s), comma-separated, no trailing slash | No | `http://localhost:5173` locally; `https://kurupashwin482-web.github.io` in production |

### Frontend (`frontend/.env` / GitHub Actions Variable)

| Variable | Purpose | Secret | Value |
|---|---|---|---|
| `VITE_API_URL` | Base URL for Axios API requests | No | `http://localhost:3000` locally; Render backend HTTPS URL in production |

---

## API Route Prefixes

| Prefix | Purpose |
|---|---|
| `GET /health`, `GET /api/health` | Service and database health check |
| `/api/auth` | `POST /signup`, `POST /login`, `POST /refresh`, `POST /logout` |
| `/api/music` | Public listing/lookup and artist-only upload, update, delete |
| `/api/albums` | Public album browsing and artist-only album/song management |
| `/api/playlists` | Public playlist browsing and owner-only playlist/song management |

---

## Authentication & Security Details

- Passwords are hashed with `bcryptjs` (12 salt rounds).
- Access and refresh JWTs are issued exclusively via `HttpOnly` cookies and never stored in `localStorage` or `sessionStorage`.
- Refresh tokens are SHA-256 hashed in MongoDB (`Session` collection) and rotated atomically on every `/api/auth/refresh` request to prevent reuse.
- In production (`NODE_ENV=production`), cookies use `HttpOnly`, `Secure: true`, and `SameSite: 'none'` so cross-site requests from GitHub Pages (`github.io`) to Render (`onrender.com`) can transmit authentication cookies over HTTPS.
  - **Browser note:** Browsers that strictly block third-party cookies across distinct eTLD+1 domains (such as Safari ITP or strict incognito modes) may block cross-site cookies between `github.io` and `onrender.com`. For universal compatibility without moving tokens into `localStorage`, serve both frontend and backend under subdomains of a single custom domain (e.g., `app.example.com` and `api.example.com`) so cookies become same-site.

---

## Deployment (Render + GitHub Actions)

1. **Backend on Render (`spotify-clone-backend`)**
   - Connect `kurupashwin482-web/Spotify-Clone` on Render (`main` branch, Root Directory `.`, Build Command `npm install`, Start Command `npm start`, Health Check Path `/api/health`).
   - Add the backend environment variables listed above in Render's **Environment** tab.
   - Ensure MongoDB Atlas **Network Access** permits Render's outbound connections (or `0.0.0.0/0` if using dynamic Render IPs).
2. **Frontend on GitHub Pages**
   - Set GitHub Repository Variable `VITE_API_URL` (`Settings → Secrets and variables → Actions → Variables`) to the live Render URL.
   - Ensure Pages source is set to **GitHub Actions** (`Settings → Pages`).
   - Pushing to `main` triggers `.github/workflows/deploy.yml`, which installs frontend dependencies, builds `frontend/dist` with `base: '/Spotify-Clone/'`, and publishes to GitHub Pages.

---

## Screenshots

- _Home & Catalog View_ — `[Add screenshot after production verification]`
- _Search & Genre Discovery_ — `[Add screenshot after production verification]`
- _Artist Studio & Upload Modal_ — `[Add screenshot after production verification]`

---

## Author

**Ashwin Kurup**  
GitHub: [kurupashwin482-web](https://github.com/kurupashwin482-web)

---

## License

Developed for educational purposes. Spotify is a trademark of Spotify AB; this project is an independent educational clone and is not affiliated with or endorsed by Spotify.
