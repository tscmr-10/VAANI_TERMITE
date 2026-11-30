## Run with Docker

```bash
git clone https://github.com/YOUR_USERNAME/VAANI_TERMITE.git
cd VAANI_TERMITE
docker compose up --build
```

Open http://localhost:8080

- Default port is 8080. To change it, copy `.env.example` to `.env` and edit `PORT`.
- No API keys needed. Voice input/output uses the browser's Web Speech API (use Chrome or Edge; the microphone works on `localhost`).

## Run without Docker

```bash
pnpm install
pnpm dev
```

Open http://localhost:8443
