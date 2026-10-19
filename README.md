# SmartCampus MKU

Campus navigation, timetable, and AI assistant platform for Mount Kenya University.

## Prerequisites

- Node.js 22 or later
- PostgreSQL 16 or later
- A Groq API key to enable generative AI responses (optional)

## Local setup

1. Create a PostgreSQL database and a dedicated database user for the application.
2. Copy `.env.example` to `.env`, then set `DATABASE_URL`, `POSTGRES_PASSWORD`, and a randomly generated `JWT_SECRET` of at least 32 characters.
3. To create the first administrator, set `BOOTSTRAP_ADMIN_EMAIL` and a `BOOTSTRAP_ADMIN_PASSWORD` of at least 12 characters. This super-admin account is created at startup if it does not already exist.
4. Set `GROQ_API_KEY` to enable Groq. Without this key, the application uses the configured Kognitiv provider, followed by its offline campus assistant.
5. Install and start the application:

   ```bash
   npm install
   npm run dev
   ```

On first startup, the server creates the required PostgreSQL tables and initializes the campus directory. User accounts are stored in `campus_users` with passwords hashed using scrypt; campus data and timetables are persisted in PostgreSQL (`campus_state`, JSONB).

## Docker Compose

After configuring the environment variables in `.env`:

```bash
docker compose up --build
```

Compose starts PostgreSQL with a persistent volume and waits for the database health check to pass before starting the application.

## Login and roles

- Students can sign in through the student portal or create a student account. New accounts require a password of at least 8 characters.
- Administrators sign in through the admin portal. Public registration cannot create admin accounts; the first super-admin is provisioned using the environment variables listed above.
- The interface and `/api` routes require a valid session, except for the service health check and login/registration routes. Administrative operations also verify the user's role on the server.

## AI

Groq is the primary AI provider (`GROQ_API_KEY`, `GROQ_MODEL`; defaults to `llama-3.3-70b-versatile`). The application does not use any Google/Gemini API key.
