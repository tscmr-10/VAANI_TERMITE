## Run with Docker

```bash
git clone https://github.com/<your-username>/VAANI_TERMITE.git
cd VAANI_TERMITE
docker compose up --build
```

Open **http://localhost:8080**

- Port is configurable via `PORT` in `.env.example` (default `8080`).
- No API keys needed. Voice input/output uses the browser's Web Speech API (use Chrome or Edge; microphone works on `localhost`).

## Run without Docker

```bash
pnpm install
pnpm dev     # http://localhost:8443
```
