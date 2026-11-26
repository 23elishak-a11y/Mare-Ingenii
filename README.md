# Mare Ingenii

Mare Ingenii is a private, owner-authored article studio for a future public knowledge encyclopedia. Articles are drafts by default. Publishing is an explicit action; this application does not generate article content.

## Run locally

1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local`.
3. Generate a bcrypt hash for your numerical access code:

   ```bash
   node -e "require('bcryptjs').hash('YOUR_CODE', 12).then(console.log)"
   ```

4. Put that hash in `MARE_ACCESS_CODE_HASH`.
5. Run `npm install`, `npm run dev`, and open `http://localhost:3000`.

The SQLite database is initialized automatically in `.data/mare.sqlite`. Keep `.data` on persistent storage when deploying. Set `MARE_SECURE_COOKIES=true` when serving over HTTPS.

## Publishing

The studio is private and separate from any eventual public encyclopedia frontend. Do not deploy it publicly without setting a unique access-code hash, HTTPS, persistent storage, and a production-grade rate limit store. Add citations manually and review every article before publishing.
