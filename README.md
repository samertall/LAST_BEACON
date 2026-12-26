# LAST BEACON — The First Spark

A browser-based 3D survival prototype by Samer Tallauze. Explore Station Nine and Old City, gather resources and restore the signal.

## Local play

Serve `dist/` with a static HTTP server (for example `python3 -m http.server 8080 --directory dist`). The game uses WebGL or a software-rendering fallback.

## Development

Run `npm install`, `npm run build`, and `npm test`. The committed `dist/` directory contains the production build. Vercel automatically builds updates on pushes to `main`.

## Status

Playable prototype. The 187-slot asset register is a production planning inventory; full asset creation and photorealism remain future work.
