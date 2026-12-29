# voynexa
1. Start PostgreSQL: `docker compose up -d` (or `createdb voynexa` on your own server)
2. Backend: `cd backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt && cp .env.example .env` then set JWT_SECRET in `.env`, run `python create_admin.py`, and start with `uvicorn main:app --reload`
   (Windows: `.venv\Scripts\activate`, and `copy` instead of `cp`)
3. Frontend: `cd frontend && cp .env.example .env && npm install && npm run dev`
4. Open http://localhost:5173. Log in as the admin you created to open /admin. Database check: http://localhost:8000/api/health

Logo: replace the "voynexa" text link in `src/main.jsx` with an <img>.
Colors: `@theme` in `src/index.css`.
