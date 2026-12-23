# Risrash HR Investment Ltd: website, recruitment portal and admin dashboard

Next.js · TypeScript · Tailwind CSS · Supabase · Resend · Vercel.

- Setup, deployment and architecture: [docs/IMPLEMENTATION-GUIDE.md](docs/IMPLEMENTATION-GUIDE.md)
- For staff: [docs/ADMIN-USER-GUIDE.md](docs/ADMIN-USER-GUIDE.md)
- Security and operations: [docs/SECURITY-AND-OPERATIONS.md](docs/SECURITY-AND-OPERATIONS.md)

```bash
npm install
cp .env.example .env.local
npm run dev     # http://localhost:3000
npm test
npm run build
```

Database SQL lives in `supabase/migrations/`. Never commit `.env*` files or keys.
