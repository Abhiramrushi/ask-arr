# Ask ARR

A JARVIS-inspired portfolio assistant with a Next.js + TypeScript + Tailwind frontend and a Python FastAPI streaming API. It has two modes: **Recruiter Mode**, grounded only in the structured verified portfolio, and **Explore Mode** for general conversation. If no server API key is configured, a safe mock response keeps the project usable in preview mode.

The portfolio data intentionally starts sparse: no personal achievements, skills, metrics, employers, education, or links have been added without verification. Ruvi AI is listed as unpublished and in development.

## Requirements

- Node.js 20.9 or later and npm
- Python 3.10 or later

## Run locally

1. Copy `.env.example` to `.env.local` for the frontend. Its API URL can stay at the local default.
2. Copy `backend/.env.example` to `backend/.env`. Leave `OPENAI_API_KEY` blank for mock mode. To enable real responses, add a new, uncompromised key to this server-only file and set `OPENAI_MODEL` as needed. Never put a key in a `NEXT_PUBLIC_` variable.
3. Start the API:

   ```bash
   cd backend
   python -m venv .venv
   # Windows: .venv\Scripts\activate
   # macOS/Linux: source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000
   ```

4. In another terminal, from the repository root:

   ```bash
   npm install
   npm run dev
   ```

Open <http://localhost:3000>. API health and public configuration are at `/health` and `/api/config` on port 8000.

## API

- `GET /health` — liveness check.
- `GET /api/config` — reports provider (`mock` or `openai`) and configured model; never returns secret values.
- `POST /api/chat/stream` — accepts `{ "message": "...", "mode": "recruiter" | "explore", "history": [] }` and streams Server-Sent Events containing JSON text deltas, followed by `[DONE]`.

The API validates messages and history, limits message size, applies an in-memory per-client rate limit, and restricts browser origins with `FRONTEND_ORIGINS`. Recruiter Mode sends the JSON portfolio as its only source of personal facts and instructs the model to state when information is missing. Review generated answers before relying on them; model prompts reduce unsupported claims but cannot guarantee perfect factuality.

Edit `backend/app/portfolio.json` to add facts after verifying them. Keep private links out of this file. Use concise, specific facts and leave unknown values empty or absent.

## Checks

```bash
# API tests
cd backend
pytest

# Frontend production build
cd ..
npm run build
```

## Deployment

Deploy the frontend to Vercel (or another Next.js host) and the API to Render (or another Python host) as separate services.

### FastAPI service

- Root directory: `backend`
- Build/install: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Set `OPENAI_API_KEY`, `OPENAI_MODEL`, and `FRONTEND_ORIGINS` in the hosting provider's server-side environment settings. Set origins to the deployed frontend origin(s), comma-separated. Keep the key private.
- Health check path: `/health`.

### Next.js frontend

- Root directory: repository root
- Build command: `npm run build`; output: Next.js default
- Set `NEXT_PUBLIC_API_URL` to the public FastAPI base URL (no trailing slash).
- Configure the API's `FRONTEND_ORIGINS` to include the frontend's final domain.

The included rate limiter is per-process memory and resets on restart; for a multi-instance public deployment, move it to shared storage such as Redis. Do not deploy until portfolio content and privacy choices have been reviewed.

## Security

- The OpenAI key is read only by FastAPI and is never returned by public endpoints or exposed to browser JavaScript.
- Real secrets are excluded by `.gitignore`; both example environment files contain blank secrets.
- The API does not log prompt bodies. Rotate any key that has ever been pasted into a chat or otherwise exposed.
