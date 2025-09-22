# BacKRoom-front (Frontend Repository)

React + Vite + Tailwind + shadcn/ui front-end for BacKRoom.
Uses `/api/*` relative path; Nginx/Vite proxy will forward to your backend via ONE variable: `API_BASE_URL`.

## Quick Start (Docker)
```bash
cp .env.example .env
# set API_BASE_URL (e.g., http://localhost:8080)
docker compose up -d
# Frontend: http://localhost:3000
```
The container serves the built SPA with Nginx. It injects `${API_BASE_URL}` into Nginx at startup
so `/api` is proxied to your backend automatically.

## ONE Path to Connect
Set in `.env`:
```
API_BASE_URL=http://localhost:8080
```
This is the **only** value you change to connect BacKRoom-front → BacKRoom-back.
All frontend requests should call relative `/api/*` (no hard-coded host).

## Dev (non-Docker) optional
Use Vite dev server with a proxy to `${VITE_API_BASE_URL}` in `vite.config.ts`.

### Run locally without Docker

Requirements: [Node.js](https://nodejs.org/) 18+ and npm.

1. Clone the repository and move into the project directory.
2. Create a local environment file and set the backend URL:
   ```bash
   cp .env.example .env
   # edit .env and set
   VITE_API_BASE_URL=http://localhost:8080
   ```
3. Install dependencies and start the Vite dev server:
   ```bash
   npm install
   npm run dev
   ```

The app will be available at `http://localhost:5173` (Vite default) and `/api` calls are proxied to `VITE_API_BASE_URL`.
